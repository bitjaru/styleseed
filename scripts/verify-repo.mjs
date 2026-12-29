#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const demoRoot = resolve(repoRoot, "demo-pricing");
const flags = new Set(process.argv.slice(2));
const allowedFlags = new Set(["--core", "--browser", "--webpack", "--help"]);
for (const flag of flags) {
  if (!allowedFlags.has(flag)) throw new Error(`Unknown option: ${flag}`);
}
if (flags.has("--help")) {
  console.log(`Usage: node scripts/verify-repo.mjs [--core] [--browser] [--webpack]

Runs the canonical generated-file, engine, runtime, package, link, and diff gates.
The default also builds demo-pricing. Install demo dependencies first with npm ci --prefix demo-pricing.
--core skips the demo build. --browser adds the Playwright smoke suite. --webpack uses the documented
Next.js Webpack fallback for constrained local environments; CI intentionally exercises Turbopack.`);
  process.exit(0);
}
if (flags.has("--core") && (flags.has("--browser") || flags.has("--webpack"))) {
  throw new Error("--core cannot be combined with --browser or --webpack");
}

const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const runtimeTests = readdirSync(resolve(repoRoot, "scripts/runtime-tests"))
  .filter((name) => name.endsWith(".test.mjs"))
  .sort()
  .map((name) => resolve(repoRoot, "scripts/runtime-tests", name));

