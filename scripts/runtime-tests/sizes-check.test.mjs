// drift-report.mjs --sizes (WO-27 1.5), without a browser: what the analyzer decides from the probe's numbers, the
// file it reads from disk, the gate line, and the refusals. scripts/test-sizes-browser.mjs runs the probe itself.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { controlFollows, readSystemFile, renderSizesMarkdown, sizesGateFailure, sizesReport } from "../../engine/.claude/skills/styleseed/workflows/ss-verify/scripts/analyze-sizes.mjs";
import { gateFailure, loadSystemFile, parseArgs } from "../../engine/.claude/skills/styleseed/workflows/ss-verify/scripts/drift-report.mjs";
import { renderSystemCss } from "../../engine/.claude/skills/styleseed/workflows/ss-resolve/scripts/system-css.mjs";

const TEST = { height: 60, controlRadius: 3, fieldRadius: 3, surfaceRadius: 3 };
const button = (height, corner, over = {}) => ({ control: "button", variable: 32, height, corner, box: [0, 0, 80, height[0]], ...over });
const field = (height, corner, over = {}) => button(height, corner, { control: "field", ...over });
const LOOK = { recipe: "commerce-operator", css: { "--ss-control-height": "40px", "--ss-control-radius": "8px", "--ss-inset-radius": "8px", "--ss-icon-radius": "6px", "--ss-surface-radius": "12px", "--ss-surface-border-width": "1px", "--ss-surface-padding": "20px", "--ss-section-gap": "20px", "--ss-page-gutter": "24px" } };
const decision = (id, axis, values, source) => ({ id, kind: "decision", axis, values, statement: "x", approvedBy: "reviewer-a", date: "2026-12-14", ...(source ? { source } : {}) });
const HEIGHT = decision("D-001", "controlHeights", [32], "default-height:32; chosen: 32");
const CONTROL = decision("D-002", "controlRadius", [6]);
const FIELD = decision("D-003", "fieldRadius", [9]);

test("a control follows the height when it keeps its distance to the variable", () => {
  const height = (entry, over) => controlFollows({ ...button(entry, [6, 6]), ...over }, TEST).height;
  assert.equal(height([32, 60]), true, "the variable itself");
  assert.equal(height([28, 56]), true, "calc(var - 4px)");
  assert.equal(height([34, 62]), true, "a wrapper with a 1px border on top of it");
  assert.equal(height([36, 36]), false, "a fixed 36px");
  assert.equal(height([36, 60]), false, "a fixed 36px with min-height: var(…) stood 4px over the variable and stands 0px over it now");
  assert.equal(height([44, 60]), true, "max(44px, var) while the variable is under the touch floor");
  assert.equal(height([44, 56]), true, "max(44px, calc(var - 4px))");
  assert.equal(height([44, 44]), false, "a fixed 44px");
  assert.equal(height([48, 60]), false, "a fixed 48px with min-height: var(…)");
  assert.equal(height([44, 60], { variable: 40 }), true, "the floor over a 40px variable");
  assert.equal(height([44, 60], { variable: 44 }), true, "the variable is 44px");
  assert.equal(height([44, 60], { variable: 48 }), false, "the variable is over the floor, so 44px is not its height");
  assert.equal(height([40, 60], { variable: null }), true, "the file is not loaded and the control has a fallback: any move is the variable's");
  assert.equal(height([40, 40], { variable: null }), false);
  assert.equal(controlFollows(button([56, 72], [6, 6], { variable: 56 }), { ...TEST, height: 72 }).height, true, "the other test value");
});

test("a control follows the corner when the corner is the new value and was not before", () => {
  const corner = (entry) => controlFollows(button([32, 60], entry), TEST).corner;
  assert.equal(corner([6, 3]), true);
  assert.equal(corner([999, 3]), true, "a pill");
  assert.equal(corner([16, 16]), false, "a fixed 16px corner on a 32px button");
  assert.equal(corner([3, 3]), false, "a fixed corner that happens to be the test value");
  assert.equal(corner([null, null]), false, "a percentage");
  assert.equal(controlFollows(field([32, 60], [8, 11]), { ...TEST, fieldRadius: 11 }).corner, true, "a field is read against its own test value");
});

