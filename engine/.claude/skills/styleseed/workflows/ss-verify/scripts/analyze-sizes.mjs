// Decide from the numbers of the sizes probe (observe-sizes.mjs) whether a screen uses the sizes the project draws.
// Pure: no I/O, no browser, no clock. A result is a measurement, not a design judgment, and nothing is scored.
//
// `drift-report.mjs --sizes --gate` fails for three things only: the project's `.styleseed/system.css` is not loaded,
// a recorded value is not the one on <html>, or at a measured viewport no counted button (or no counted field)
// follows a size it should. One control of a fixed size can be right, so anything in between is listed and passes.
import { SYSTEM_CSS_PATH, SYSTEM_FILE_MARKER } from '../../ss-resolve/scripts/system-css.mjs';

// The touch floor of CRAFT-control-heights: a control written `max(44px, var(--ss-control-height))`, or one with a
// 44px minimum, is 44px tall while the variable is smaller.
const TOUCH_FLOOR = 44;
const FIELD_RADIUS = '--ss-field-radius';
const AT_ROOT = Object.freeze({ '--ss-control-height': 'height', '--ss-control-radius': 'controlRadius', [FIELD_RADIUS]: 'fieldRadius' });

/**
 * The project's file on disk: whether it is there, whether it carries the marker the probe looks for (a file from
 * before the marker does not), and what it records.
 * @param {string | null} text
 * @returns {{exists: boolean, marker: boolean, recorded: {id: string, variable: string, value: number}[]}}
 */
