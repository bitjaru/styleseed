import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { contrast, generatePalette, hexToOklch, oklchToHex } from "../../engine/.claude/skills/styleseed/workflows/ss-resolve/scripts/palette-generator.mjs";

// WO-30: a light key colour is painted as it is, with dark text. In light mode a hued key of OKLCH lightness 0.72 or more
// that reads at 4.5:1 with the palette's dark ink is the primary as given; links, outlines, icons, and the focus ring take brandInk, the key's hue at
// the nearest lightness that reads at 4.5:1 on the page. Every other key, and every key in dark mode, is drawn as before.
const repoRoot = resolve(fileURLToPath(new URL("../../", import.meta.url)));
const resolveDir = resolve(repoRoot, "engine/.claude/skills/styleseed/workflows/ss-resolve");
const resolver = resolve(resolveDir, "scripts/resolve-context.mjs");
const proposer = resolve(resolveDir, "scripts/propose-system.mjs");
const LIGHT_KEYS = ["#FFD400", "#F5C400", "#FAE100", "#E8A0B4", "#F4B6C2", "#0CEFD3", "#FFD60A", "#B8FF5A"];
const CHARACTERS = ["calm", "balanced", "vivid", "deep"];
const HARMONIES = ["auto", "tonal", "adjacent", "contrast"];
const TEMPERATURES = ["neutral", "warm", "cool"];
const HUE_SPAN = 10;
const hueDistance = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
const reads = (hex, roles, least) => Math.min(contrast(hex, roles.background), contrast(hex, roles.surface)) >= least;

test("a light key is the primary as given, with dark text; brandInk and the focus ring are the dark ink of its hue (WO-30 1-3, 5)", () => {
  for (const keyColor of LIGHT_KEYS) {
    assert.equal(oklchToHex(hexToOklch(keyColor)), keyColor, `${keyColor} is in sRGB as given`);
    for (const character of CHARACTERS) for (const harmony of HARMONIES) for (const temperature of TEMPERATURES) {
      const label = `${keyColor} ${character} ${harmony} ${temperature}`;
      const palette = generatePalette({ keyColor, mode: "light", character, harmony, temperature });
      const { roles } = palette;
      assert.equal(roles.primary, keyColor, `${label}: primary`);
      // In light mode the palette's dark ink is its foreground.
      assert.equal(roles.primaryForeground, roles.foreground, `${label}: primaryForeground is the dark ink`);
      assert.ok(contrast(roles.primaryForeground, roles.primary) >= 4.5, `${label}: the button's text`);
      assert.ok(reads(roles.brandInk, roles, 4.5), `${label}: brandInk ${roles.brandInk} on the page and the card`);
      assert.ok(hueDistance(hexToOklch(roles.brandInk).h, hexToOklch(keyColor).h) <= HUE_SPAN, `${label}: brandInk ${roles.brandInk} keeps the key's hue`);
      assert.equal(roles.focus, roles.brandInk, `${label}: the focus ring is brandInk`);
      assert.ok(reads(roles.focus, roles, 3), `${label}: focus`);
      // The accent is not a second light fill beside the main button.
      assert.notEqual(roles.accent, roles.primary, `${label}: accent`);
      assert.notEqual(roles.accentForeground, roles.primaryForeground, `${label}: the accent takes light text`);
      assert.equal(palette.valid, true, `${label}: valid`);
      for (const pair of ["background", "surface"]) assert.ok(palette.contrast.some((item) => item.foreground === "brandInk" && item.background === pair && item.minimum === 4.5 && item.pass), `${label}: brandInk/${pair} is checked`);
      assert.equal(typeof palette.decisions.keyKeptAsFill, "string", `${label}: recorded`);
      assert.equal(palette.decisions.primaryAdjustedForContrast, false);
      assert.match(palette.css, new RegExp(`--ss-brand-ink: ${roles.brandInk};`, "u"));
    }
    // Character does not change a kept key; dark mode is drawn as before, without the role.
    assert.equal(new Set(CHARACTERS.map((character) => generatePalette({ keyColor, character }).roles.primary)).size, 1);
    const dark = generatePalette({ keyColor, mode: "dark" });
    assert.equal(dark.roles.brandInk, undefined, `${keyColor} dark`);
    assert.equal(dark.decisions.keyKeptAsFill, undefined);
  }
});

