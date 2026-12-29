#!/usr/bin/env node

import { createHash } from "node:crypto";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  containedRegularFile,
  readStrictJson,
  sourceInventory,
  verifyManifestFiles,
} from "./evidence-contract.mjs";
import { verifyEvidenceRun } from "./evidence-gate.mjs";
import { loadProjectRegistry } from "../../ss-resolve/scripts/project-registry.mjs";
import { compileContext, defaultCatalog } from "../../ss-resolve/scripts/compiler.mjs";
import { safeProjectPath } from "../../ss-resolve/scripts/runtime-contract.mjs";

export const DETECTOR_REVISION = "styleseed-check-v3";
const HARD_ID = "SS000";
// A project set up with a lock has no registry: the workflows say the same (ss-score, ss-build Step 4).
const NO_REGISTRY = "In a project without a registry this checker and the evidence gate do not run: score against `.styleseed/effective-rules.md`, run the greps of ss-lint, and report that the number is your own reading.";
// A project set up with a lock is what setup makes for everyone: not a failure. The scan needs a registry, and the notice
// says which check such a project uses instead (WO-29 7). A directory with neither a registry nor a lock stays an error.
const lockNotice = (rootArg) => `This project is set up with a lock (STYLESEED.md) and has no registry, and the scan needs one; nothing failed. Check each screen with ss-verify's drift-report.mjs --project-root ${/^[\w./:\\~-]+$/u.test(rootArg) ? rootArg : JSON.stringify(rootArg)} --structure --sizes --gate (add --faults for render faults). ${NO_REGISTRY}`;
const NO_PROJECT = "Neither a registry (.styleseed/project.json) nor a lock (STYLESEED.md) is here: pass the root of a StyleSeed project with --project-root.";
const RULES = Object.freeze({
  SS001: { name: "hardcoded-color", help: "Use a registered semantic token or theme value." },
  SS002: { name: "arbitrary-pixel-value", help: "Use the selected spacing or sizing token." },
  SS003: { name: "transition-all", help: "Name the property transition explicitly." },
  SS004: { name: "motion-without-reduced-motion", help: "Add a prefers-reduced-motion or useReducedMotion fallback." },
  SS005: { name: "focus-suppression", help: "Provide a visible focus or focus-visible replacement." },
  SS006: { name: "unlabeled-icon-control", help: "Add an aria-label or accessible visible label." },
  [HARD_ID]: { name: "contract-error", help: "Fix the StyleSeed artifact contract or evidence boundary." },
});
// Each detector belongs to a catalog rule (engine/rules/catalog.json, compiled into the context
// catalog). The rule supplies the priority; `blocks` makes a finding a fail state independent of
// any score. Contract errors (SS000) always block.
const DETECTOR_RULES = Object.freeze(Object.fromEntries(
  (defaultCatalog.rules ?? []).flatMap((rule) => (rule.check?.detectors ?? []).map((detector) => [detector, { rule: rule.id, priority: rule.priority }])),
));

function sha256(value) {
  return `sha256:${createHash("sha256").update(value).digest("hex")}`;
}

function fail(message) {
  throw new Error(message);
}

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const options = { format: "json" };
  for (let index = 0; index < rest.length; index += 1) {
    const token = rest[index];
    if (!token.startsWith("--")) fail(`unexpected argument ${token}`);
    const key = token.slice(2);
    if (["all", "json", "gate"].includes(key)) { options[key] = true; continue; }
    const value = rest[index + 1];
    if (!value || value.startsWith("--")) fail(`missing value for --${key}`);
    options[key] = value;
    index += 1;
  }
  return { command, options };
}

function projectRoot(options) {
  return resolve(options["project-root"] || process.cwd());
}

function safeId(value, label) {
  if (typeof value !== "string" || !/^[a-z0-9][a-z0-9-]{0,63}$/u.test(value)) fail(`${label} must be a safe ID`);
  return value;
}

function finding(id, file, line, evidence, message, fix, severity = "warning") {
  const owner = id === HARD_ID ? { rule: null, priority: "blocks" } : (DETECTOR_RULES[id] ?? { rule: null, priority: "advisory" });
  const blocking = severity === "error" || owner.priority === "blocks";
  return { id, rule: owner.rule, priority: owner.priority, blocking, file, line, evidence, severity, message, fix };
}

