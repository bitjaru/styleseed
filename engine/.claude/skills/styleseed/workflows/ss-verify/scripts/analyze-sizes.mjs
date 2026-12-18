// Decide from the numbers of the sizes probe (observe-sizes.mjs) whether a screen uses the sizes the project draws.
// Pure: no I/O, no browser, no clock. A result is a measurement, not a design judgment, and nothing is scored.
//
// `drift-report.mjs --sizes --gate` fails for four things only: the project's `.styleseed/system.css` is not loaded,
// it does not hold what the ledger records, a recorded value is not the one on <html>, or at a measured viewport no
// counted button (or no counted field) follows a size it should. One control of a fixed size can be right, so anything
// in between is listed and passes. So is a size of the look that another rule of the project sets on <html>.
import { SYSTEM_CSS_PATH, SYSTEM_FILE_MARKER, systemCssDraws } from '../../ss-resolve/scripts/system-css.mjs';

// The touch floor of CRAFT-control-heights: a control written `max(44px, var(--ss-control-height))`, or one with a
// 44px minimum, is 44px tall while the variable is smaller.
const TOUCH_FLOOR = 44;
const FIELD_RADIUS = '--ss-field-radius';
const AT_ROOT = Object.freeze({ '--ss-control-height': 'height', '--ss-control-radius': 'controlRadius', [FIELD_RADIUS]: 'fieldRadius' });

/**
 * The project's file on disk: whether it is there, whether it carries the marker the probe looks for (a file from
 * before the marker does not), what it records, the look's height and button corner, and where it differs from the
 * ledger: one entry per variable whose recorded value or id is not the ledger's (null: that side records none).
 * @param {string | null} text
 * @param {object[]} decisions the normalized ledger, `.styleseed/decisions.json`
 * @returns {{exists: boolean, marker: boolean, recorded: {id: string, variable: string, value: number}[],
 *   look: Record<string, number>, stale: {variable: string, ledger: object | null, file: object | null}[]}}
 */
export function readSystemFile(text, decisions = []) {
  if (typeof text !== 'string') return { exists: false, marker: false, recorded: [], look: {}, stale: [] };
  const recorded = [...text.matchAll(/^[ \t]*(--ss-[a-z-]+): (\d+)px; \/\* (D-\d+) \*\/\r?$/gmu)].filter(match => Object.hasOwn(AT_ROOT, match[1])).map(match => ({ id: match[3], variable: match[1], value: Number(match[2]) }));
  const marker = text.includes(`${SYSTEM_FILE_MARKER}:`);
  const look = Object.fromEntries([...text.matchAll(/^[ \t]*(--ss-[a-z-]+): (\d+(?:\.\d+)?)px;\r?$/gmu)].filter(match => Object.hasOwn(AT_ROOT, match[1])).map(match => [match[1], Number(match[2])]));
  const ledger = systemCssDraws(decisions).drawn.map(({ variable, value, entry }) => ({ id: entry.id, variable, value }));
  const stale = !marker ? [] : Object.keys(AT_ROOT).map(variable => ({ variable, ledger: ledger.find(entry => entry.variable === variable) ?? null, file: recorded.find(entry => entry.variable === variable) ?? null }))
    .filter(entry => entry.ledger?.value !== entry.file?.value || entry.ledger?.id !== entry.file?.id);
  return { exists: true, marker, recorded, look, stale };
}

/**
 * Whether one control follows its height variable and its corner variable.
 * The height: it moved, and it stands as far from the variable after the change as before it, within 1px. A fixed 36px
 * with `min-height: var(…)` moves too, but stood 4px from a 32px variable and 0px from a 60px one. While the variable
 * is under the touch floor, a control at 44px follows when it moves off it. Where the variable has no px value (the
 * file is not loaded and the control has a fallback), any move is the variable's.
 * The corner: it is the new value now, and was not before.
 * @param {{control: string, variable: number | null, height: number[], corner: (number | null)[]}} entry [before, after]
 * @param {{height: number, controlRadius: number, fieldRadius: number}} test the values the probe set
 * @returns {{height: boolean, corner: boolean}}
 */