export function readSystemFile(text) {
  if (typeof text !== 'string') return { exists: false, marker: false, recorded: [] };
  const recorded = [...text.matchAll(/^[ \t]*(--ss-[a-z-]+): (\d+)px; \/\* (D-\d+) \*\/\r?$/gmu)].filter(match => Object.hasOwn(AT_ROOT, match[1])).map(match => ({ id: match[3], variable: match[1], value: Number(match[2]) }));
  return { exists: true, marker: text.includes(`${SYSTEM_FILE_MARKER}:`), recorded };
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
      const none = [];
      if (buttons.counted && !buttons.height) none.push({ control: 'button', what: 'height', counted: buttons.counted });
      if (buttons.counted && !buttons.corner) none.push({ control: 'button', what: 'corner', counted: buttons.counted });
      if (fields.counted && !fields.height) none.push({ control: 'field', what: 'height', counted: fields.counted });
      if (fields.counted && fieldCorner && !fields.corner) none.push({ control: 'field', what: 'corner', counted: fields.counted });
      return {
        viewport: sizes.viewport.width, loaded, differs, buttons, fields, cards: sizes.cards, none,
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
const importLine = file => (file.marker ? 'import it once in the global stylesheet, outside every @layer'
  : file.exists ? `the file in the project is from before this check: resolve again (ss-resolve/scripts/resolve-context.mjs), and import it once in the global stylesheet, outside every @layer`
    : `the project has no such file: resolve (ss-resolve/scripts/resolve-context.mjs), and import it once in the global stylesheet, outside every @layer`);

// What fails on one viewport of one screen, in words; [] when it passes.
function failures(view, file) {
  if (!view.loaded) return [`${SYSTEM_CSS_PATH} is not loaded; ${importLine(file)}`];
  return [
    ...view.differs.map(entry => `${entry.variable} is ${px(entry.found)} on <html> and ${entry.value}px in ${entry.id}; something sets it again, or the file is imported inside a layer`),
    ...view.none.map(entry => `${entry.counted === 1 ? `the one counted ${entry.control} does not follow` : `none of ${entry.counted} ${entry.control}s follows`} the ${entry.what} (${VARIABLE[entry.control][entry.what]})`),
  ];
}
// One entry per distinct failure of a screen, with the viewports it fails at.
function screenFailures(screen, file) {
  const found = new Map();
  for (const view of screen.viewports) for (const text of failures(view, file)) found.set(text, [...(found.get(text) ?? []), view.viewport]);
  return [...found].map(([text, at]) => `${screen.label} ${at.map(width => `@${width}`).join(' and ')}: ${text}`);
}

export function sizesVerdict({ screens, file }) {
  const failed = screens.filter(screen => screenFailures(screen, file).length);
  const k = plural(screens.length, 'screen');
  if (failed.length) return `${failed.length} of ${k} ${failed.length === 1 ? 'does' : 'do'} not use the sizes this project draws: ${failed.map(screen => screen.label).join(', ')}.`;
  const empty = screens.filter(screen => screen.viewports.every(view => !view.buttons.counted && !view.fields.counted)).map(screen => screen.label);
  const listed = screens.reduce((sum, screen) => sum + Math.max(...screen.viewports.map(view => view.notFollowing.length), 0), 0);
  const nothing = empty.length ? ` No button or field was counted on ${empty.join(', ')}.` : '';
  if (empty.length === screens.length) return `The project's sizes are loaded on ${k}.${nothing}`;
  return `${screens.length - empty.length === 1 ? 'The screen uses' : `${screens.length - empty.length} screens use`} the sizes this project draws; ${listed ? `${plural(listed, 'control')} ${listed === 1 ? 'does' : 'do'} not follow a size (listed, not gated)` : 'every counted control follows them'}.${nothing}`;
}

// --gate: one line naming each failure, its screen, and its viewports, or null. State variants count like screens at rest.
export function sizesGateFailure(report) {
  if (!report) return null;
  const lines = report.screens.flatMap(screen => screenFailures(screen, report.file));
  return lines.length ? `sizes gate: FAIL — ${lines.join('; ')}` : null;
}

const cell = value => String(value).replace(/\|/gu, '\\|');
export function renderSizesMarkdown(report, meta = {}) {
  const { screens, file } = report;
  const lines = [];
  lines.push(`# Sizes — ${plural(screens.length, 'screen')}${meta.observedAt ? `, ${meta.observedAt}` : ''}`, '');
  lines.push(`Measured by \`drift-report.mjs --sizes\`${meta.browser ? ` with ${meta.browser}` : ''} at 1440×900 and 390×844, after every other probe of the same page loads. Each size variable of \`${SYSTEM_CSS_PATH}\` is changed alone, and a control follows it when it changes with it. This says whether a screen uses the sizes of the project, not whether they are right. Boxes are \`[x, y, w, h]\` in document pixels.`, '');
  lines.push(`**Verdict:** ${report.verdict}`, '');
  lines.push(`The file records ${file.recorded.length ? file.recorded.map(entry => `\`${entry.variable}\` ${entry.value}px (${entry.id})`).join(', ') : 'no value; it draws the sizes of the look'}.`, '');
  lines.push('| Screen | Viewport | File | Recorded values on `<html>` | Buttons: height · corner | Fields: height · corner | Boxes that follow the card corner |', '|---|---|---|---|---|---|---|');
  const counts = ({ counted, height, corner }) => (counted ? `${height} of ${counted} · ${corner} of ${counted}` : 'none counted');
  for (const screen of screens) for (const view of screen.viewports) {
    const recorded = !view.loaded ? 'not read' : !file.recorded.length ? 'none recorded' : view.differs.length ? view.differs.map(entry => `\`${entry.variable}\` ${px(entry.found)}, not ${entry.value}px (${entry.id})`).join(', ') : 'the same';
    lines.push(`| ${cell(screen.label)} | ${view.viewport} | ${view.loaded ? 'loaded' : 'not loaded'} | ${recorded} | ${counts(view.buttons)} | ${counts(view.fields)} | ${view.cards} |`);
  }
  lines.push('');
  const failing = screens.flatMap(screen => screenFailures(screen, file));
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
  const capped = screens.flatMap(screen => screen.viewports.filter(view => view.truncated).map(view => `${screen.label} @${view.viewport}`));
  if (capped.length) lines.push(`Lower bound on ${capped.join(', ')}: the page has more elements than the probe reads.`, '');
  return `${lines.join('\n').trimEnd()}\n`;
}
