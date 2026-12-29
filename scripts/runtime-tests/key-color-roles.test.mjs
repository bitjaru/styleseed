import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { hexToOklch } from "../../engine/.claude/skills/styleseed/workflows/ss-resolve/scripts/palette-generator.mjs";

// WO-29 Part 1: a key colour holds through every action colour. In a project set up with a lock, the accent and the
// focus ring stay in the key's hue family, status roles keep apart from the key and from each other, and the bundle
// carries no line of the base palette that names its own hue for action. The tolerances below are the work order's,
// written before the code: accent and focus within 30 degrees of the key's hue. Each status keeps its meaning: within
// 25 degrees of its own hue (danger does not move at all) and at least 35 from the other statuses; it is 30 degrees from
// the key, or it stays where it is, recorded, and the bundle says its label and icon carry it (review of WO-29).
const repoRoot = resolve(fileURLToPath(new URL("../../", import.meta.url)));
const resolveDir = resolve(repoRoot, "engine/.claude/skills/styleseed/workflows/ss-resolve");
const resolver = resolve(resolveDir, "scripts/resolve-context.mjs");
const catalog = JSON.parse(readFileSync(resolve(resolveDir, "references/catalog.json"), "utf8"));
const FAMILY = 30;
const STATUS_FROM_KEY = 30;
const STATUS_APART = 35;
const STATUS_OWN_SPAN = 25;
const STATUS_HUES = { success: 148, warning: 78, danger: 27 };

const hueDistance = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
const hue = (hex) => hexToOklch(hex).h;

function withLock(lines, body) {
  const root = mkdtempSync(join(tmpdir(), "ss-key-roles-"));
  try {
    writeFileSync(join(root, "STYLESEED.md"), ["# StyleSeed — Design Lock", ...lines.map((line) => `- ${line}`), ""].join("\n"));
    return body(root);
  } finally { rmSync(root, { recursive: true, force: true }); }
}
const run = (root, extra = []) => spawnSync(process.execPath, [resolver, "--project-root", root, "--from-lock", "STYLESEED.md", "--agent", "claude", ...extra], { encoding: "utf8" });
const read = (root, path) => readFileSync(join(root, ...path.split("/")), "utf8");

// The three keys of the order: a dark green on an admin screen, a yellow on a booking screen, and a blue.
const CASES = [
  { name: "green", key: "#1E4D3B", grammar: "operations-console", domain: "booking", page: "dashboard", character: "calm" },
  { name: "yellow", key: "#F5C400", grammar: "consumer-service", domain: "booking", page: "form", character: "balanced" },
  { name: "blue", key: "#1D4ED8", grammar: "technical-instrument", domain: "none", page: "dashboard", character: "balanced" },
  // Keys beside a status hue, where a status used to be pushed off its meaning.
  { name: "red", key: "#DC2626", grammar: "consumer-service", domain: "booking", page: "form", character: "balanced" },
  { name: "rose", key: "#E11D48", grammar: "consumer-service", domain: "booking", page: "form", character: "vivid" },
  { name: "orange", key: "#EA580C", grammar: "consumer-service", domain: "booking", page: "form", character: "balanced" },
  { name: "bright yellow", key: "#F5C400", grammar: "consumer-service", domain: "booking", page: "form", character: "vivid" },
  { name: "bright green", key: "#16A34A", grammar: "operations-console", domain: "booking", page: "dashboard", character: "balanced" },
];
const lockOf = (c, extra = []) => [
  `App domain: ${c.domain}`, "Surface adapter: product-ui", `Page type: ${c.page}`, `Output grammar: ${c.grammar}`, "Brand recipe: auto", "Palette recipe: auto",
  `Key color: ${c.key}`, `Palette character: ${c.character}`, "Palette mode: light", "Palette harmony: auto", "Surface temperature: neutral", "Aesthetic profile: none", ...extra,
];

for (const c of CASES) {
  test(`a ${c.name} key colour: accent and focus in its hue family, status apart, no base-hue action line in the bundle (WO-29 1.1, 1.2)`, () => withLock(lockOf(c), (root) => {
    const result = run(root);
    assert.equal(result.status, 0, result.stderr);
    const palette = JSON.parse(read(root, ".styleseed/palette.json"));
    const { roles } = palette;
    const key = hue(c.key);
    for (const role of ["primary", "accent", "focus"]) assert.ok(hueDistance(hue(roles[role]), key) <= FAMILY, `${role} ${roles[role]} (hue ${hue(roles[role]).toFixed(0)}) is not within ${FAMILY} degrees of the key ${c.key} (hue ${key.toFixed(0)})`);
    const status = ["success", "warning", "danger"];
    const kept = palette.decisions.statusKeptBesideKey ?? {};
    const moved = palette.decisions.statusSeparatedFromKey ?? {};
    const bundleText = read(root, ".styleseed/effective-rules.md");
    for (const role of status) {
      const own = moved[role]?.to ?? STATUS_HUES[role];
      assert.ok(hueDistance(own, STATUS_HUES[role]) <= STATUS_OWN_SPAN, `${role} moved off its meaning, to ${own}`);
      if (role === "danger") assert.equal(own, STATUS_HUES.danger, "danger stays red");
      if (kept[role]) assert.ok(bundleText.includes(`sits beside the key's hue and keeps its own, so give it its label and icon`), `${role} kept beside the key, unsaid`);
      else assert.ok(hueDistance(own, key) >= STATUS_FROM_KEY, `${role} ${roles[role]} sits beside the key's hue, unrecorded`);
    }
    for (const a of status) for (const b of status) if (a < b) assert.ok(hueDistance(hue(roles[a]), hue(roles[b])) >= STATUS_APART, `${a} ${roles[a]} and ${b} ${roles[b]} are too close: ${hueDistance(hue(roles[a]), hue(roles[b])).toFixed(1)}`);
    assert.ok(palette.valid, "every contrast pair passes");

    const bundle = read(root, ".styleseed/effective-rules.md");
    const base = JSON.parse(read(root, ".styleseed/manifest.json")).selection.palette;
    const start = bundle.indexOf("## Generated semantic palette override");
    const section = bundle.slice(start, bundle.indexOf("\n---\n", start));
    // No orphan heading: the override is not under an empty heading of the base palette.
    assert.ok(!bundle.includes(`### ${base}\n\n## Generated semantic palette override`), "an empty heading precedes the override");
    const usage = catalog.palettes[base].split("\n").find((line) => line.startsWith("- Usage:"));
    assert.ok(usage && !bundle.includes(usage), `the base palette's usage line survives: ${usage}`);
    const baseRoles = Object.fromEntries(catalog.palettes[base].match(/Semantic roles: (.*)/u)[1].split(" · ").map((pair) => pair.split("=")));
    for (const role of ["primary", "accent", "focus"]) if (!Object.values(roles).includes(baseRoles[role])) assert.ok(!bundle.includes(baseRoles[role]), `the base palette's ${role} ${baseRoles[role]} is in the bundle`);
    // The key colour's roles come before anything the base palette says.
    const keyAt = section.indexOf(`primary=${roles.primary}`);
    assert.ok(keyAt > 0 && keyAt < section.indexOf("- Name:"), "the key colour's roles come first");
  }));
}