test("the file on disk: the marker and the recorded values, with either line ending; an older file has no marker", () => {
  const text = renderSystemCss([HEIGHT, CONTROL, FIELD], LOOK);
  const recorded = [{ id: "D-001", variable: "--ss-control-height", value: 32 }, { id: "D-002", variable: "--ss-control-radius", value: 6 }, { id: "D-003", variable: "--ss-field-radius", value: 9 }];
  const look = { "--ss-control-height": 40, "--ss-control-radius": 8 };
  assert.deepEqual(readSystemFile(text, [HEIGHT, CONTROL, FIELD]), { exists: true, marker: true, recorded, look, stale: [] });
  assert.deepEqual(readSystemFile(text.replaceAll("\n", "\r\n"), [HEIGHT, CONTROL, FIELD]), { exists: true, marker: true, recorded, look, stale: [] }, "a Windows checkout");
  assert.deepEqual(readSystemFile(renderSystemCss([], LOOK)), { exists: true, marker: true, recorded: [], look, stale: [] }, "the look's values are not recorded values");
  assert.deepEqual(readSystemFile("/* Generated by ss-resolve */\n"), { exists: true, marker: false, recorded: [], look: {}, stale: [] });
  assert.deepEqual(readSystemFile(null), { exists: false, marker: false, recorded: [], look: {}, stale: [] });
  assert.deepEqual(readSystemFile("/* Generated by ss-resolve */\n", [HEIGHT]).stale, [], "a file without the marker already says to resolve again");
});

const at = (width, controls, root = {}, over = {}) => ({ sizes: { viewport: { width, height: 900 }, elements: 10, truncated: false, root: { marker: true, height: 32, controlRadius: 6, fieldRadius: null, ...root }, test: TEST, cards: 2, controls, ...over } });
const FILE = readSystemFile(renderSystemCss([HEIGHT, CONTROL], LOOK), [HEIGHT, CONTROL]);
const follows = [button([32, 60], [6, 3]), button([28, 56], [6, 3]), field([32, 60], [8, 3])];
const fixed = [button([36, 36], [6, 6]), button([36, 36], [6, 6]), field([36, 36], [8, 8])];
const reportOf = (observations, file = FILE, label = "orders") => sizesReport([{ label, url: "https://example.test/orders", observations }], file);

test("the gate: fails for a file that is not loaded, a recorded value that differs, and a viewport where no control follows", () => {
  const good = reportOf([at(1440, follows), at(390, follows)]);
  assert.equal(sizesGateFailure(good), null);
  assert.equal(good.verdict, "The screen uses the sizes this project draws; every counted control follows them.");
  assert.equal(sizesGateFailure(null), null);

  const bad = reportOf([at(1440, fixed), at(390, follows)]);
  assert.equal(sizesGateFailure(bad), "sizes gate: FAIL — orders @1440: none of 2 buttons follows the height (--ss-control-height); orders @1440: none of 2 buttons follows the corner (--ss-control-radius); orders @1440: the one counted field does not follow the height (--ss-control-height)", "one viewport is enough; no field corner is recorded, so it is not asked");
  assert.equal(bad.verdict, "1 of 1 screen does not use the sizes this project draws: orders.");
  assert.equal(gateFailure({ screensWithDrift: [], sizes: bad }), sizesGateFailure(bad), "the drift gate prints it as a line of its own");

  const half = reportOf([at(1440, [...follows, ...fixed]), at(390, follows)]);
  assert.equal(sizesGateFailure(half), null, "a fixed-size control can be right");
  assert.equal(half.verdict, "The screen uses the sizes this project draws; 3 controls do not follow a size (listed, not gated).");
  assert.deepEqual(half.screens[0].viewports[0].notFollowing[0], { control: "button", height: 36, corner: 6, follows: { height: false, corner: false }, box: [0, 0, 80, 36] });

  const withField = readSystemFile(renderSystemCss([HEIGHT, CONTROL, FIELD], LOOK), [HEIGHT, CONTROL, FIELD]);
  const corner = reportOf([at(1440, [button([32, 60], [6, 3]), field([32, 60], [8, 8])], { fieldRadius: 9 })], withField);
  assert.equal(sizesGateFailure(corner), "sizes gate: FAIL — orders @1440: the one counted field does not follow the corner (--ss-field-radius)", "asked once an entry records a field corner");

  const differs = reportOf([at(1440, follows, { height: 36 }), at(390, follows, { height: 36, controlRadius: null })]);
  assert.equal(sizesGateFailure(differs), "sizes gate: FAIL — orders @1440 and @390: --ss-control-height is 36px on <html> and 32px in D-001; something sets it again, or the file is imported inside a layer; orders @390: --ss-control-radius is not a px value on <html> and 6px in D-002; something sets it again, or the file is imported inside a layer");

  const bare = { marker: false, height: null, controlRadius: null };
  const importIt = "import it once in the global stylesheet, outside every @layer";
  assert.equal(sizesGateFailure(reportOf([at(1440, fixed, bare), at(390, fixed, bare)])), `sizes gate: FAIL — orders @1440 and @390: .styleseed/system.css is not loaded; ${importIt}`, "the one line that matters, not the controls too");
  assert.ok(sizesGateFailure(reportOf([at(1440, fixed, bare)], readSystemFile("/* old */\n"))).endsWith(`the file in the project is from before this check: resolve again (ss-resolve/scripts/resolve-context.mjs), and ${importIt}`));
  assert.ok(sizesGateFailure(reportOf([at(1440, fixed, bare)], readSystemFile(null))).endsWith(`the project has no such file: resolve (ss-resolve/scripts/resolve-context.mjs), and ${importIt}`));

  const empty = reportOf([at(1440, []), at(390, [])]);
  assert.equal(sizesGateFailure(empty), null, "a screen without a counted control");
  assert.equal(empty.verdict, "The project's sizes are loaded on 1 screen. No button or field was counted on orders.");
});

