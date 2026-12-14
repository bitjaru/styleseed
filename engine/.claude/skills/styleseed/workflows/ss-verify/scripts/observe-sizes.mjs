// Sizes probe (drift-report.mjs --sizes): pass to page.evaluate in a browser the caller controls, as the LAST probe
// of a page load. It answers one question with numbers: when a size variable of the project changes, which controls
// and cards change with it? A control's height cannot say that: a hand-written 36px button stands inside a recorded
// family that holds 36.
//
// Unlike the other probes it changes the page while it runs: it ends the running animations, switches transitions
// off, and sets one variable at a time inline on <html> and on every [data-styleseed-recipe] element, reads the same
// boxes again, and puts the old value back. Nothing is navigated, requested, clicked, focused, or typed, and it
// returns numbers, enums, and boxes `[x, y, w, h]` in document pixels only: no text, selectors, class names, ids, or
// values of the page's own variables unless they are a plain px number. Open shadow roots and iframes are not read.
//
// What each step is for:
// - Animations are finished, not removed: a button that enters from scale(.5) reads its own size at the end, and one
//   that enters from opacity 0 stays shown. An endless animation cannot be finished, so it is cancelled. Finishing
//   can start another one, so this repeats until none runs.
// - Controls are the counted ones of the visible-control-box block of observe-design.mjs. The block is cut out of
//   that function's text, not copied. It caches rectangles, so it is used once, to find the boxes; every size is read
//   from the box element itself.
// - A height is the layout height (offsetHeight): the rectangle of a button under `zoom` or `transform: scale` is not
//   the height its CSS gives it, and moves by another amount than the variable.
// - A corner is the box's raw computed border-top-left-radius. The block's own radius returns 999 when a corner is
//   half the height, so a fixed 16px corner on a 32px button would change when only the height does.
// - The test values are far from what is drawn, or a change could not be seen: a height of 60px, above the 44px touch
//   floor, so a control that keeps `max(44px, …)` still moves; a corner of 3px.
//
// Known limits: an outline that a ::before or a covering child draws has its corner read from the box itself; a
// control that another one stretches moves with it and reads as following; controls in a column of a fixed height (a
// flex column of 100vh) shrink to fit it when the test height no longer does, and read as not following; the block counts
// a button by the rectangle it is drawn at (24px to 80px), so a 28px button under `scale(.8)` is not counted.
import { observeDesign } from '../../ss-reference/scripts/observe-design.mjs';
import { SYSTEM_FILE_MARKER } from '../../ss-resolve/scripts/system-css.mjs';

// `norm`, `transparent`, and the visible-control-box block, as they stand in observe-design.mjs.
const design = String(observeDesign);
const from = design.indexOf('const ctx = (() =>');
const to = design.search(/\/\/ --- end visible control box/u);
if (from < 0 || to < from) throw new Error('observe-sizes.mjs: the visible-control-box block was not found in ss-reference/scripts/observe-design.mjs; reinstall the skill');
export const CONTROL_BOX_SOURCE = design.slice(from, to);