function gitSnapshot() {
  const diff = spawnSync("git", ["diff", "--binary", "--no-ext-diff", "HEAD"], {
    cwd: repoRoot,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  const status = spawnSync("git", ["status", "--porcelain=v1", "--untracked-files=all"], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  if (diff.status !== 0 || status.status !== 0) throw new Error("Could not capture the repository baseline");
  return `${status.stdout}\n---PATCH---\n${diff.stdout}`;
}

function run(label, command, args, cwd = repoRoot) {
  console.log(`\n==> ${label}`);
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${label} failed with exit ${result.status}`);
}

const node = process.execPath;
const initialSnapshot = gitSnapshot();
const coreChecks = [
  ["Build evidence pack", node, ["scripts/build-evidence-pack.mjs"]],
  ["Build context catalog", node, ["scripts/build-context-catalog.mjs"]],
  ["Build learning catalog", node, ["extensions/learning/runtime/scripts/build-learning-catalog.mjs"]],
  ["Build component contracts", node, ["scripts/build-component-contracts.mjs"]],
  ["Build fault pairs", node, ["scripts/build-fault-pairs.mjs"]],
  ["Check systems showcase data", node, ["scripts/build-systems-showcase.mjs", "--check"]],
  ["Compile site registry", node, ["engine/.claude/skills/styleseed/workflows/ss-resolve/scripts/resolve-context.mjs", "--project-root", ".", "--all", "--agent", "codex"]],
  ["Build public catalogs", node, ["demo-pricing/scripts/build-llms.mjs"]],
  ["Build spacing proof", node, ["demo-pricing/scripts/build-spacing-proof.mjs"]],
  ["Scan site registry artifacts", node, ["scripts/check-registry-artifacts.mjs"]],
  ["Validate skill contracts", node, ["scripts/validate-skill-contracts.mjs"]],
  ["Test router contract", node, ["scripts/test-router-contract.mjs"]],
  ["Test core/learning isolation", node, ["scripts/test-core-learning-isolation.mjs"]],
  ["Test core plugin boundary", node, ["scripts/test-core-plugin-boundary.mjs"]],
  ["Test public claims", node, ["scripts/test-public-claims.mjs"]],
  ["Test learning security", node, ["scripts/test-learning-security.mjs"]],
  ["Validate palettes", node, ["scripts/validate-palettes.mjs"]],
  ["Run runtime tests", node, ["--test", ...runtimeTests]],
  ["Validate engine", node, ["scripts/validate-engine.mjs"]],
  ["Build core plugin package", node, ["scripts/build-plugin-packages.mjs", "--clean"]],
  ["Validate core plugin package", node, ["scripts/validate-plugin-packages.mjs"]],
  ["Check Markdown links", node, ["scripts/check-markdown-links.mjs"]],
  ["Validate design-decision cases", node, ["scripts/validate-cases.mjs"]],
  ["Validate rule catalog", node, ["scripts/validate-rules.mjs"]],
  ["Check token layer sample", node, ["scripts/check-token-layers.mjs"]],
];
for (const [label, command, args] of coreChecks) run(label, command, args);

if (!flags.has("--core")) {
  run("Typecheck design-pilot API examples", node, ["scripts/check-design-pilot-examples.mjs"]);
  const buildArgs = flags.has("--webpack") ? ["run", "build", "--", "--webpack"] : ["run", "build"];
  run(flags.has("--webpack") ? "Build demo with Webpack" : "Build demo with Turbopack", npmCommand, buildArgs, demoRoot);
  if (flags.has("--browser")) {
    run("Verify spatial CSS in the browser", node, ["scripts/test-spacing-browser.mjs"]);
    run("Verify applied color and typography checks", node, ["scripts/test-applied-checks-browser.mjs"]);
    run("Verify reference measurement probe", node, ["scripts/test-reference-browser.mjs"]);
    run("Verify reference structure probe", node, ["scripts/test-reference-structure-browser.mjs"]);
    run("Verify reference probe fixes (scroll reveal, several mains, display text, unreadable stylesheet)", node, ["scripts/test-reference-fixes-browser.mjs"]);
    run("Verify drift report across screens", node, ["scripts/test-drift-browser.mjs"]);
    run("Verify render faults (eleven classes, gate by catalog priority, drift bytes unchanged)", node, ["scripts/test-render-faults-browser.mjs"]);
    run("Verify transition frame jumps (pairs, and the nine components of #123)", node, ["scripts/test-transition-jumps-browser.mjs"]);
    run("Verify consensus study (loop parity, control probe, guards)", node, ["scripts/test-consensus-browser.mjs"]);
    run("Verify the visible control box (fixtures, three-probe parity, drift gate)", node, ["scripts/test-control-box-browser.mjs"]);
    run("Verify shipped control heights hang off --ss-control-height (each recipe's height and offsets; 36px moves each by -4; the recipe on <html> reaches body; the drift report reads the proposer's family)", node, ["scripts/test-control-height-browser.mjs"]);
    run("Verify a field's own corner (unset, ss-pattern-field changes no computed style in any skin or stylesheet order; set on a wrapper, --ss-field-radius reaches the three fields and not the button)", node, ["scripts/test-field-radius-browser.mjs"]);
    run("Verify the recorded default height and corners drawn by .styleseed/system.css (the resolver's file imported before or after recipes.css, the recipe on <html>, <body>, a nested root, or absent: every control is 32px plus its offset, controls and fields read the recorded corners, cards keep the recipe's; inside a layer only the field corner applies; the drift gate and the fault checks on the product page; a look's own default sets no height)", node, ["scripts/test-system-css-browser.mjs"]);
    run("Verify a light key colour drawn as it is (a screen from a lock with #FFD400: the main button's computed background is the key, links, the selected tab, the outline button, and the focus ring are brandInk, and drift-report.mjs --structure --sizes --gate passes)", node, ["scripts/test-light-key-browser.mjs"]);
    run("Verify the sizes check (drift-report.mjs --sizes: hand-written pages that follow, do not, or do not import the file; the shipped components with the look attribute in four places; drift and fault bytes unchanged)", node, ["scripts/test-sizes-browser.mjs"]);
    run("Verify the measured systems page (/systems at 1440 and 390: cells, drawn sizes and contrast, no focus in a strip, labels, links)", node, ["scripts/test-systems-browser.mjs"]);
    run("Verify reference distance, brief, and project-mode frames", node, ["scripts/test-reference-distance-browser.mjs"]);
    run("Run browser smoke tests", npmCommand, ["run", "test:browser"], demoRoot);
    run("Verify the site's own pages with the render-fault probe (every sitemap page and /try at 1440 and 390)", node, ["scripts/test-site-faults-browser.mjs"]);
    run("Check pilot React and CSS integration", node, ["scripts/test-design-pilot-library.mjs"]);
    run("Calibrate design-pilot browser acceptance", node, ["scripts/test-design-pilot-browser.mjs", "--calibrate"]);
  }
}

run("Check patch whitespace", "git", ["diff", "--check"]);
if (gitSnapshot() !== initialSnapshot) {
  throw new Error("Generated files drifted during verification; inspect and commit the maintained outputs, then rerun");
}
console.log(`\nRepository verification passed (${flags.has("--core") ? "core" : flags.has("--browser") ? "full + browser" : "full"}).`);
