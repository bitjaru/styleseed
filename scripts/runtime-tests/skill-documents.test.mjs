import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

// WO-27 3.1: the installed skill is one folder. A workflow may not send the agent to a document that is not in it:
// the catalog's texts are printed by `resolve-context.mjs --show`, and any other document is written as its address.

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const skillRoot = resolve(repoRoot, "engine/.claude/skills/styleseed");
const resolver = resolve(skillRoot, "workflows/ss-resolve/scripts/resolve-context.mjs");
const catalog = JSON.parse(readFileSync(resolve(skillRoot, "workflows/ss-resolve/references/catalog.json"), "utf8"));
const REPOSITORY = "https://github.com/bitjaru/styleseed/blob/main/";
const KINDS = ["grammars", "adapters", "domains", "pages", "recipes", "palettes", "profiles"];

const shipped = readdirSync(skillRoot, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => relative(skillRoot, join(entry.parentPath ?? entry.path, entry.name)).split("\\").join("/"));
const documents = shipped.filter((path) => path.endsWith(".md"));
const read = (path) => readFileSync(join(skillRoot, ...path.split("/")), "utf8");

// Names that are no document of StyleSeed's engine.
const PROJECT_FILES = new Map([
  ["STYLESEED.md", "the project's lock"], ["SYSTEM.md", "written by propose-system.mjs"], ["DRIFT.md", "written by drift-report.mjs"],
  ["FAULTS.md", "written by drift-report.mjs"], ["SIZES.md", "written by drift-report.mjs"], ["INVENTORY.md", "written by drift-report.mjs"],
  ["DISTANCE.md", "written by drift-report.mjs"], ["TRANSITIONS.md", "written by transition-jumps.mjs"], ["RULESET.md", "written by compile-contract.mjs"],
  ["DESIGN.md", "a brand's own file"], ["AGENTS.md", "the project's agent file"], ["CLAUDE.md", "the project's agent file"],
]);
// Engine documents a file may name without the address, with the reason.
const NAMED = new Map([
  ["workflows/ss-setup/WORKFLOW.md", new Map([["RULESETS", "the lock template's `Grammar path`, a stored value"]])],
  ["workflows/ss-update/WORKFLOW.md", new Map([["DESIGN-LANGUAGE", "old-layout files copied into a project"], ["PRODUCT-PRINCIPLES", "old-layout files copied into a project"], ["RULESETS", "old-layout files copied into a project"]])],
]);
// README.md is many files' name: the second loop reads it.
const engineDocuments = readdirSync(resolve(repoRoot, "engine")).filter((name) => name.endsWith(".md") && name !== "README.md").map((name) => name.slice(0, -3));