export function controlFollows({ control, variable, height: [h0, h1], corner: [c0, c1] }, test) {
  // The height the control would have had at the old value, from its distance to the new one.
  const own = variable === null ? null : variable + (h1 - test.height);
  const height = Math.abs(h1 - h0) > 1 && (own === null || Math.abs(h0 - own) <= 1 || (own < TOUCH_FLOOR && Math.abs(h0 - TOUCH_FLOOR) <= 1));
  const value = control === 'field' ? test.fieldRadius : test.controlRadius;
  return { height, corner: c1 === value && c0 !== value };
}

const byWidth = (a, b) => (b.viewport ?? 0) - (a.viewport ?? 0);

/**
 * @param {{label: string, url: string, state?: string | null, observations: object[]}[]} screens each observation
 *   carries the probe's result as `.sizes`
 * @param {ReturnType<typeof readSystemFile>} file
 */
export function sizesReport(screens, file) {
  const fieldCorner = file.recorded.some(entry => entry.variable === FIELD_RADIUS);
  const out = screens.map(screen => ({
    label: screen.label, url: screen.url, state: screen.state ?? null,
    viewports: screen.observations.map(({ sizes }) => {
      const controls = sizes.controls.map(entry => ({ ...entry, follows: controlFollows(entry, sizes.test) }));
      const count = kind => { const list = controls.filter(entry => entry.control === kind); return { counted: list.length, height: list.filter(entry => entry.follows.height).length, corner: list.filter(entry => entry.follows.corner).length }; };
      const buttons = count('button'), fields = count('field');
      const loaded = sizes.root.marker;
      const differs = loaded ? file.recorded.filter(entry => sizes.root[AT_ROOT[entry.variable]] !== entry.value).map(entry => ({ ...entry, found: sizes.root[AT_ROOT[entry.variable]] })) : [];
      // A size the ledger does not record is the look's. Another value on <html> can be right (a copied recipes.css) and
      // the page cannot say where it comes from, so it is listed and passes.
      const reset = !loaded ? [] : Object.entries(AT_ROOT).filter(([variable, key]) => !file.recorded.some(entry => entry.variable === variable) && sizes.root[key] !== (file.look[variable] ?? null))
        .map(([variable, key]) => ({ variable, look: file.look[variable] ?? null, found: sizes.root[key] }));
      const none = [];
      if (buttons.counted && !buttons.height) none.push({ control: 'button', what: 'height', counted: buttons.counted });
      if (buttons.counted && !buttons.corner) none.push({ control: 'button', what: 'corner', counted: buttons.counted });
      if (fields.counted && !fields.height) none.push({ control: 'field', what: 'height', counted: fields.counted });
      if (fields.counted && fieldCorner && !fields.corner) none.push({ control: 'field', what: 'corner', counted: fields.counted });
      return {
        viewport: sizes.viewport.width, loaded, differs, reset, buttons, fields, cards: sizes.cards, none,
        notFollowing: controls.filter(entry => !entry.follows.height || !entry.follows.corner).map(({ control, height, corner, box, follows }) => ({ control, height: height[0], corner: corner[0], follows, box })),
        ...(sizes.truncated ? { truncated: true } : {}),
      };
    }).sort(byWidth),
  }));
  const report = { file, screens: out };
  report.verdict = sizesVerdict(report);
  return report;
}