// `controlBox` comes from the text put in place of the first comment.
/* global controlBox */
async function sizesProbe({ maxElements = 5000, marker = 'MARKER' } = {}) {
  /* CONTROL_BOX */
  const HEIGHT = '--ss-control-height', CONTROL = '--ss-control-radius', FIELD = '--ss-field-radius', INSET = '--ss-inset-radius', SURFACE = '--ss-surface-radius';
  const root = document.documentElement;
  const r1 = n => Math.round(n * 10) / 10;
  const pxOf = text => (/^-?\d+(?:\.\d+)?px$/.test(text) ? Math.round(parseFloat(text) * 100) / 100 : null);
  const variable = (el, name) => pxOf(getComputedStyle(el).getPropertyValue(name).trim());
  const heightOf = el => r1(el.offsetHeight ?? el.getBoundingClientRect().height);
  const cornerOf = el => pxOf(getComputedStyle(el).borderTopLeftRadius.split(' ')[0]);
  const frames = () => new Promise(done => { setTimeout(done, 1000); requestAnimationFrame(() => requestAnimationFrame(done)); });

  // A constructed sheet: an inline <style> can be refused by the page's content security policy.
  try { const sheet = new CSSStyleSheet(); sheet.replaceSync('*, *::before, *::after { transition: none !important; }'); document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]; } catch { /* settle() ends a transition that still runs */ }
  const settle = async () => {
    for (let round = 0; round < 6; round++) {
      const running = document.getAnimations().filter(animation => animation.playState !== 'finished');
      if (round && !running.length) return;
      for (const animation of running) {
        try { if (animation.effect && animation.effect.getComputedTiming().endTime === Infinity) animation.cancel(); else animation.finish(); } catch { animation.cancel(); }
      }
      await frames();
    }
  };
  await settle();

  const skip = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'HEAD', 'META', 'LINK', 'TITLE', 'SVG', 'PATH', 'BR', 'WBR']);
  const shown = [], controls = [], boxes = new Set();
  let truncated = false;
  for (const el of document.querySelectorAll('body *')) {
    if (shown.length >= maxElements) { truncated = true; break; }
    if (skip.has(el.tagName)) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
    shown.push(el);
    const control = controlBox.read(el);
    if (!control || !control.counts || boxes.has(control.box)) continue;
    boxes.add(control.box);
    const b = control.box.getBoundingClientRect();
    controls.push({ el: control.box, control: control.control, variable: variable(control.box, HEIGHT), height: [heightOf(control.box)], corner: [cornerOf(control.box)], box: [b.left + window.scrollX, b.top + window.scrollY, b.width, b.height].map(Math.round) });
  }
  const surfaces = shown.filter(el => !boxes.has(el)).map(el => ({ el, before: cornerOf(el) }));

  const roots = [root, ...document.querySelectorAll('[data-styleseed-recipe]')].filter((el, i, all) => all.indexOf(el) === i);
  const drawn = names => roots.map(el => { for (const name of names) { const value = variable(el, name); if (value !== null) return value; } return null; }).filter(value => value !== null);
  // The first test value farther than `within` from everything drawn.
  const pick = (values, taken, within) => values.find(value => taken.every(other => Math.abs(other - value) > within)) ?? values[values.length - 1];
  const corners = control => controls.filter(entry => entry.control === control && entry.corner[0] !== null).map(entry => entry.corner[0]);
  const CORNERS = [3, 11, 19, 27, 35, 43, 51];
  const test = {
    height: pick([60, 72, 84], drawn([HEIGHT]), 4),
    controlRadius: pick(CORNERS, [...drawn([CONTROL]), ...corners('button')], 2),
    fieldRadius: pick(CORNERS, [...drawn([FIELD, INSET]), ...corners('field')], 2),
    surfaceRadius: pick(CORNERS, drawn([SURFACE]), 2),
  };
  const step = async (name, value, read) => {
    const old = roots.map(el => [el, el.style.getPropertyValue(name), el.style.getPropertyPriority(name)]);
    for (const el of roots) el.style.setProperty(name, `${value}px`, 'important');
    await settle();
    read();
    for (const [el, text, priority] of old) { if (text) el.style.setProperty(name, text, priority); else el.style.removeProperty(name); }
    await settle();
  };
  const at = { marker: getComputedStyle(root).getPropertyValue(marker).trim() !== '', height: variable(root, HEIGHT), controlRadius: variable(root, CONTROL), fieldRadius: variable(root, FIELD) };
  await step(HEIGHT, test.height, () => { for (const entry of controls) entry.height.push(heightOf(entry.el)); });
  await step(CONTROL, test.controlRadius, () => { for (const entry of controls) if (entry.control === 'button') entry.corner.push(cornerOf(entry.el)); });
  await step(FIELD, test.fieldRadius, () => { for (const entry of controls) if (entry.control === 'field') entry.corner.push(cornerOf(entry.el)); });
  let cards = 0;
  await step(SURFACE, test.surfaceRadius, () => { cards = surfaces.filter(({ el, before }) => before !== test.surfaceRadius && cornerOf(el) === test.surfaceRadius).length; });

  return {
    viewport: { width: window.innerWidth, height: window.innerHeight }, elements: shown.length, truncated, root: at, test, cards,
    controls: controls.map(({ control, variable: value, height, corner, box }) => ({ control, variable: value, height, corner, box })),
  };
}

export const observeSizes = new Function(`return ${String(sizesProbe).replace('/* CONTROL_BOX */', () => CONTROL_BOX_SOURCE).replace("'MARKER'", () => JSON.stringify(SYSTEM_FILE_MARKER))}`)();
