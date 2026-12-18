// `.styleseed/system.css`: the stylesheet a project without a registry imports once, outside every cascade layer,
// so the sizes of its look and the default height and corners its ledger records are drawn. Pure: no I/O. The
// resolver writes it on every resolve of a lock project, never for a registry, and never removes it: a project
// imports it, and an import of a missing file stops the project's build.
//
// The first block is the look: nine sizes of the brand recipe, the text engine/css/recipes.css writes, read from
// references/engine-defaults.json. `:where(:root)` (0,0,0) yields to every other rule outside a layer, so a project
// that imports recipes.css there draws exactly what it drew, in either import order, and a look set on a nested root
// keeps its own values. A rule inside a layer loses to it, also a recipes.css imported into one. It is written for
// product-ui alone: the sizes are of controls and pages in CSS pixels. For another adapter `look` is null, and the
// file, the bundle's paragraph, and the final line say what is recorded and nothing else. `--ss-system-file` marks the file as loaded for `drift-report.mjs --sizes`; nothing reads its
// value.
//
// The second block is what the ledger records. Its selectors are doubled so the rule outranks a recipe block wherever
// the attribute sits and on either side of recipes.css: `:root:root` (0,2,0) beats `:root` and
// `[data-styleseed-recipe="…"]` (0,1,0) on <html>, which also reaches a page with no attribute and what is rendered
// into body beside a nested root; `[data-styleseed-recipe][data-styleseed-recipe]` (0,2,0) beats a recipe block on
// <body> or a nested root. Inside a layer the height and the control corner lose to an unlayered recipe block, and the
// field corner, which no recipe sets, still applies.
//
// Nothing typed reaches the CSS: the look's values pass LOOK_VALUE, the corners are whole numbers the ledger
// validated, the height is the digits of the entry's `default-height:<px>; ` token (runtime-contract.mjs
// parseDefaultHeight), and the ids look like D-001.
import { parseDefaultHeight } from "./runtime-contract.mjs";

export const SYSTEM_CSS_PATH = ".styleseed/system.css";
// Set on `:root` by the first block and by nothing else.
export const SYSTEM_FILE_MARKER = "--ss-system-file";

// What each size is, in the bundle's table and in SYSTEM.md (system-proposal.mjs).
export const ROW_NAMES = Object.freeze({
  controlHeight: "Default height of controls (buttons, inputs, selects, tabs)",
  controlRadius: "Corner of buttons and the controls that share it",
  fieldRadius: "Corner of inputs, selects, and textareas",
  insetRadius: "Corner of list rows",
  iconRadius: "Corner of the box behind an icon",
  surfaceRadius: "Corner of cards",
  surfaceBorderWidth: "Width of a card's border",
  surfacePadding: "Padding inside a section card and the other pattern cards",
  sectionGap: "Gap between sections",
  pageGutter: "Side margin of the page",
});

// The sizes a look sets, in the order the first block declares them. The shadow and the icon background of a recipe
// are not sizes and name theme variables a project without a StyleSeed skin does not have.
export const LOOK_SIZES = Object.freeze([
  ["controlHeight", "--ss-control-height"],
  ["controlRadius", "--ss-control-radius"],
  ["insetRadius", "--ss-inset-radius"],
  ["iconRadius", "--ss-icon-radius"],
  ["surfaceRadius", "--ss-surface-radius"],
  ["surfaceBorderWidth", "--ss-surface-border-width"],
  ["surfacePadding", "--ss-surface-padding"],
  ["sectionGap", "--ss-section-gap"],
  ["pageGutter", "--ss-page-gutter"],
].map(([key, variable]) => Object.freeze({ key, variable })));
// A px value, or a clamp() of plain words: no bare 0 (it breaks a calc()) and nothing that could end a declaration.
export const LOOK_VALUE = /^(?:\d+(?:\.\d+)?px|clamp\([0-9a-z.,% ]+\))$/u;

/**
 * What is wrong with the `css` of one recipe in engine-defaults.json, or null: it holds the nine variables of
 * LOOK_SIZES and nothing else, each with a value LOOK_VALUE accepts.
 * @param {unknown} css
 * @returns {string | null}
 */