const VARIABLE = { button: { height: '--ss-control-height', corner: '--ss-control-radius' }, field: { height: '--ss-control-height', corner: FIELD_RADIUS } };
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const px = value => (value === null ? 'not a px value' : `${value}px`);
const RESOLVE = 'resolve again (ss-resolve/scripts/resolve-context.mjs)';
const recordedAs = entry => (entry ? `${entry.value}px (${entry.id})` : 'not set');
// What fails for the project and not for one screen: the file was not written from the ledger as it is now.
const staleLine = file => (file.stale.length ? `${SYSTEM_CSS_PATH} is not what the ledger records: ${file.stale.map(({ variable, ledger, file: held }) => `${variable} is ${recordedAs(ledger)} in .styleseed/decisions.json, ${recordedAs(held)} in the file`).join(', ')}; ${RESOLVE}` : null);
const importLine = file => (file.marker ? 'import it once in the global stylesheet, outside every @layer'
  : file.exists ? `the file in the project is from before this check: ${RESOLVE}, and import it once in the global stylesheet, outside every @layer`
    : `the project has no such file: resolve (ss-resolve/scripts/resolve-context.mjs), and import it once in the global stylesheet, outside every @layer`);

// What fails on one viewport of one screen, in words; [] when it passes.
function failures(view, file) {
  if (!view.loaded) return [`${SYSTEM_CSS_PATH} is not loaded; ${importLine(file)}`];
  return [
    ...view.differs.map(entry => `${entry.variable} is ${px(entry.found)} on <html> and ${entry.value}px in ${entry.id}; something sets it again, or the file is imported inside a layer`),
    ...view.none.map(entry => `${entry.counted === 1 ? `the one counted ${entry.control} does not follow` : `none of ${entry.counted} ${entry.control}s follows`} the ${entry.what} (${VARIABLE[entry.control][entry.what]})`),
  ];
}
// One entry per distinct line of a screen, with the viewports it holds at.
const atViewports = (screens, textOf) => screens.flatMap(screen => {
  const found = new Map();
  for (const view of screen.viewports) for (const text of textOf(view)) found.set(text, [...(found.get(text) ?? []), view.viewport]);
  return [...found].map(([text, at]) => `${screen.label} ${at.map(width => `@${width}`).join(' and ')}${text}`);
});
const screenFailures = (screen, file) => atViewports([screen], view => failures(view, file).map(text => `: ${text}`));

// The sizes of the look that <html> has at another value, each with the screens and viewports it was found at.
const resets = screens => {
  const found = new Map();
  for (const screen of screens) for (const view of screen.viewports) for (const { variable, look, found: value } of view.reset) {
    const text = `${variable} is ${px(value)} on <html>, and the look ${look === null ? 'sets none' : `has ${look}px`}`;
    found.set(text, [...(found.get(text) ?? []), `${screen.label} @${view.viewport}`]);
  }
  return [...found].map(([text, at]) => `${text} (${at.join(', ')})`);
};
const capped = screens => atViewports(screens, view => (view.truncated ? [''] : []));

export function sizesVerdict(report) {
  const { screens, file } = report;
  const reset = resets(screens), cut = capped(screens);
  return [
    ...(file.stale.length ? [`${staleLine(file)}.`] : []),
    screensVerdict(report),
    ...(reset.length ? [`Not gated: ${reset.join('; ')}. A rule of the project sets it, one of its own or its recipes.css, or the page was built before the last resolve.`] : []),
    ...(cut.length ? [`Not all of ${cut.join(', ')} was read: the page has more elements than the probe reads (--max-elements).`] : []),
  ].join(' ');
}
function screensVerdict({ screens, file }) {
  const failed = screens.filter(screen => screenFailures(screen, file).length);
  const k = plural(screens.length, 'screen');
  const sizes = file.stale.length ? 'the sizes of that file' : 'the sizes this project draws';
  if (failed.length) return `${failed.length} of ${k} ${failed.length === 1 ? 'does' : 'do'} not use ${sizes}: ${failed.map(screen => screen.label).join(', ')}.`;
  const empty = screens.filter(screen => screen.viewports.every(view => !view.buttons.counted && !view.fields.counted)).map(screen => screen.label);
  const listed = screens.reduce((sum, screen) => sum + Math.max(...screen.viewports.map(view => view.notFollowing.length), 0), 0);
  const nothing = empty.length ? ` No button or field was counted on ${empty.join(', ')}.` : '';
  if (empty.length === screens.length) return `The project's sizes are loaded on ${k}.${nothing}`;
  return `${screens.length - empty.length === 1 ? 'The screen uses' : `${screens.length - empty.length} screens use`} ${sizes}; ${listed ? `${plural(listed, 'control')} ${listed === 1 ? 'does' : 'do'} not follow a size (listed, not gated)` : 'every counted control follows them'}.${nothing}`;
}