test("a harmony that was asked for still gives a second colour; the focus ring stays the key's (WO-29 1.1)", () => withLock(lockOf(CASES[0]).map((line) => (line === "Palette harmony: auto" ? "Palette harmony: contrast" : line)), (root) => {
  assert.equal(run(root).status, 0);
  const { roles } = JSON.parse(read(root, ".styleseed/palette.json"));
  assert.ok(hueDistance(hue(roles.accent), hue(CASES[0].key)) > 90, `contrast accent ${roles.accent}`);
  assert.ok(hueDistance(hue(roles.focus), hue(CASES[0].key)) <= FAMILY, `focus ${roles.focus}`);
}));

test("the lock records the colour given and the colour drawn; the resolver reads the given one, and says when the drawn one is stale (WO-29 1.3)", () => {
  const green = CASES[0];
  // Given and drawn: the given one is the key, the drawn one is never read as a key.
  const drawn = withLock(lockOf(green, ["Key color drawn: #2E6B53"]), (root) => {
    const result = run(root);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, "", "a drawn line that matches says nothing");
    const palette = JSON.parse(read(root, ".styleseed/palette.json"));
    assert.equal(palette.input.keyColor, green.key);
    assert.match(read(root, ".styleseed/effective-rules.md"), /- Key color: #1E4D3B\n- Key color drawn: #2E6B53/u);
    return palette.roles.primary;
  });
  assert.equal(drawn, "#2E6B53");
  withLock(lockOf(green, ["Key color drawn: #123456"]), (root) => {
    const result = run(root);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(read(root, ".styleseed/palette.json")).input.keyColor, green.key);
    assert.match(result.stderr, /STYLESEED\.md: "Key color drawn: #123456" is not the colour drawn, #2E6B53/u);
  });
  // A lock of today, with `Primary action` only, still resolves its key.
  withLock(lockOf(green).filter((line) => !line.startsWith("Key color")).concat("Primary action: #1E4D3B"), (root) => {
    assert.equal(run(root).status, 0);
    assert.equal(JSON.parse(read(root, ".styleseed/palette.json")).input.keyColor, green.key);
  });
  // Both lines: `Key color` wins, wherever `Primary action` stands.
  withLock(["Primary action: #123456", ...lockOf(green)], (root) => {
    assert.equal(run(root).status, 0);
    assert.equal(JSON.parse(read(root, ".styleseed/palette.json")).input.keyColor, green.key);
  });
});

// Review of WO-29: what the bundle says about the accent is true of the key; selection never takes the primary's own
// colour; and the focus ring, which is the primary's colour, is drawn apart from a filled primary button.
test("the accent line is true for a key without a hue, the accent never equals the primary, and focus is offset (WO-29 review)", () => {
  for (const key of ["#000000", "#808080", "#FFFFFF"]) withLock(lockOf({ ...CASES[0], key }), (root) => {
    assert.equal(run(root).status, 0);
    const bundle = read(root, ".styleseed/effective-rules.md");
    assert.ok(!bundle.includes("the accent stays in its hue family"), `${key}: the accent is said to be in a family the key does not have`);
    assert.ok(bundle.includes("The key colour has no hue: primary and focus are its ink, and the accent is a companion hue that carries selection"), key);
  });
  for (const key of ["#223377", "#AA6622"]) for (const harmony of ["auto", "tonal"]) {
    withLock(lockOf({ ...CASES[0], key }).map((line) => (line === "Palette harmony: auto" ? `Palette harmony: ${harmony}` : line)), (root) => {
      assert.equal(run(root).status, 0);
      const { roles } = JSON.parse(read(root, ".styleseed/palette.json"));
      assert.notEqual(roles.accent, roles.primary, `${key} ${harmony}: selection is the main action's colour`);
      assert.ok(hueDistance(hue(roles.accent), hue(key)) <= FAMILY, `${key} ${harmony}: accent left the family`);
    });
  }
  withLock(lockOf(CASES[0]), (root) => {
    assert.equal(run(root).status, 0);
    assert.ok(read(root, ".styleseed/effective-rules.md").includes("focus for every focus ring, drawn with an offset (outline-offset or ring-offset) so it stands apart from a filled primary button."));
  });
});
