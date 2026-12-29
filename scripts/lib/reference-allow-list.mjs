// Allow-list for what the reference probes write. Every string (values and object keys) in the
// observe-structure output, in the `structure` block of summary.json, and in
// measurements/facts.json must be built from numbers, CSS colour
// strings, CSS easing functions, punctuation, and the vocabulary below: field names, enums, and
// fact-id segments. Page text, selectors, class names, element ids, and asset URLs cannot pass,
// and any character outside ASCII letters, digits, and a few separators fails outright. The
// measured page's own URL is allowed only as the top-level `url` of the facts file. A generated
// contract (`.styleseed/rulesets/<slug>/evidence.json`) is walked with the same list; its
// vocabulary line holds the contract's field names and enums (reference-contract.test.mjs says
// which person-written and non-page fields that walk leaves out). The render-fault probe
// (ss-verify/scripts/observe-faults.mjs) and the per-screen findings, counts, distribution, icons,
// and capped of faults.json are walked with the same list too; the last vocabulary line holds their
// field names, enums, class ids, and rule ids (render-faults.test.mjs and
// test-render-faults-browser.mjs; the person-assigned `exception` id is left out of that walk).
// The stored files of the pattern-consensus study (research/consensus/runs/<date>/, every .json but
// manifest.json) are walked too, after stripIds removes the `screen`, `lineage`, and `url` values
// that are ids or URLs of that run's manifest; the line after the render-fault line holds their
// field names, enums, claim segments, and rule ids (consensus.test.mjs, test-consensus-browser.mjs).
// The line after it holds the field names, enums, and claim segments of the anatomy probe and its
// claims (WO-12).
// The evidence pack the skill ships (ss-resolve/references/evidence-pack.json) is walked too, after
// its generatedBy, run path, lineage ids and names, and claim labels and caveats are removed; the line
// after the render-fault and consensus lines holds its field names and enums, including the ledger axis
// names (evidence-pack.test.mjs). The system inventory (`drift-report.mjs --inventory`, inventory.json) is
// walked after its screen labels are removed; the line before the last holds its field names and counted nouns
// (system-inventory.test.mjs, test-drift-browser.mjs). The viewports of the sizes check (`drift-report.mjs --sizes`,
// sizes.json) are walked after the ledger ids and our own variable names are removed; the line after the
// inventory's holds its field names (test-sizes-browser.mjs).
export const VOCABULARY = new Set(`
version viewport width height elements truncated shell documentHeight bodyScrolls overflowX scrollContainers
regions kind by x y w h position items itemHeight contentWidth insetLeft
sections gapBefore surface cols heading level size weight filled columns
gaps gap section group stack inline inset headings main skips
controls buttons inputs labels leftEdges
tables rows headerH rowH padX rowBorder stickyHeader endAligned
lists itemH divider trailingAction tabs indicator stickies edge
media img video canvas chartLike areaShare iconSizes
css hover focusVisible disabled reducedMotion breakpoints unreadableSheets skipped shadowHosts iframes
topBar sideNav aside bottomBar landmark geometry static sticky fixed
heading-block toolbar form-group table list card-grid chart other
outline text gradient none full wide narrow
select textarea switch checkbox radio range number date search file color
above left right inside underline pill top bottom normal
factsVersion url observedAt viewports facts id axis value unit from both observed derived px ms
composition density typography navigation-action states-motion imagery-data responsive attention tells
region count sequence max ratio rhythm rowHeight headerHeight targets mode under44Share under24Share
h1 h2 h3 h4 h5 h6 lineHeight sizes navigation sets primary perSectionMax sectionsOverOne
firstViewport placement emphasis largestOverBody imagery icon tabular share rowHeightSpread
states motion transitions duration durations easing animations infinite controlHeights distinct radii typeSizes
spacing offScaleShare structure observations accent at and readable stylesheets document order body fontSize type
sectionCount sectionKinds sectionGaps sectionGap sectionFilled filledByRegion dominant n ratios scale byLevel rowHeights itemHeights tableRowHeight headingMax pageTypeHint form settings dashboard
ease ease-in ease-out ease-in-out linear step-start step-end cubic-bezier steps start end jump-start jump-end jump-none jump-both
parts bound lower largest scroll startHeight finalHeight cap atTop time
schemaVersion generator tool slug fallback adapter sources source robots allowed disallowed not-checked S1 transfer keep adapt observe avoid compare op eq min present within tolerance note tokens measured ink fonts spacingBase spacingScale open question user-job color surfaces rendered approval status draft approved reviewer date contractHash
faults textRuns amounts overlaps spills clips insets touches aligns emoji icons box against lines forced side authored delta context control lead tile panel chip sets groups unknown capped stroke fill class rule gates status fault exception measure inset distribution findings counts amount-wrap text-overlap text-spill text-clip tight-inset text-touch near-touch near-align emoji-icon icon-mix small-target targets near DL-23-amounts-never-wrap INV-06-text-stays-whole CRAFT-functional-icons CRAFT-icon-family
recordVersion screen access hosted self-hosted httpStatus overlayShare design fields pairs textSizes field button fieldRadius buttonRadius values spacingCoverage fontCount properties all opacity transform shadow layout candidates reason failed http-error redirected-host redirected-path timeout navigation-error unexpected-content overlay terms no-base consensusVersion claims claim pageType detail lineage lineages product-system kit tier fragment agree agreeProductSystems agreeKits productSystems kits bucket top supportsRule candidate split thin mixed true false card eligible raw withFragments shareHeight rowShareHeight shareRadius pointerUnder44 narrowAtLeast44 textSize inPanel bodySize overFourRows onePerSection oneLine noEmoji oneFamily rolesConstant buttonHeight reducedMotionRules transitionAll faultClasses chromium classes screensMeasured screensWithAny lineagesWithAny mostOnOneScreen run listed screens delay CRAFT-control-heights CRAFT-spacing-scale DL-21-density-by-task INV-05-no-unexplained-role-drift bodyFontSize probes lineagesMeasured fragments
anatomy fieldGaps panelGaps cells textLines panels texts trail under ring plain helper border tone border-shadow border-tone shadow-tone border-shadow-tone head square rounded valueKind single set console service radius label padRatio textWeight shape iconSize iconGap textMatchesField style borderWidth fieldGap separation panelNotSmaller bodyRowHeight cellPadX headerHeavier nav sideWidth topBarHeight lineRatio pageTitle sectionTitle grid4Share onGrid4 steps sizeCount stepCount valueCount heightCount buttonPad fieldPad labelGap panelInset panelGap cellPad
touch use complete flag buckets tableRowHeights listItemHeights headingSizes primariesPerSection transitionDurations
styleseed system-inventory axes counted total reported shared majority byKind controlBoxVersion boxes with a visible
loaded differs reset look found corner cards none what notFollowing follows
`.split(/\s+/u).filter(Boolean));