test("every document a shipped text names ships, is written as its address, or is a project's file (WO-27 3.1)", () => {
  assert.ok(documents.length > 25 && engineDocuments.includes("RULESETS") && engineDocuments.includes("DESIGN-LANGUAGE"));
  const names = new Set(shipped.map((path) => basename(path)));
  let addresses = 0;
  for (const path of documents) {
    const text = read(path);
    const allowed = NAMED.get(path) ?? new Map();
    for (const name of engineDocuments) {
      // A name with a hyphen is the document's also without its ending ("VISUAL-CRAFT §C0"); AGENTS.md and CLAUDE.md alone are the project's.
      const first = text.match(new RegExp(`(?<![A-Z-])${name}${name.includes("-") ? "(?![A-Z-])" : "\\.md\\b"}`, "u"));
      if (!first || names.has(`${name}.md`) || allowed.has(name) || (PROJECT_FILES.has(`${name}.md`) && !text.includes(`engine/${name}.md`))) continue;
      const address = `${REPOSITORY}engine/${name}.md`;
      const at = PROJECT_FILES.has(`${name}.md`) ? text.indexOf(`engine/${name}.md`) + "engine/".length : first.index;
      assert.equal(text.slice(at + name.length + 3 - address.length, at + name.length + 3), address, `${path}: the first mention of ${name}.md is not its address`);
      addresses += 1;
    }
    for (const [, before, name] of text.matchAll(/(\S*?)([A-Za-z0-9_-]+\.md)\b/gu)) {
      if (/^[a-z]/u.test(name) || names.has(name) || PROJECT_FILES.has(name) || engineDocuments.includes(name.slice(0, -3))) continue;
      assert.ok(before.includes(REPOSITORY), `${path}: ${before}${name} neither ships nor is an address`);
    }
    if (path.endsWith("/WORKFLOW.md") && text.includes(`${REPOSITORY}engine/`)) assert.match(text.replace(/[\s>]+/gu, " "), /cannot be opened, go on with (?:this workflow's own rules|step 2)/u, `${path}: what to do when the address cannot be opened`);
  }
  assert.ok(addresses >= 15, String(addresses));
  // The two lists hold nothing that is no longer named.
  for (const [path, list] of NAMED) for (const name of list.keys()) assert.ok(read(path).includes(`${name}.md`), `${path} names ${name}.md`);
  const all = documents.map(read).join("\n");
  for (const name of PROJECT_FILES.keys()) assert.ok(all.includes(name), name);
  // What the catalog holds is not sent to the repository, but for the grammar contract.
  for (const name of ["ADAPTERS.md", "BRAND-RECIPES.md", "PALETTE-RECIPES.md", "PRESETS.md"]) assert.ok(!all.includes(name), name);
});

const show = (cwd, selector) => spawnSync(process.execPath, [resolver, "--show", selector], { cwd, encoding: "utf8" });

test("--show prints the catalog's text of one id or of every id of a kind, and what auto picks; it needs no project; an unknown id or kind lists the known ones (WO-27 3.1)", () => {
  const empty = mkdtempSync(join(tmpdir(), "ss-show-"));
  try {
    const listed = JSON.parse(spawnSync(process.execPath, [resolver, "--list"], { cwd: empty, encoding: "utf8" }).stdout);
    assert.deepEqual(Object.keys(listed).filter((kind) => kind !== "agents"), KINDS, "the kinds are the ones --list prints");
    for (const kind of KINDS) {
      const ids = Object.keys(catalog[kind]);
      const all = show(empty, kind);
      assert.deepEqual([all.status, all.stderr], [0, ""], kind);
      const texts = ids.map((id) => `# ${kind}:${id}\n\n${catalog[kind][id]}`).join("\n\n");
      assert.ok(all.stdout.startsWith(texts), kind);
      const rest = all.stdout.slice(texts.length);
      if (!["recipes", "palettes"].includes(kind)) assert.equal(rest, "\n", kind);
      else assert.equal(rest, `\n\n${show(empty, `${kind}:auto`).stdout}`, `${kind}: the picks of auto come last`);
      const one = show(empty, `${kind}:${ids.at(-1)}`);
      assert.deepEqual([one.status, one.stdout], [0, `${catalog[kind][ids.at(-1)]}\n`], kind);
      for (const id of ["nothing-such", "toString", "__proto__", ""]) {
        const unknown = show(empty, `${kind}:${id}`);
        assert.deepEqual([unknown.status, unknown.stdout], [1, ""], `${kind}:${id}`);
        assert.equal(unknown.stderr, `--show ${kind}:${id}: unknown id "${id}"; the ids are ${[...(["recipes", "palettes"].includes(kind) ? ["auto"] : []), ...ids].join(", ")}\n`);
      }
    }
    for (const kind of ["agents", "rules", "grammar", "constructor"]) {
      const unknown = show(empty, kind);
      assert.deepEqual([unknown.status, unknown.stderr], [1, `--show ${kind}: unknown kind "${kind}"; the kinds are ${KINDS.join(", ")}\n`]);
    }
    assert.deepEqual(readdirSync(empty), [], "nothing is written");
    // What auto is said to pick is what a resolve picks.
    const lines = (kind) => [...show(empty, `${kind}:auto`).stdout.matchAll(/^- `([a-z-]+)`: `([a-z-]+)`$/gmu)].map((match) => [match[1], match[2]]);
    const recipes = new Map(lines("recipes"));
    const palettes = new Map(lines("palettes"));
    assert.deepEqual([...recipes.keys()], Object.keys(catalog.grammars));
    assert.deepEqual([...palettes.keys()].sort(), Object.keys(catalog.recipes).sort());
    for (const [grammar, recipe] of recipes) {
      const resolved = spawnSync(process.execPath, [resolver, "--grammar", grammar, "--adapter", "product-ui", "--stdout"], { cwd: empty, encoding: "utf8" });
      assert.equal(resolved.status, 0, resolved.stderr);
      assert.ok(resolved.stdout.includes(recipe) && resolved.stdout.includes(palettes.get(recipe)), `${grammar}: ${recipe} and ${palettes.get(recipe)}`);
    }
  } finally { rmSync(empty, { recursive: true, force: true }); }
});

test("no address in the skill is followed directly by punctuation, which a reader takes into the address (WO-27 part 4, 15)", () => {
  const found = documents.flatMap((path) => [...read(path).matchAll(/https?:\/\/[^\s<>()`"'\]|]*[.,;:!?](?=\s|$)/gu)].map((match) => `${path}: ${match[0]}`));
  assert.deepEqual(found, []);
});

test("setup, restyle, and reference print the catalog's texts instead of naming their source documents; the help and the resolve workflow name --show (WO-27 3.1)", () => {
  const flat = (name) => read(`workflows/${name}/WORKFLOW.md`).replace(/\s+/gu, " ");
  assert.ok(flat("ss-restyle").includes("resolve-context.mjs --show grammars:<id>") && flat("ss-restyle").includes("resolve-context.mjs --show profiles"));
  assert.ok(flat("ss-reference").includes("`node <installed-ss-resolve>/scripts/resolve-context.mjs --show grammars`, and `--show adapters`."));
  assert.ok(flat("ss-setup").includes("resolve-context.mjs --show grammars:consumer-service"));
  assert.ok(flat("ss-resolve").includes("Use `--list` to print supported IDs, and `--show <kind>[:<id>]` to print the text of one, or of every one of a kind"));
  assert.ok(spawnSync(process.execPath, [resolver, "--help"], { encoding: "utf8" }).stdout.includes(`  --show <kind>[:<id>]  (${KINDS.join("|")})\n`));
  assert.ok(readFileSync(resolve(repoRoot, "engine/RULESETS.md"), "utf8").includes("\n## Required grammar contract\n"), "the section ss-reference sends to");
});

// WO-29 Part 5: no shipped text sends the agent to a repository path the install does not hold, whatever its kind: a
// component (`.tsx`, `components/ui/`, `engine/components`), the motion library (`engine/motion`), the rule catalog
// (`engine/rules/catalog.json`), or a repository script. Such a path is written as its address (which the pattern
// does not match, the path following a `/`), or the text says that it is a file of the StyleSeed repository. Paths in
// the person's project (`src/…`, `@/components/…`, `.styleseed/…`) follow a `/`, `@`, or `.` and are not matched.
const REPO_PATH = /(?<![\w./@<>:-])(engine\/[\w./<>*-]*[\w*>/]|components\/(?:ui|patterns|contracts)(?:\/[\w./<>-]*)?|scripts\/(?:test-|build-|calibrate-|check-|lib\/)[\w./-]+|[\w-]+\.tsx)/gu;
const SAYS_REPOSITORY = /StyleSeed repository|Repository maintainers/u;
// Paths a text may name without its address, with the reason.
const NAMES_FOR_MAINTAINERS = new Map([
  ["workflows/ss-verify/references/render-faults.md", new Map([["engine/rules/catalog.json", "where a maintainer changes a rule's priority"], ["scripts/calibrate-render-faults.mjs", "the maintainers' calibration run"]])],
]);
function repositoryPaths(text) {
  const lines = text.split("\n");
  return lines.flatMap((line, index) => [...line.matchAll(REPO_PATH)]
    .filter(() => !SAYS_REPOSITORY.test(lines.slice(Math.max(0, index - 1), index + 2).join(" ")))
    .map((match) => `${index + 1}: ${match[1]}`));
}

test("no shipped text or compiled bundle names a repository path the install does not hold, unless as its address (WO-29 5)", () => {
  // The pattern finds what the audit found (a regression guard for the pattern itself).
  assert.deepEqual(repositoryPaths("- `components/patterns/` for available building blocks\nedit `engine/components/ui/motion.tsx` directly\nSource: engine/DESIGN-LANGUAGE.md#18"), ["1: components/patterns/", "2: engine/components/ui/motion.tsx", "3: engine/DESIGN-LANGUAGE.md"]);
  assert.deepEqual(repositoryPaths(`${REPOSITORY}engine/motion/library.ts and \`src/components/ui/button.tsx\`, \`@/components/patterns/top-bar\``), []);
  const found = documents.flatMap((path) => repositoryPaths(read(path)).filter((hit) => !NAMES_FOR_MAINTAINERS.get(path)?.has(hit.split(": ")[1])).map((hit) => `${path}:${hit}`));
  assert.deepEqual(found, []);
  // The bundles a project without a registry gets, for every adapter.
  const root = mkdtempSync(join(tmpdir(), "ss-paths-"));
  try {
    for (const adapter of Object.keys(catalog.adapters)) {
      const resolved = spawnSync(process.execPath, [resolver, "--grammar", "operations-console", "--adapter", adapter, "--domain", "booking", "--page", "dashboard", "--key-color", "#1E4D3B", "--stdout"], { cwd: root, encoding: "utf8" });
      assert.equal(resolved.status, 0, resolved.stderr);
      assert.deepEqual(repositoryPaths(resolved.stdout), [], adapter);
    }
  } finally { rmSync(root, { recursive: true, force: true }); }
});