export function lookCssError(css) {
  if (!css || typeof css !== "object" || Array.isArray(css)) return "must map the nine size variables of the look to their CSS values";
  const names = LOOK_SIZES.map(({ variable }) => variable);
  const extra = Object.keys(css).filter((key) => !names.includes(key));
  if (extra.length) return `unknown key(s) ${extra.join(", ")}`;
  const missing = names.filter((name) => !Object.hasOwn(css, name));
  if (missing.length) return `missing ${missing.join(", ")}`;
  const bad = names.find((name) => typeof css[name] !== "string" || !LOOK_VALUE.test(css[name]));
  return bad ? `${bad} must be a px value such as 12px or a clamp(…) of them` : null;
}

// What the ledger can set, in the order the second block declares it. `title` names it in the resolver's final line.
// `replaces` is for the paragraph of a project without a look: `of` is whose value it replaces, `what` the value.
const HEIGHT = Object.freeze({ key: "controlHeight", axis: "controlHeights", variable: "--ss-control-height", title: "default control height", replaces: Object.freeze({ of: "the brand recipe's", what: "control height" }) });
const CORNERS = Object.freeze([
  Object.freeze({ key: "controlRadius", axis: "controlRadius", variable: "--ss-control-radius", title: "control corner", replaces: Object.freeze({ of: "the brand recipe's", what: "control corner" }) }),
  Object.freeze({ key: "fieldRadius", axis: "fieldRadius", variable: "--ss-field-radius", title: "field corner", replaces: Object.freeze({ of: "the skin's", what: "field corner" }) }),
]);
// A ledger holds at most one project-wide decision per axis (runtime-contract.mjs); a corner can be nothing else.
const projectWide = (decisions, axis) => decisions.find((entry) => entry.kind === "decision" && entry.axis === axis && !entry.scope) ?? null;

/**
 * The recorded values `.styleseed/system.css` draws, and why a recorded default height is not drawn. The file, the
 * bundle's section, and the resolver's final line all read this.
 * - The height: the project-wide `controlHeights` decision, read with parseDefaultHeight and nothing else. Drawn when
 *   its source carries the token and the rest is not `engine-default:recipe.…` (the person took the height from
 *   somewhere else); the number is the token's, never a position in the values. A scoped decision is not drawn (the
 *   file knows no screens), and an exception adds allowed values, not a default.
 * - The corners: the project-wide `controlRadius` and `fieldRadius` decisions.
 * @param {object[]} decisions the normalized ledger
 * @returns {{drawn: {key: string, axis: string, variable: string, title: string, replaces: {of: string, what: string}, value: number, entry: object}[],
 *   heightNotDrawn: {entry: object, reason: "look-default" | "no-default"} | null}}
 *   drawn: the height first, then the corners; heightNotDrawn: a project-wide `controlHeights` decision the file does
 *   not draw, because it took a brand recipe's own default ("look-default") or names no default height that its
 *   values hold ("no-default").
 */
export function systemCssDraws(decisions = []) {
  const heightEntry = projectWide(decisions, HEIGHT.axis);
  const parsed = heightEntry ? parseDefaultHeight(heightEntry) : null;
  const height = parsed && !parsed.lookDefault ? { ...HEIGHT, value: parsed.height, entry: heightEntry } : null;
  const corners = CORNERS.map((corner) => ({ ...corner, entry: projectWide(decisions, corner.axis) }))
    .filter((corner) => corner.entry)
    .map((corner) => ({ ...corner, value: corner.entry.values[0] }));
  return {
    drawn: [...(height ? [height] : []), ...corners],
    heightNotDrawn: heightEntry && !height ? { entry: heightEntry, reason: parsed ? "look-default" : "no-default" } : null,
  };
}

// The first line of the file of an adapter other than product-ui.
const RECORDED_HEAD = "/* Generated by ss-resolve from .styleseed/decisions.json and rewritten on every resolve; do not edit. A recorded default height or corner is set on every recipe root of the document, because a project without a registry has one look. */";