// sha256 over JSON.stringify(generatePalette(...)) of every mode × character × harmony × temperature, taken from main
// at a7dd0fe before this change. A key that does not read with dark text is drawn byte for byte as it was.
const UNCHANGED = {
  "#1E4D3B": "03f2197007566eff1a93d57a70258b500280e36e19e6b79e14b845a42cf1a360",
  "#00736B": "f7cef306d30810df69ed0a23de3bbb079b74cdfd550e53f2312dd69572c28b41",
  "#2563EB": "311491dc39c30c01bcc0a731e4bab22aa02836b500366692dc5c4e6e59f8b108",
  "#DC2626": "130a9ef276c5a7ef1935e29ef365a428bc955f2f9f0bacf468c2ca7530d7d703",
  "#0A0A0A": "e05b65c5446543c6b022db20f54505bdcdaaea5e92d2c9bd0627d154506f3b20",
  // Saturated mid keys reach 4.5:1 with dark text too, but are under the lightness floor: today's path.
  "#0A84FF": "c0f47979da38d15e089c9c2e4dc834865b540f78c10cdbf56fda9c5de5cd5461",
  "#FF2D55": "5bac39d047173f637217ed92f272722eb6ac153818f4a4c769dca7bc2145827f",
  "#EA580C": "525ddfa569f4568293f4fa96f960c58f18998b22c5a6ed2e8c1a06357c20b13a",
  "#16A34A": "4dade8b0de028a65c084b8007fe32d534f45ea50d1215eb4dc34d72c219914c0",
  "#D84A2F": "dbe0b9d14dc843902386b933b32f6945aaf34d20fb49e57331704cc0672119b2",
  "#A98BFF": "2b8bb9bc9cbac89b01f3c4ae754f397caef75fd9d4263e57ba5db6d3fbebc5aa",
};
test("keys that do not read with dark text are drawn byte for byte as before, and so is the site's palette (WO-30)", () => {
  for (const [keyColor, expected] of Object.entries(UNCHANGED)) {
    const hash = createHash("sha256");
    for (const mode of ["light", "dark"]) for (const character of CHARACTERS) for (const harmony of HARMONIES) for (const temperature of TEMPERATURES) {
      const palette = generatePalette({ keyColor, mode, character, harmony, temperature });
      assert.equal(palette.roles.brandInk, undefined, `${keyColor} ${mode} ${character}`);
      hash.update(JSON.stringify(palette));
    }
    assert.equal(hash.digest("hex"), expected, `${keyColor} changed`);
  }
  const site = JSON.parse(readFileSync(resolve(repoRoot, "demo-pricing/content/site-docs-palette.json"), "utf8"));
  const regenerated = generatePalette(site.input);
  for (const field of ["roles", "contrast", "decisions", "ramps", "css", "valid"]) assert.deepEqual(regenerated[field], site[field], `site palette ${field}`);
});

test("a sweep of keys, characters, harmonies, and modes: nothing throws, every pair passes, brandInk keeps the key's hue (WO-30)", () => {
  let total = 0;
  let kept = 0;
  let minHue = Infinity;
  let maxHue = 0;
  let minL = Infinity;
  let maxL = 0;
  for (let h = 0; h < 360; h += 15) for (const l of [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.88, 0.95]) for (const c of [0.03, 0.08, 0.14, 0.2, 0.3]) {
    const keyColor = oklchToHex({ l, c, h });
    for (const mode of ["light", "dark"]) for (const character of CHARACTERS) for (const harmony of HARMONIES) {
      const temperature = TEMPERATURES[total % 3];
      total += 1;
      const label = `${keyColor} ${mode} ${character} ${harmony} ${temperature}`;
      const palette = generatePalette({ keyColor, mode, character, harmony, temperature });
      assert.equal(palette.valid, true, `${label}: ${JSON.stringify(palette.contrast.filter((item) => !item.pass))}`);
      const { roles } = palette;
      if (!roles.brandInk) continue;
      kept += 1;
      assert.equal(mode, "light", label);
      assert.equal(roles.primary, keyColor, label);
      assert.notEqual(roles.accentForeground, roles.primaryForeground, `${label}: the accent is a second light fill`);
      const distance = hueDistance(hexToOklch(roles.brandInk).h, hexToOklch(keyColor).h);
      assert.ok(distance <= HUE_SPAN, `${label}: brandInk ${roles.brandInk} is ${distance.toFixed(1)} degrees off the key`);
      const { l: keyL } = hexToOklch(keyColor);
      assert.ok(keyL >= 0.72, `${label}: a key under the lightness floor is kept`);
      minL = Math.min(minL, keyL);
      maxL = Math.max(maxL, keyL);
      minHue = Math.min(minHue, distance);
      maxHue = Math.max(maxHue, distance);
    }
  }
  assert.ok(kept > 0 && kept < total);
  console.log(`light-key sweep: ${total} palettes, ${kept} keep the key as the fill; brandInk is ${minHue.toFixed(2)} to ${maxHue.toFixed(2)} degrees from the key's hue; kept keys have OKLCH L ${minL.toFixed(3)} to ${maxL.toFixed(3)}`);
});