// `outline-none` is a finding only when no focus replacement is visible nearby: the same line or
// the two lines above it (a `focus-visible:` utility, a `:focus-visible` rule, or a ring).
const FOCUS_REPLACEMENT = /focus-visible|focus:|:focus\b|\bring-\d|\bring\b|outline-offset/u;
function focusSuppressionFindings(content, file) {
  const lines = content.split("\n");
  const output = [];
  for (const [index, text] of lines.entries()) {
    for (const match of text.matchAll(/\b(?:outline-none|outline\s*:\s*none)\b/gu)) {
      const window = lines.slice(Math.max(0, index - 2), index + 1).join("\n");
      if (FOCUS_REPLACEMENT.test(window)) continue;
      output.push(finding("SS005", file, index + 1, match[0], "Focus outline is suppressed without a detected replacement.", "Add focus-visible, focus:ring, or another visible replacement."));
    }
  }
  return output;
}

function lineOf(text, offset) {
  return text.slice(0, offset).split("\n").length;
}

function lineFindings(content, file, pattern, id, message, fix) {
  const output = [];
  for (const match of content.matchAll(pattern)) {
    const line = lineOf(content, match.index ?? 0);
    output.push(finding(id, file, line, match[0], message, fix));
  }
  return output;
}

const HEX_COLOR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/giu;
// `#add` in href="#add", id/for/name/aria-*/data-* references, and url(#clip) are anchors, not colours.
const HEX_NON_COLOR_CONTEXT = /(?:\b(?:href|id|for|name|target|form|list|xlink:href|aria-[a-z-]+|data-[a-z-]+)\s*=\s*["'{]?|url\(\s*["']?)$/iu;
const MOTION = /\b(?:transition|animate-|motion\.|framer-motion|@keyframes)\b/u;
const REDUCED_MOTION = /prefers-reduced-motion|useReducedMotion|reducedMotion/u;

function hexColorFindings(content, file) {
  const output = [];
  for (const match of content.matchAll(HEX_COLOR)) {
    const index = match.index ?? 0;
    if (HEX_NON_COLOR_CONTEXT.test(content.slice(Math.max(0, index - 32), index))) continue;
    output.push(finding("SS001", file, lineOf(content, index), match[0], "Hardcoded color found outside a registered token/theme file.", "Use a semantic color token."));
  }
  return output;
}

function isTokenOrThemeFile(file, tokenFiles) {
  const normalized = file.toLowerCase();
  return tokenFiles.has(file)
    || /(^|\/)(tokens?|theme|themes)(\/|[.-])/u.test(normalized)
    || /(?:\.tokens?|\.theme)\.(?:css|scss|sass|less|json|ts|tsx|js|jsx)$/u.test(normalized);
}

function scanSource(root, artifact, inventory) {
  const tokenFiles = new Set(artifact.implementation?.tokenFiles ?? []);
  const files = [];
  for (const entry of inventory.entries) {
    const actual = containedRegularFile(root, entry.path, { label: `source ${entry.path}`, maxBytes: 512 * 1024 * 1024 });
    let content;
    try { content = actual.content.toString("utf8"); } catch { continue; }
    if (content.includes("\u0000")) continue;
    files.push({ path: entry.path, content, scan: !isTokenOrThemeFile(entry.path, tokenFiles) });
  }

  const findings = [];
  for (const file of files.filter((entry) => entry.scan)) {
    findings.push(...hexColorFindings(file.content, file.path));
    findings.push(...lineFindings(file.content, file.path, /(?:\b(?:p|m|gap|space-[xy]|inset|top|right|bottom|left|w|h|min-w|max-w|min-h|max-h)-[^\s"']*\[[^\]]*px\]|\b(?:padding|margin|gap|width|height)\s*:\s*[^;\n]*\b\d+px)/giu, "SS002", "Arbitrary pixel value found in a supported utility or CSS property.", "Use the selected spacing or sizing token."));
    findings.push(...lineFindings(file.content, file.path, /\btransition-all\b/gu, "SS003", "transition-all makes motion scope implicit.", "Name the transitioned properties explicitly."));
    findings.push(...focusSuppressionFindings(file.content, file.path));
    findings.push(...lineFindings(file.content, file.path, /<button\b(?![^>]*(?:aria-label|aria-labelledby|title)=)[^>]*>[^<]*(?:<[A-Z][A-Za-z0-9]*Icon\b|<\w*Icon\b)[^<]*<\/button>/gu, "SS006", "High-confidence icon-only control has no accessible label.", "Add aria-label or a visible text label."));
  }

  const sharedReducedMotion = files.some((entry) => (!entry.scan || /\.(?:css|scss|sass|less)$/iu.test(entry.path)) && REDUCED_MOTION.test(entry.content));
  for (const file of files.filter((entry) => entry.scan)) {
    const match = file.content.match(MOTION);
    if (!match || REDUCED_MOTION.test(file.content) || sharedReducedMotion) continue;
    findings.push(finding("SS004", file.path, lineOf(file.content, match.index ?? 0), match[0], "Motion was detected without a reduced-motion handling path in this file, a stylesheet, or a registered token/theme file.", "Add a prefers-reduced-motion or useReducedMotion fallback."));
  }

  return findings.sort((left, right) => left.file.localeCompare(right.file) || left.line - right.line || left.id.localeCompare(right.id) || left.evidence.localeCompare(right.evidence));
}

function hardFinding(file, message, evidence = "", fix = "Fix the contract, path, or hash before relying on this check.") {
  return finding(HARD_ID, file, 1, evidence, message, fix, "error");
}

function validateManifest(root, artifactId, registry) {
  const manifestPath = safeProjectPath(root, `.styleseed/manifests/${artifactId}.json`);
  if (!existsSync(manifestPath)) throw new Error(`missing artifact manifest: .styleseed/manifests/${artifactId}.json`);
  const manifest = readStrictJson(manifestPath);
  if (manifest.schemaVersion !== 2 || manifest.artifactId !== artifactId) throw new Error("artifact manifest is invalid or legacy");
  verifyManifestFiles(root, manifest);
  let compiled;
  try {
    const artifactEntry = registry.artifactMap.get(artifactId);
    compiled = compileContext({
      catalog: defaultCatalog,
      projectRoot: root,
      agent: registry.project.defaults.agent,
      normalizedProject: registry.project,
      normalizedArtifact: registry.artifactMap.get(artifactId).artifact,
      inputFiles: {
        project: { path: ".styleseed/project.json", content: readFileSync(registry.paths.projectFile, "utf8") },
        artifact: { path: artifactEntry.relativePath, content: readFileSync(artifactEntry.path, "utf8") },
      },
      mode: "registry",
    });
  } catch (error) { throw new Error(`artifact manifest cannot be recompiled: ${error.message}`); }
  if (compiled.manifest.methodHash !== manifest.methodHash) throw new Error("artifact manifest method hash is stale");
  if (compiled.manifest.validationHash !== manifest.validationHash) throw new Error("artifact manifest validation hash is stale");
  if (compiled.manifest.bundle.sha256 !== manifest.bundle?.sha256 || compiled.manifest.bundle.bytes !== manifest.bundle?.bytes) throw new Error("artifact manifest bundle declaration is stale");
  return manifest;
}

function scanArtifact(root, artifactId, rootArg = ".") {
  const findings = [];
  let registry;
  try { registry = loadProjectRegistry(root, { catalog: defaultCatalog }); } catch (error) {
    return { detectorRevision: DETECTOR_REVISION, inventoryHash: sha256(""), findings: [hardFinding(".styleseed/artifacts/index.json", error.message)] };
  }
  if (!registry) return existsSync(resolve(root, "STYLESEED.md"))
    ? { detectorRevision: DETECTOR_REVISION, inventoryHash: sha256(""), notice: lockNotice(rootArg), findings: [] }
    : { detectorRevision: DETECTOR_REVISION, inventoryHash: sha256(""), findings: [hardFinding(".styleseed/project.json", NO_PROJECT)] };
  const entry = registry.artifactMap.get(artifactId);
  if (!entry) return { detectorRevision: DETECTOR_REVISION, inventoryHash: sha256(""), findings: [hardFinding(".styleseed/artifacts/index.json", `Unknown artifact: ${artifactId}`)] };
  let manifest;
  try { manifest = validateManifest(root, artifactId, registry); } catch (error) {
    findings.push(hardFinding(`.styleseed/manifests/${artifactId}.json`, error.message));
  }
  let inventory;
  try { inventory = sourceInventory(root, entry.artifact.implementation.sourceRoots); } catch (error) {
    findings.push(hardFinding(entry.relativePath, error.message));
  }
  if (!inventory) return { detectorRevision: DETECTOR_REVISION, inventoryHash: sha256(""), findings };
  findings.push(...scanSource(root, entry.artifact, inventory));
  // A manifest failure is still represented in the stable deterministic report; warnings remain useful.
  if (manifest && manifest.artifactId !== artifactId) findings.push(hardFinding(`.styleseed/manifests/${artifactId}.json`, "Manifest artifact ID does not match the requested artifact."));
  return { detectorRevision: DETECTOR_REVISION, inventoryHash: inventory.hash, findings };
}

function sarif(report) {
  const ruleIds = [...new Set(report.findings.map((item) => item.id))].sort();
  return {
    "$schema": "https://json.schemastore.org/sarif-2.1.0.json",
    version: "2.1.0",
    runs: [{
      tool: { driver: { name: "StyleSeed deterministic check", version: DETECTOR_REVISION, rules: ruleIds.map((id) => ({ id, name: RULES[id]?.name ?? "diagnostic", help: { text: RULES[id]?.help ?? "Fix this diagnostic." } , properties: { catalogRule: DETECTOR_RULES[id]?.rule ?? null, priority: id === HARD_ID ? "blocks" : (DETECTOR_RULES[id]?.priority ?? "advisory") } })) } },
      results: report.findings.map((item) => ({
        ruleId: item.id,
        level: item.blocking ? "error" : "warning",
        message: { text: `${item.message} Fix: ${item.fix}` },
        locations: [{ physicalLocation: { artifactLocation: { uri: item.file }, region: { startLine: item.line } } }],
        properties: { evidence: item.evidence, severity: item.severity, fix: item.fix, rule: item.rule, priority: item.priority, blocking: item.blocking },
      })),
    }],
  };
}

function writeOutput(root, outputPath, value) {
  if (!outputPath) return;
  const target = safeProjectPath(root, outputPath);
  const parent = resolve(target, "..");
  mkdirSync(parent, { recursive: true, mode: 0o700 });
  if (existsSync(target)) {
    const stats = lstatSync(target);
    if (!stats.isFile() || stats.isSymbolicLink() || stats.nlink !== 1) fail(`refusing unsafe output path: ${outputPath}`);
  }
  const temp = `${target}.${process.pid}.tmp`;
  writeFileSync(temp, `${JSON.stringify(value, null, 2)}\n`, { flag: "wx", mode: 0o600 });
  renameSync(temp, target);
}

function verifyCommand(root, options) {
  if (!options.artifact || !options.run) fail("verify requires --artifact and --run");
  return verifyEvidenceRun({ projectRoot: root, artifactId: safeId(options.artifact, "--artifact"), runId: safeId(options.run, "--run") });
}

function main(argv = process.argv.slice(2)) {
  const { command, options } = parseArgs(argv);
  const root = projectRoot(options);
  if (command === "verify") {
    const result = verifyCommand(root, options);
    const output = options.format === "sarif" ? sarif({ findings: result.errors.map((message) => hardFinding(".styleseed/evidence", message)) }) : result;
    writeOutput(root, options.out, output);
    console.log(JSON.stringify(output, null, 2));
    return result.ok ? 0 : 2;
  }
  if (command !== "scan") fail("command must be scan or verify");
  if (options.format !== "json" && options.format !== "sarif") fail("--format must be json or sarif");
  let result;
  if (options.all) {
    let registry;
    try { registry = loadProjectRegistry(root, { catalog: defaultCatalog }); } catch (error) { result = { schemaVersion: 1, detectorRevision: DETECTOR_REVISION, artifacts: [{ artifactId: "all", ...scanArtifact(root, "all", options["project-root"] || ".") }] }; }
    if (registry) result = { schemaVersion: 1, detectorRevision: DETECTOR_REVISION, artifacts: registry.artifacts.map((entry) => ({ artifactId: entry.id, ...scanArtifact(root, entry.id) })) };
    else if (!result) result = { schemaVersion: 1, detectorRevision: DETECTOR_REVISION, artifacts: [{ artifactId: "all", ...scanArtifact(root, "all", options["project-root"] || ".") }] };
  } else {
    if (!options.artifact) fail("scan requires --artifact or --all");
    const artifactId = safeId(options.artifact, "--artifact");
    result = scanArtifact(root, artifactId, options["project-root"] || ".");
  }
  const output = options.format === "sarif"
    ? sarif(options.all ? { findings: result.artifacts.flatMap((item) => item.findings) } : result)
    : result;
  writeOutput(root, options.out, output);
  console.log(JSON.stringify(output, null, 2));
  const notice = (options.all ? result.artifacts.find((item) => item.notice) : result)?.notice;
  if (notice) console.error(`styleseed check: ${notice}`);
  const findings = options.all ? result.artifacts.flatMap((item) => item.findings) : result.findings;
  if (findings.some((item) => item.severity === "error")) return 2;
  const blocking = findings.filter((item) => item.blocking);
  if (options.gate) {
    const summary = blocking.length
      ? `FAIL — ${blocking.length} blocking finding(s): ${[...new Set(blocking.map((item) => `${item.rule ?? "contract"} (${item.id})`))].join(", ")}`
      : `PASS — no blocking findings (${findings.length} advisory/strong finding(s))`;
    console.error(`styleseed check gate: ${summary}`);
    if (blocking.length) return 3;
  }
  return 0;
}

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) {
  try { process.exitCode = main(); } catch (error) { console.error(`styleseed check: ${error.message}`); process.exitCode = 2; }
}