// --gate: one line naming each failure, its screen, and its viewports, or null. State variants count like screens at rest.
export function sizesGateFailure(report) {
  if (!report) return null;
  const lines = [staleLine(report.file), ...report.screens.flatMap(screen => screenFailures(screen, report.file))].filter(Boolean);
  return lines.length ? `sizes gate: FAIL — ${lines.join('; ')}` : null;
}

const cell = value => String(value).replace(/\|/gu, '\\|');
export function renderSizesMarkdown(report, meta = {}) {
  const { screens, file } = report;
  const lines = [];
  lines.push(`# Sizes — ${plural(screens.length, 'screen')}${meta.observedAt ? `, ${meta.observedAt}` : ''}`, '');
  lines.push(`Measured by \`drift-report.mjs --sizes\`${meta.browser ? ` with ${meta.browser}` : ''} at 1440×900 and 390×844, after every other probe of the same page loads. Each size variable of \`${SYSTEM_CSS_PATH}\` is changed alone, and a control follows it when it changes with it. Buttons and fields are counted; a link is counted as a button only when its class names it one (\`btn\`, \`button\`, or \`cta\`), and a button drawn under 24px or over 80px is not counted. Heights are read before \`zoom\` and \`transform\`. This says whether a screen uses the sizes of the project, not whether they are right. Boxes are \`[x, y, w, h]\` in document pixels.`, '');
  lines.push(`**Verdict:** ${report.verdict}`, '');
  lines.push(`The file records ${file.recorded.length ? file.recorded.map(entry => `\`${entry.variable}\` ${entry.value}px (${entry.id})`).join(', ') : 'no value; it draws the sizes of the look'}.`, '');
  lines.push('| Screen | Viewport | File | Recorded values on `<html>` | Buttons: height · corner | Fields: height · corner | Boxes that follow the card corner |', '|---|---|---|---|---|---|---|');
  const counts = ({ counted, height, corner }) => (counted ? `${height} of ${counted} · ${corner} of ${counted}` : 'none counted');
  for (const screen of screens) for (const view of screen.viewports) {
    const recorded = !view.loaded ? 'not read' : !file.recorded.length ? 'none recorded' : view.differs.length ? view.differs.map(entry => `\`${entry.variable}\` ${px(entry.found)}, not ${entry.value}px (${entry.id})`).join(', ') : 'the same';
    lines.push(`| ${cell(screen.label)} | ${view.viewport} | ${view.loaded ? 'loaded' : 'not loaded'} | ${recorded} | ${counts(view.buttons)} | ${counts(view.fields)} | ${view.cards} |`);
  }
  lines.push('');
  const failing = [staleLine(file), ...screens.flatMap(screen => screenFailures(screen, file))].filter(Boolean);
  lines.push('## What fails `--gate`', '', ...(failing.length ? failing.map(text => `- ${text}`) : ['None.']), '');
  lines.push('## Controls that do not follow a size', '');
  let any = false;
  for (const screen of screens) for (const view of screen.viewports) {
    if (!view.notFollowing.length) continue;
    any = true;
    lines.push(`### ${screen.label} @${view.viewport}`, '');
    for (const entry of view.notFollowing.slice(0, 20)) lines.push(`- ${entry.control} [${entry.box.join(', ')}]: height ${entry.height}px ${entry.follows.height ? 'follows' : 'does not follow'}; corner ${entry.corner === null ? 'not px' : `${entry.corner}px`} ${entry.follows.corner ? 'follows' : 'does not follow'}`);
    if (view.notFollowing.length > 20) lines.push(`- and ${view.notFollowing.length - 20} more in sizes.json`);
    lines.push('');
  }
  if (!any) lines.push('None.', '');
  return `${lines.join('\n').trimEnd()}\n`;
}