/**
 * The text of the file.
 * @param {object[]} decisions the normalized ledger
 * @param {{recipe: string, css: Record<string, string>} | null} look the resolved brand recipe's id and its `css` in
 *   engine-defaults.json; a value LOOK_VALUE refuses throws. Null for an adapter other than product-ui: the recorded
 *   values alone, or the comment line when there is none
 */
export function renderSystemCss(decisions = [], look) {
  const { drawn } = systemCssDraws(decisions);
  const recorded = drawn.length ? [
    ":root:root, [data-styleseed-recipe][data-styleseed-recipe] {",
    ...drawn.map(({ variable, value, entry }) => `  ${variable}: ${value}px; /* ${entry.id} */`),
    "}",
  ] : [];
  if (look === null) return [RECORDED_HEAD, ...recorded, ""].join("\n");
  const error = lookCssError(look?.css);
  if (error) throw new Error(`the look ${look?.recipe}: ${error}`);
  return [
    "/* Generated by ss-resolve from the project's look and .styleseed/decisions.json, and rewritten on every resolve; do not edit.",
    `   First block: the sizes of the look ${look.recipe}. They are StyleSeed's defaults, not measured. They yield to a value the project sets outside a cascade layer (recipes.css, or a rule of its own) and win over one set inside a layer.`,
    "   Second block: the default height and corners the ledger records, set on every recipe root of the document, because a project without a registry has one look. It is absent when none is recorded. */",
    ":where(:root) {",
    `  ${SYSTEM_FILE_MARKER}: 1;`,
    ...LOOK_SIZES.map(({ variable }) => `  ${variable}: ${look.css[variable]};`),
    "}",
    ...recorded,
    "",
  ].join("\n");
}

// "a", "a and b", "a, b, and c".
const series = (items) => (items.length < 3 ? items.join(" and ") : `${items.slice(0, -1).join(", ")}, and ${items.at(-1)}`);

// The paragraph the bundle of a lock project whose adapter is not product-ui prints after the entries of "## Project decisions". Not a `- **` line:
// the reference brief reads every such line of that section as a decision (ss-reference/scripts/compile-brief.mjs).
// It names `.styleseed/system.css` once and calls it "the file" after that.
export function systemCssParagraph(decisions = []) {
  const { drawn, heightNotDrawn } = systemCssDraws(decisions);
  const importLine = "Import the file once in the global stylesheet, outside every `@layer`.";
  const notDrawn = !heightNotDrawn ? []
    : heightNotDrawn.reason === "look-default"
      ? [`${heightNotDrawn.entry.id} took a brand recipe's own default height, so the file sets none and the controls follow the brand recipe.`]
      : [`${heightNotDrawn.entry.id} names no default height that its values hold, so the file sets none.`];
  if (!drawn.length) return [`\`${SYSTEM_CSS_PATH}\` draws nothing yet.`, ...notDrawn, importLine].join(" ");
  const named = series(drawn.map(({ title, entry }) => `${title} (${entry.id})`));
  // Whose values they replace: the brand recipe's, then the skin's, each named once ("the brand recipe's control
  // height and control corner and the skin's field corner").
  const owners = [...new Set(drawn.map(({ replaces }) => replaces.of))];
  const replaced = owners.map((of) => `${of} ${drawn.filter(({ replaces }) => replaces.of === of).map(({ replaces }) => replaces.what).join(" and ")}`).join(" and ");
  // A field corner alone leaves the recipe's geometry whole; anything the brand recipe also sets leaves "the rest".
  const stands = drawn.length === 1 && drawn[0].axis === "fieldRadius" ? "the recipe's geometry stands" : "the rest of the recipe's geometry stands";
  return [`\`${SYSTEM_CSS_PATH}\` draws the recorded ${named}.`, `${drawn.length === 1 ? "It replaces" : "They replace"} ${replaced}; ${stands}.`, ...notDrawn, importLine].join(" ");
}