test("a file that is not what the ledger records fails once for the project, and says to resolve again (WO-27 part 4, 1)", () => {
  const gate = (ledger, css) => sizesGateFailure(reportOf([at(1440, follows), at(390, follows)], readSystemFile(renderSystemCss(css, LOOK), ledger)));
  const says = (...parts) => `sizes gate: FAIL — .styleseed/system.css is not what the ledger records: ${parts.join(", ")}; resolve again (ss-resolve/scripts/resolve-context.mjs)`;
  assert.equal(gate([HEIGHT, CONTROL], [HEIGHT, CONTROL]), null);
  assert.equal(gate([HEIGHT, CONTROL], [HEIGHT]), says("--ss-control-radius is 6px (D-002) in .styleseed/decisions.json, not set in the file"), "a ledger newer than the file");
  assert.equal(gate([HEIGHT], [HEIGHT, CONTROL]), says("--ss-control-radius is not set in .styleseed/decisions.json, 6px (D-002) in the file"), "an entry that was taken out");
  assert.equal(gate([{ ...HEIGHT, source: "default-height:36; chosen: 36", values: [32, 36] }, { ...CONTROL, id: "D-007" }], [HEIGHT, CONTROL]), says("--ss-control-height is 36px (D-001) in .styleseed/decisions.json, 32px (D-001) in the file", "--ss-control-radius is 6px (D-007) in .styleseed/decisions.json, 6px (D-002) in the file"));
  assert.equal(gate([{ ...HEIGHT, scope: { screens: ["orders"] } }, { ...HEIGHT, axis: "radii", values: [6], source: undefined }], []), null, "what the file never draws is not missing from it");
  const report = reportOf([at(1440, follows)], readSystemFile(renderSystemCss([], LOOK), [CONTROL]));
  assert.ok(report.verdict.startsWith(".styleseed/system.css is not what the ledger records: ") && report.verdict.includes(" resolve again (ss-resolve/scripts/resolve-context.mjs). The screen uses the sizes of that file; "), report.verdict);
  assert.ok(renderSizesMarkdown(report).includes("## What fails `--gate`\n\n- .styleseed/system.css is not what the ledger records: "));
});

test("a size of the look that <html> has at another value is named in the verdict and passes; a page over the element limit is named there too (WO-27 part 4, 4 and 9)", () => {
  const look = readSystemFile(renderSystemCss([], LOOK));
  const root = { height: 40, controlRadius: 8 };
  assert.equal(reportOf([at(1440, follows, root), at(390, follows, root)], look).verdict, "The screen uses the sizes this project draws; every counted control follows them.", "the look's own");
  const set = reportOf([at(1440, follows, { ...root, height: 52 }), at(390, follows, { ...root, height: 52, fieldRadius: 3 })], look);
  assert.equal(set.verdict, "The screen uses the sizes this project draws; every counted control follows them. Not gated: --ss-control-height is 52px on <html>, and the look has 40px (orders @1440, orders @390); --ss-field-radius is 3px on <html>, and the look sets none (orders @390). A rule of the project sets it, one of its own or its recipes.css, or the page was built before the last resolve.");
  assert.equal(sizesGateFailure(set), null);
  assert.ok(renderSizesMarkdown(set).includes(`**Verdict:** ${set.verdict}\n`));
  assert.ok(!reportOf([at(1440, follows)]).verdict.includes("Not gated"), "a recorded value on <html> is compared with the record, not with the look");
  assert.ok(!reportOf([at(1440, fixed, { marker: false, height: null, controlRadius: null })], look).verdict.includes("Not gated"), "a page that does not load the file");
  const cut = reportOf([at(1440, follows, root, { truncated: true }), at(390, follows, root)], look);
  assert.equal(cut.verdict, "The screen uses the sizes this project draws; every counted control follows them. Not all of orders @1440 was read: the page has more elements than the probe reads (--max-elements).");
});

