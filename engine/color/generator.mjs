const VERSION = "1.0.0";

const CHARACTER = {
  calm: { label: "Calm", chroma: 0.72, accent: 0.78, surface: 0.010, primaryLight: 0.48, primaryDark: 0.76 },
  balanced: { label: "Balanced", chroma: 0.94, accent: 0.96, surface: 0.014, primaryLight: 0.50, primaryDark: 0.75 },
  vivid: { label: "Vivid", chroma: 1.14, accent: 1.15, surface: 0.018, primaryLight: 0.53, primaryDark: 0.78 },
  deep: { label: "Deep", chroma: 0.90, accent: 0.92, surface: 0.014, primaryLight: 0.42, primaryDark: 0.70 },
};

const TEMPERATURE_HUE = { neutral: null, warm: 65, cool: 245 };
const STATUS_HUES = { success: 148, warning: 78, danger: 27 };
const RAMP_LIGHTNESS = [0.98, 0.94, 0.88, 0.80, 0.70, 0.61, 0.53, 0.45, 0.36, 0.27, 0.18];
// The lightness from which a key that reads with dark text is kept as the fill (WO-30).
const KEPT_KEY_LIGHTNESS = 0.72;
const RAMP_KEYS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

function option(value, fallback, supported, label) {
  if (value === undefined || value === null || value === "") return fallback;
  if (!supported.includes(value)) {
    throw new Error(`Invalid ${label}: ${value}. Supported: ${supported.join(", ")}`);
  }
  return value;
}

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function wrapHue(value) {
  return ((value % 360) + 360) % 360;
}

function hueDistance(a, b) {
  const direct = Math.abs(wrapHue(a) - wrapHue(b));
  return Math.min(direct, 360 - direct);
}