const COLOUR = /(?:rgba?|hsla?|lab|lch|oklab|oklch|color)\([\d\s.,%/-]*\)|#[0-9a-f]{3,8}\b/giu;
const SAFE = /^[A-Za-z0-9 .,:;|/()[\]<>_-]*$/u;
const TOKEN = /-?\d+(?:\.\d+)?|[A-Za-z][A-Za-z0-9-]*/gu;

// The tokens a string must justify: identifiers outside the vocabulary, or the whole string when
// it holds characters outside the safe set. Returns [] for an allowed string.
export function unknownTokens(text) {
  const rest = String(text).replace(COLOUR, " ");
  if (!SAFE.test(rest)) return [rest];
  return [...rest.matchAll(TOKEN)].map(m => m[0]).filter(t => !/^-?\d/u.test(t) && !VOCABULARY.has(t));
}

// Every string in `value` that the allow-list rejects, with its JSON path.
export function disallowedStrings(value, { url = null } = {}) {
  const bad = [];
  const check = (text, path) => { const unknown = unknownTokens(text); if (unknown.length) bad.push(`${path}: ${JSON.stringify(text)} (${unknown.map(t => JSON.stringify(t)).join(", ")})`); };
  const walk = (v, path) => {
    if (typeof v === "string") { if (!(path === "$.url" && url !== null && v === url)) check(v, path); }
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) { check(k, `${path} (key)`); walk(x, `${path}.${k}`); }
  };
  walk(value, "$");
  return bad;
}