test("SIZES.md: one row per screen and viewport, one line per control that does not follow, boxes and no page text", () => {
  const text = renderSizesMarkdown(reportOf([at(390, follows), at(1440, [...follows, button([36, 60], [16, 16], { box: [24, 120, 88, 36] })])]), { observedAt: "2026-12-14", browser: "playwright" });
  assert.ok(text.startsWith("# Sizes — 1 screen, 2026-12-14\n"));
  assert.ok(text.includes("The file records `--ss-control-height` 32px (D-001), `--ss-control-radius` 6px (D-002).\n"));
  assert.ok(text.includes("| orders | 1440 | loaded | the same | 2 of 3 · 2 of 3 | 1 of 1 · 1 of 1 | 2 |\n| orders | 390 | loaded | the same | 2 of 2 · 2 of 2 | 1 of 1 · 1 of 1 | 2 |\n"), text);
  assert.ok(text.includes("a link is counted as a button only when its class names it one (`btn`, `button`, or `cta`), and a button drawn under 24px or over 80px is not counted. Heights are read before `zoom` and `transform`."));
  assert.ok(text.includes("## What fails `--gate`\n\nNone.\n"));
  assert.ok(text.includes("### orders @1440\n\n- button [24, 120, 88, 36]: height 36px does not follow; corner 16px does not follow\n"));
  const many = renderSizesMarkdown(reportOf([at(1440, [...follows, ...Array.from({ length: 25 }, () => button([36, 36], [6, 6]))])]));
  assert.ok(many.includes("- and 5 more in sizes.json\n"));
});

test("--sizes is refused without --project-root, in a registry project, and outside a StyleSeed project", () => {
  const url = "https://example.test/orders";
  assert.throws(() => parseArgs([url, "--out", "o", "--sizes"]), /^Error: --sizes needs --project-root <dir>: it checks the screens against <dir>\/\.styleseed\/system\.css$/u);
  assert.equal(parseArgs([url, "--out", "o", "--sizes", "--project-root", "."]).sizes, true);
  assert.equal(parseArgs([url, "--out", "o"]).sizes, false);
  const root = mkdtempSync(join(tmpdir(), "ss-sizes-"));
  try {
    assert.throws(() => loadSystemFile(root), /--sizes: --project-root has neither STYLESEED\.md nor \.styleseed\/system\.css; pass the root of a project with a lock/u);
    writeFileSync(join(root, "STYLESEED.md"), "# StyleSeed — Design Lock\n");
    assert.deepEqual(loadSystemFile(root), { exists: false, marker: false, recorded: [], look: {}, stale: [] }, "a lock that was never resolved: the gate says to resolve");
    mkdirSync(join(root, ".styleseed"));
    writeFileSync(join(root, ".styleseed/system.css"), renderSystemCss([HEIGHT], LOOK));
    assert.deepEqual(loadSystemFile(root).stale.map(({ variable, ledger, file }) => [variable, ledger, file?.id]), [["--ss-control-height", null, "D-001"]], "a file that records what no ledger does");
    writeFileSync(join(root, ".styleseed/decisions.json"), JSON.stringify([HEIGHT]));
    assert.deepEqual([loadSystemFile(root).recorded.length, loadSystemFile(root).stale], [1, []]);
    for (const [adapter, refused] of [["product-ui", false], ["slide-deck", true]]) {
      writeFileSync(join(root, ".styleseed/manifest.json"), JSON.stringify({ selection: { adapter } }));
      if (refused) assert.throws(() => loadSystemFile(root), /^Error: --sizes: this project uses the adapter slide-deck, and only product-ui gets the sizes of a look$/u);
      else assert.equal(loadSystemFile(root).recorded.length, 1);
    }
    writeFileSync(join(root, ".styleseed/project.json"), "{}\n");
    assert.throws(() => loadSystemFile(root), /--sizes: this project has a registry, and only a project with a lock \(STYLESEED\.md\) gets \.styleseed\/system\.css, the file the sizes are read from/u);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