function normalizeHex(input) {
  const value = String(input || "").trim();
  const expanded = /^#[0-9a-f]{3}$/i.test(value)
    ? `#${value.slice(1).split("").map((part) => part + part).join("")}`
    : value;
  if (!/^#[0-9a-f]{6}$/i.test(expanded)) throw new Error(`Invalid key color: ${input}`);
  return expanded.toUpperCase();
}

function hexToRgb(hex) {
  const value = normalizeHex(hex);
  return [1, 3, 5].map((index) => Number.parseInt(value.slice(index, index + 2), 16) / 255);
}

function linearize(value) {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function delinearize(value) {
  return value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;
}

function rgbToOklab(rgb) {
  const [r, g, b] = rgb.map(linearize);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

function oklabToLinearRgb({ l, a, b }) {
  const ll = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mm = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const ss = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * ll - 3.3077115913 * mm + 0.2309699292 * ss,
    -1.2684380046 * ll + 2.6097574011 * mm - 0.3413193965 * ss,
    -0.0041960863 * ll - 0.7034186147 * mm + 1.707614701 * ss,
  ];
}

function oklchToOklab({ l, c, h }) {
  const radians = wrapHue(h) * Math.PI / 180;
  return { l, a: c * Math.cos(radians), b: c * Math.sin(radians) };
}

function hexToOklch(hex) {
  const lab = rgbToOklab(hexToRgb(hex));
  const c = Math.sqrt(lab.a ** 2 + lab.b ** 2);
  return { l: lab.l, c, h: c < 0.0001 ? 0 : wrapHue(Math.atan2(lab.b, lab.a) * 180 / Math.PI) };
}

function inSrgb(linearRgb) {
  return linearRgb.every((value) => value >= -0.000001 && value <= 1.000001);
}

function fitOklch(color) {
  const target = { l: clamp(color.l), c: Math.max(0, color.c), h: wrapHue(color.h) };
  if (inSrgb(oklabToLinearRgb(oklchToOklab(target)))) return target;
  let low = 0;
  let high = target.c;
  for (let index = 0; index < 24; index += 1) {
    const c = (low + high) / 2;
    if (inSrgb(oklabToLinearRgb(oklchToOklab({ ...target, c })))) low = c;
    else high = c;
  }
  return { ...target, c: low };
}

function oklchToHex(input) {
  const color = fitOklch(input);
  const rgb = oklabToLinearRgb(oklchToOklab(color)).map((value) => clamp(delinearize(value)));
  return `#${rgb.map((value) => Math.round(value * 255).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(linearize);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function readableForeground(background, dark, light, target = 4.5) {
  const candidates = [dark, light].map((hex) => ({ hex, ratio: contrast(hex, background) }));
  candidates.sort((a, b) => b.ratio - a.ratio);
  return { ...candidates[0], pass: candidates[0].ratio >= target };
}

function accessibleFill(color, dark, light, target = 4.5) {
  const firstHex = oklchToHex(color);
  const firstForeground = readableForeground(firstHex, dark, light, target);
  if (firstForeground.pass) return { color: fitOklch(color), hex: firstHex, foreground: firstForeground.hex, ratio: firstForeground.ratio, adjusted: false };

  let winner = null;
  for (let step = 3; step <= 97; step += 1) {
    const candidate = fitOklch({ ...color, l: step / 100 });
    const hex = oklchToHex(candidate);
    const foreground = readableForeground(hex, dark, light, target);
    if (!foreground.pass) continue;
    const distance = Math.abs(candidate.l - color.l) + Math.abs(candidate.c - color.c) * 0.25;
    if (!winner || distance < winner.distance) winner = { color: candidate, hex, foreground: foreground.hex, ratio: foreground.ratio, distance };
  }
  if (!winner) throw new Error("Unable to derive an accessible fill");
  return { ...winner, adjusted: true };
}

function rolePair(roles, foreground, background, minimum) {
  const ratio = contrast(roles[foreground], roles[background]);
  return { foreground, background, ratio: Number(ratio.toFixed(2)), minimum, pass: ratio >= minimum };
}

// `auto` keeps the accent in the key's own hue family (at most KEY_FAMILY_SPAN degrees away), so every role that marks
// action, selection, or focus reads as the key colour. `tonal`, `adjacent`, and `contrast` are a second colour the
// person asked for. A key without a hue has no family to keep: its `auto` accent is the companion hue it always was.
const KEY_FAMILY_SPAN = 24;
function chooseAccentHue(keyHue, harmony, character, statusHues = STATUS_HUES, achromatic = false) {
  const family = harmony === "auto" && !achromatic;
  const offsets = family ? [0, 12, -12, KEY_FAMILY_SPAN, -KEY_FAMILY_SPAN] : {
    tonal: [0, 24, -24],
    adjacent: [42, -42, 68, -68],
    contrast: [145, -145, 180, 118, -118],
    auto: character === "calm" ? [42, -42, 68, -68] : character === "deep" ? [-72, 72, 132, -132] : [118, -118, 148, -148, 42],
  }[harmony];
  const candidates = offsets.map((offset, index) => {
    const hue = wrapHue(keyHue + offset);
    const semanticDistance = Math.min(...Object.values(statusHues).map((statusHue) => hueDistance(hue, statusHue)));
    const keyDistance = hueDistance(hue, keyHue);
    const separationTarget = family || harmony === "tonal" ? 12 : harmony === "adjacent" ? 46 : 130;
    const score = semanticDistance * 0.75 - Math.abs(keyDistance - separationTarget) * 0.3 - index * 0.5;
    return { hue, offset, score, semanticDistance };
  });
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0];
}

// Status roles keep their meanings. A status hue closer than STATUS_KEY_GAP degrees to the key (success beside a green
// key, warning beside a yellow one) could read as the key's action colour, so that status may move, but only while it
// keeps its meaning: at most STATUS_OWN_SPAN degrees from its own hue, and at least STATUS_APART degrees from the other
// statuses. Danger never moves: it stays red. A status that cannot move within those limits keeps its hue, and its label
// and icon carry the difference; that is recorded under `decisions.statusKeptBesideKey`, a move under
// `decisions.statusSeparatedFromKey`.
const STATUS_KEY_GAP = 30;
const STATUS_OWN_SPAN = 25;
const STATUS_APART = 35;
function separateStatusHues(keyHue, achromatic) {
  const hues = { ...STATUS_HUES };
  const moved = {};
  const kept = {};
  if (achromatic) return { hues, moved, kept };
  for (const [role, hue] of Object.entries(STATUS_HUES)) {
    if (hueDistance(hue, keyHue) >= STATUS_KEY_GAP) continue;
    const others = Object.entries(hues).filter(([other]) => other !== role).map(([, value]) => value);
    const candidates = role === "danger" ? [] : Array.from({ length: STATUS_OWN_SPAN * 2 + 1 }, (_, index) => wrapHue(hue + index - STATUS_OWN_SPAN))
      .filter((candidate) => hueDistance(candidate, keyHue) >= STATUS_KEY_GAP && others.every((other) => hueDistance(candidate, other) >= STATUS_APART))
      .sort((a, b) => hueDistance(a, hue) - hueDistance(b, hue));
    if (candidates.length) {
      hues[role] = candidates[0];
      moved[role] = { from: hue, to: Number(candidates[0].toFixed(2)) };
    } else {
      kept[role] = { hue, fromKey: Number(hueDistance(hue, keyHue).toFixed(2)), carriedBy: "label and icon" };
    }
  }
  return { hues, moved, kept };
}

// The focus ring is the key's: the primary when it reads at 3:1 on the background and the surface, else the key's hue
// at the nearest lightness that does.
function keyFocus(primary, hue, chroma, background, surface, mode) {
  const reads = (hex) => Math.min(contrast(hex, background), contrast(hex, surface)) >= 3;
  if (reads(primary.hex)) return primary.hex;
  const steps = [];
  for (let offset = 1; offset <= 97; offset += 1) steps.push(primary.color.l + (mode === "dark" ? offset : -offset) / 100, primary.color.l + (mode === "dark" ? -offset : offset) / 100);
  for (const l of steps) {
    if (l < 0.03 || l > 0.97) continue;
    const hex = oklchToHex({ l, c: chroma, h: hue });
    if (reads(hex)) return hex;
  }
  throw new Error("Unable to derive a focus colour from the key");
}

// The dark ink of a key kept as the fill: the key's hue at the nearest lightness below the key that reads at 4.5:1 on
// the background and the surface. Chroma starts at the key's and is reduced only as far as sRGB needs (fitOklch).
function brandInkFor(key, background, surface) {
  const reads = (hex) => Math.min(contrast(hex, background), contrast(hex, surface)) >= 4.5;
  for (let step = Math.floor(key.l * 1000); step >= 30; step -= 2) {
    const color = fitOklch({ l: step / 1000, c: key.c, h: key.h });
    const hex = oklchToHex(color);
    if (reads(hex)) return { color, hex };
  }
  throw new Error("Unable to derive a dark ink from the key");
}

function surfaceColor(lightness, hue, chroma) {
  return oklchToHex({ l: lightness, c: chroma, h: hue });
}

function makeRamp(hue, chroma) {
  return Object.fromEntries(RAMP_LIGHTNESS.map((lightness, index) => {
    const centerWeight = 0.62 + 0.38 * (1 - Math.abs(lightness - 0.56) / 0.5);
    return [RAMP_KEYS[index], oklchToHex({ l: lightness, c: chroma * clamp(centerWeight, 0.5, 1), h: hue })];
  }));
}

function tokenCss(result) {
  const declarations = Object.entries(result.roles)
    .map(([role, value]) => `  --ss-${role.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`)}: ${value};`)
    .join("\n");
  const ramps = Object.entries(result.ramps)
    .flatMap(([name, ramp]) => Object.entries(ramp)
      .map(([step, value]) => `  --ss-${name}-${step}: ${value};`))
    .join("\n");
  return `:root {\n${declarations}\n${ramps}\n}`;
}

export function generatePalette(options = {}) {
  const keyColor = normalizeHex(options.keyColor || "#276B5E");
  const mode = option(options.mode, "light", ["light", "dark"], "mode");
  const character = option(options.character, "balanced", Object.keys(CHARACTER), "character");
  const harmony = option(options.harmony, "auto", ["auto", "tonal", "adjacent", "contrast"], "harmony");
  const temperature = option(options.temperature, "neutral", Object.keys(TEMPERATURE_HUE), "temperature");
  const config = CHARACTER[character];
  const key = hexToOklch(keyColor);
  // Black, charcoal, and grey keys have no hue to preserve: their identity is ink. The fallback
  // hue only seeds companion scoring; it must not tint the primary, its ramp, or neutral surfaces.
  const achromatic = key.c < 0.025;
  const keyHue = achromatic ? 250 : key.h;
  const identityHue = achromatic ? key.h : keyHue;
  const neutralHue = TEMPERATURE_HUE[temperature] ?? identityHue;
  const neutralChroma = temperature !== "neutral" ? config.surface : achromatic ? key.c * 0.08 : Math.min(config.surface, Math.max(0.004, key.c * 0.08));
  const darkInk = surfaceColor(mode === "dark" ? 0.10 : 0.15, neutralHue, neutralChroma * 0.55);
  const lightPaper = surfaceColor(mode === "dark" ? 0.96 : 0.99, neutralHue, neutralChroma * 0.42);

  const primaryChroma = achromatic ? key.c : clamp(Math.max(key.c, 0.095) * config.chroma, 0.075, character === "vivid" ? 0.25 : 0.19);
  // A mid-grey action reads as disabled, so achromatic primaries stay near the mode's ink or paper.
  const primaryLightness = achromatic
    ? mode === "dark" ? clamp(key.l, 0.90, 0.96) : clamp(key.l, 0.15, 0.35)
    : mode === "dark" ? config.primaryDark : config.primaryLight;
  // A light key that already reads with dark text is the fill as given: the main button is the key, its text darkInk,
  // and character does not change it. Light means OKLCH lightness of at least KEPT_KEY_LIGHTNESS: a saturated mid key
  // (a mid blue, green, or orange) can reach 4.5:1 with dark text too, but a dark label on it reads wrong, so it keeps
  // today's path. Every other key takes the character's lightness and chroma, as before.
  const keyKept = mode === "light" && !achromatic && key.l >= KEPT_KEY_LIGHTNESS && contrast(keyColor, darkInk) >= 4.5;
  const primary = keyKept
    ? { color: fitOklch(key), hex: keyColor, foreground: darkInk, ratio: contrast(keyColor, darkInk), adjusted: false }
    : accessibleFill({ l: primaryLightness, c: primaryChroma, h: identityHue }, darkInk, lightPaper);
  const statusHues = separateStatusHues(keyHue, achromatic);
  let accentChoice = chooseAccentHue(keyHue, harmony, character, statusHues.hues, achromatic);
  const accentChroma = clamp(Math.max(primary.color.c * config.accent, 0.085), 0.075, character === "vivid" ? 0.22 : 0.17);
  let accent = accessibleFill({ l: mode === "dark" ? 0.79 : 0.48, c: accentChroma, h: accentChoice.hue }, darkInk, lightPaper);
  // Selection must differ from the main action: when an auto or tonal accent comes out as the primary's own colour, it
  // takes the family's next hue, 12 degrees away (on the side further from the statuses).
  if ((harmony === "auto" || harmony === "tonal") && !achromatic && accent.hex === primary.hex) {
    const sides = [12, -12].map((offset) => ({ offset, hue: wrapHue(keyHue + offset) }))
      .map((side) => ({ ...side, semanticDistance: Math.min(...Object.values(statusHues.hues).map((statusHue) => hueDistance(side.hue, statusHue))) }))
      .sort((a, b) => b.semanticDistance - a.semanticDistance);
    accentChoice = { ...accentChoice, ...sides[0] };
    accent = accessibleFill({ l: mode === "dark" ? 0.79 : 0.48, c: accentChroma, h: accentChoice.hue }, darkInk, lightPaper);
  }

  const levels = mode === "dark"
    ? { background: 0.105, surface: 0.155, chrome: 0.215, muted: 0.72, border: 0.34 }
    : { background: 0.965, surface: 0.992, chrome: 0.91, muted: 0.43, border: 0.79 };
  const background = surfaceColor(levels.background, neutralHue, neutralChroma);
  const surface = surfaceColor(levels.surface, neutralHue, neutralChroma * 0.55);
  const chrome = surfaceColor(levels.chrome, neutralHue, neutralChroma * 1.25);
  const foreground = mode === "dark" ? lightPaper : darkInk;
  const mutedForegroundCandidate = surfaceColor(levels.muted, neutralHue, neutralChroma * 0.7);
  const mutedForeground = contrast(mutedForegroundCandidate, background) >= 4.5
    ? mutedForegroundCandidate
    : readableForeground(background, darkInk, lightPaper, 4.5).hex;
  const chromeForeground = readableForeground(chrome, darkInk, lightPaper, 4.5).hex;

  const status = Object.fromEntries(Object.entries(statusHues.hues).map(([role, hue]) => {
    const chroma = role === "warning" ? 0.12 : 0.14;
    return [role, accessibleFill({ l: mode === "dark" ? 0.78 : 0.44, c: chroma, h: hue }, darkInk, lightPaper)];
  }));

  // A kept key is too light to be a line, a text, or a focus ring on the page: those take brandInk, the dark ink of its
  // hue. The role exists only on that path, so every other palette stays as it was.
  const brandInk = keyKept ? brandInkFor(key, background, surface) : null;
  const focus = keyKept ? brandInk.hex : keyFocus(primary, primary.color.h, primary.color.c, background, surface, mode);

  const roles = {
    background,
    surface,
    chrome,
    foreground,
    mutedForeground,
    chromeForeground,
    border: surfaceColor(levels.border, neutralHue, neutralChroma * 1.4),
    primary: primary.hex,
    primaryForeground: primary.foreground,
    ...(keyKept ? { brandInk: brandInk.hex } : {}),
    accent: accent.hex,
    accentForeground: accent.foreground,
    focus,
    success: status.success.hex,
    successForeground: status.success.foreground,
    warning: status.warning.hex,
    warningForeground: status.warning.foreground,
    danger: status.danger.hex,
    dangerForeground: status.danger.foreground,
  };

  const contrastChecks = [
    rolePair(roles, "foreground", "background", 4.5),
    rolePair(roles, "mutedForeground", "background", 4.5),
    rolePair(roles, "foreground", "surface", 4.5),
    rolePair(roles, "chromeForeground", "chrome", 4.5),
    rolePair(roles, "primaryForeground", "primary", 4.5),
    rolePair(roles, "accentForeground", "accent", 4.5),
    rolePair(roles, "successForeground", "success", 4.5),
    rolePair(roles, "warningForeground", "warning", 4.5),
    rolePair(roles, "dangerForeground", "danger", 4.5),
    rolePair(roles, "focus", "background", 3),
    rolePair(roles, "focus", "surface", 3),
    ...(keyKept ? [rolePair(roles, "brandInk", "background", 4.5), rolePair(roles, "brandInk", "surface", 4.5)] : []),
  ];

  const result = {
    schemaVersion: 1,
    generator: { name: "StyleSeed Palette Engine", version: VERSION, colorSpace: "OKLCH", targetGamut: "sRGB" },
    input: { keyColor, mode, character, harmony, temperature },
    normalizedKey: {
      hex: keyColor,
      oklch: { l: Number(key.l.toFixed(4)), c: Number(key.c.toFixed(4)), h: Number(keyHue.toFixed(2)) },
    },
    decisions: {
      character: `${config.label} character controls lightness/chroma before hue harmony.`,
      accent: { hue: Number(accentChoice.hue.toFixed(2)), offset: accentChoice.offset, method: harmony, inKeyFamily: harmony === "auto" && !achromatic, avoidsStatusCollisionBy: Number(accentChoice.semanticDistance.toFixed(2)) },
      ...(Object.keys(statusHues.moved).length ? { statusSeparatedFromKey: statusHues.moved } : {}),
      ...(Object.keys(statusHues.kept).length ? { statusKeptBesideKey: statusHues.kept } : {}),
      focus: keyKept
        ? "The focus ring is brandInk: the key is too light to read at 3:1 on the background, so the ring takes the dark ink of its hue."
        : "The focus ring takes the key's hue: the primary when it reads at 3:1 on the background and the surface, else the key's hue at the nearest lightness that does.",
      ...(keyKept ? { keyKeptAsFill: "The key is light and reads with dark text, so the primary is the key as given and its text is dark; the character does not change it. Links, outlines, icons, selected tabs, and the focus ring use brandInk, the key's hue at the nearest lightness that reads at 4.5:1 on the background and the surface." } : {}),
      primaryAdjustedForContrast: primary.adjusted,
      accentAdjustedForContrast: accent.adjusted,
      ...(achromatic ? { achromaticKey: "The key has no hue; the primary stays ink-neutral and only the companion accent carries hue." } : {}),
      allocation: { dominant: "canvas and surfaces", secondary: "chrome, type, and supporting structure", accent: "task-appropriate primary/accent emphasis; no universal percentage" },
    },
    ramps: { primary: makeRamp(identityHue, primaryChroma), accent: makeRamp(accentChoice.hue, accentChroma) },
    roles,
    contrast: contrastChecks,
    valid: contrastChecks.every((item) => item.pass),
    assetBrief: {
      anchors: [background, primary.hex, accent.hex],
      hierarchy: "Assign background, primary, and accent emphasis to the approved image role and content; preserve readable relationships without a fixed area ratio",
      avoid: ["color roles that conflict with the approved task or brand", "decorative color that obscures content or state meaning", "essential text baked into generated imagery"],
    },
    reasoning: [
      "Character is chosen before harmony: lightness and chroma drive perceived calm or intensity more reliably than hue geometry alone.",
      "The key hue is preserved while chroma is reduced to the sRGB gamut boundary instead of clipping RGB channels.",
      harmony === "auto" && !achromatic
        ? "With auto harmony the accent stays in the key's hue family, so action, selection, and focus all read as the key colour; a named harmony asks for a second colour."
        : `The ${harmony} accent candidate is scored for separation from the key and reserved success, warning, and danger hues.`,
      "A status hue beside the key's hue moves away from it only while it keeps its meaning (near its own hue, apart from the other statuses); otherwise it stays, and its label and icon carry it.",
      "Reference colors are mapped through semantic roles; components should never consume raw ramp values directly.",
      "Every text, action, status, and focus pair is checked after generation; failing fills are moved in lightness while preserving hue identity.",
    ],
  };
  return { ...result, css: tokenCss(result) };
}

export { contrast, hexToOklch, normalizeHex, oklchToHex, tokenCss as generatePaletteCss };