// The order of the table: the look's nine, the field corner after the control corner, as in SYSTEM.md.
const TABLE = Object.freeze([...LOOK_SIZES.slice(0, 2), Object.freeze({ key: "fieldRadius", variable: "--ss-field-radius" }), ...LOOK_SIZES.slice(2)]);

/**
 * Every size the file draws and where it comes from, as the lines of a Markdown table, with a line under it for a
 * recorded height the file does not draw. The bundle's section and the document of the look's drawing
 * (system-proposal.mjs renderLookMarkdown) print it.
 * @param {object[]} decisions the normalized ledger
 * @param {{recipe: string|null, css: Record<string, string>}} look as in renderSystemCss
 * @returns {string[]}
 */
export function systemSizesTable(decisions = [], look) {
  const { drawn, heightNotDrawn } = systemCssDraws(decisions);
  const recorded = new Map(drawn.map((entry) => [entry.key, entry]));
  const row = ({ key, variable }) => {
    const entry = recorded.get(key);
    const [value, from] = entry ? [`${entry.value}px`, `recorded as ${entry.entry.id}`]
      : key === "fieldRadius" ? ["not set", "no look sets it; a field you write reads `var(--ss-field-radius, var(--ss-inset-radius))`"]
        : [look.css[variable], `${look.recipe ? `the look ${look.recipe}, ` : ""}StyleSeed's default, not measured`];
    return `| ${ROW_NAMES[key]} | \`${variable}\` | ${value} | ${from} |`;
  };
  const notDrawn = !heightNotDrawn ? []
    : heightNotDrawn.reason === "look-default"
      ? ["", `${heightNotDrawn.entry.id} took a brand recipe's own default height, so the height is the look's.`]
      : ["", `${heightNotDrawn.entry.id} names no default height that its values hold, so the height is the look's.`];
  return ["| What it is | Variable | Value | Where it comes from |", "|---|---|---|---|", ...TABLE.map(row), ...notDrawn];
}

/**
 * The bundle section of a lock project: every size the file draws, where it comes from, and how a screen uses it.
 * Printed for every ledger, also an empty one. It stands outside "## Project decisions", whose `- **` lines the
 * reference brief reads as decisions (ss-reference/scripts/compile-brief.mjs).
 * @param {object[]} decisions the normalized ledger
 * @param {{recipe: string, css: Record<string, string>}} look as in renderSystemCss
 */
export function systemCssSection(decisions = [], look) {
  return [
    "## Sizes this project draws",
    "",
    ...systemSizesTable(decisions, look),
    "",
    `Import \`${SYSTEM_CSS_PATH}\` once in the global stylesheet, outside every \`@layer\`. If you have only this bundle and not that file, declare the values of the table once on \`:root\` in the global stylesheet instead.`,
    "",
    "Every button, field, select, card, list row, and section you write or reuse reads its height, corner, padding, and gap from these variables, wherever the table has one. A smaller button is `calc(var(--ss-control-height) - 4px)`. Do not write the px in their place and do not declare these variables again: a size changes through another look or a recorded entry.",
    "",
    "The skill holds no component files. In a project that copied `engine/components`, those components read the variables already.",
    "",
    "Text sizes, table row heights, and other spacing are not set by the look. Choose them under the rules below, keep them on later screens, and tell the person they were your choice.",
    "",
    "In a product that is used by touch first, no control is under 44px: write the height as `max(44px, var(--ss-control-height))`. This is rule `CRAFT-control-heights`, not a decision.",
  ].join("\n");
}

// The resolver's final line names what the file draws: "draws the sizes of the look commerce-operator", and with
// recorded values "… with the default control height D-001, the control corner D-002, and the field corner D-003". Without
// a look (`recipe` null): "draws the default control height D-001", or "draws nothing yet".
export function systemCssDrawsLine(decisions, recipe) {
  const { drawn } = systemCssDraws(decisions);
  const named = series(drawn.map(({ title, entry }) => `the ${title} ${entry.id}`));
  if (recipe === null) return drawn.length ? `draws ${named}` : "draws nothing yet";
  return `draws the sizes of the look ${recipe}${drawn.length ? ` with ${named}` : ""}`;
}