function withLock(key, body) {
  const root = mkdtempSync(join(tmpdir(), "ss-light-key-"));
  try {
    writeFileSync(join(root, "STYLESEED.md"), ["# StyleSeed — Design Lock", ...[
      "App domain: booking", "Surface adapter: product-ui", "Page type: form", "Output grammar: consumer-service", "Brand recipe: auto", "Palette recipe: auto",
      `Key color: ${key}`, `Key color drawn: ${key}`, "Palette character: balanced", "Palette mode: light", "Palette harmony: auto", "Surface temperature: neutral", "Aesthetic profile: none",
    ].map((line) => `- ${line}`), ""].join("\n"));
    return body(root);
  } finally { rmSync(root, { recursive: true, force: true }); }
}

test("the bundle says it plainly, the lock's drawn colour is the key, and the first drawing shows the key as the button (WO-30 6-8)", () => withLock("#FFD400", (root) => {
  const resolved = spawnSync(process.execPath, [resolver, "--project-root", root, "--from-lock", "STYLESEED.md", "--agent", "claude"], { encoding: "utf8" });
  assert.equal(resolved.status, 0, resolved.stderr);
  assert.equal(resolved.stderr, "", "`Key color drawn` equal to the key says nothing");
  const palette = JSON.parse(readFileSync(join(root, ".styleseed", "palette.json"), "utf8"));
  const { roles } = palette;
  assert.equal(roles.primary, "#FFD400");
  const bundle = readFileSync(join(root, ".styleseed", "effective-rules.md"), "utf8");
  const line = bundle.split("\n").find((text) => text.startsWith("- The main button is the key colour with dark text"));
  assert.equal(line, `- The main button is the key colour with dark text: primary=#FFD400 with primaryForeground=${roles.primaryForeground}. Links, selected tab text and its underline, outline and ghost buttons, icons, the active navigation marker, a border that marks selection, and the focus ring use the dark ink of the same hue, brandInk=${roles.brandInk}. The key colour is too light to read as a text or a line on the page, so it is a fill only.`);
  for (const word of ["axis", "ledger", "corpus", "lineage", "bucket", "claim", "kit", "pooled", "token", "grammar", "recipe", "lock", "radius"]) assert.ok(!new RegExp(`\\b${word}`, "iu").test(line), word);
  assert.match(bundle, /brandInk\/background=\d/u);
  assert.match(bundle, /- Key color: #FFD400\n- Key color drawn: #FFD400/u);

  const drawn = spawnSync(process.execPath, [proposer, "--project-root", root, "--surface", "touch", "--draw"], { encoding: "utf8" });
  assert.equal(drawn.status, 0, drawn.stderr);
  const html = readFileSync(join(root, ".styleseed", "proposals", "look.html"), "utf8");
  assert.ok(html.includes(`.primary{border-color:#FFD400;background:#FFD400;color:${roles.primaryForeground}}`), "the drawing's button is the key with dark text");
  assert.ok(drawn.stdout.includes(`The key colour \`#FFD400\` is the filled button as it is, with dark text \`${roles.primaryForeground}\`.`), drawn.stdout);
}));
