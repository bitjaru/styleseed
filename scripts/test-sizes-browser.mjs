#!/usr/bin/env node
// Browser fixture for drift-report.mjs --sizes (WO-27 1.5): does a screen use the sizes .styleseed/system.css draws?
// A scratch project with a lock and no registry is resolved by resolve-context.mjs, and every page loads the file the
// resolver wrote. The hand-written pages import it from plain CSS; the shipped components run through Tailwind beside
// a copied recipes.css. Measured at 1440 and 390, opened from file: URLs; nothing is loaded from the network.
// Passes: a page whose controls read the variables, half the buttons at a fixed 36px (listed), controls that keep
// max(44px, …) on a narrow screen, controls that enter with an animation and change with a transition, controls under
// zoom and under transform: scale, a page that sets a size of the look again (named in the verdict), and the
// shipped components with the look attribute on <html>, on <body>, on a nested root, and absent, with a recorded pick
// and with an empty ledger.
// Fails: 36px written by hand, also when the button fades in long after the page has loaded, a fixed 36px beside
// min-height: var(…), a page without the import, a variable declared again on <html> or on <body>, an import inside a
// layer under recipes.css, and a ledger that gained an entry without a resolve.
// Read control by control: a fixed 16px corner on a 32px button and a fixed 40px wrapper around an input that reads
// the variable do not follow; a fixed 36px button does not start to follow because an animation scales it.
// drift.json, DRIFT.md, faults.json, and FAULTS.md are byte for byte the same with and without --sizes, two runs give
// the same sizes.json, and no fixture text leaves the page. A measurement regression fixture, not a design judgment.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { sizesGateFailure } from '../engine/.claude/skills/styleseed/workflows/ss-verify/scripts/analyze-sizes.mjs';
import { parseArgs, report } from '../engine/.claude/skills/styleseed/workflows/ss-verify/scripts/drift-report.mjs';
import { productPage } from './lib/control-rows.mjs';
import { disallowedStrings } from './lib/reference-allow-list.mjs';

const repoRoot = resolve(fileURLToPath(new URL('../', import.meta.url)));
const demoRoot = resolve(repoRoot, 'demo-pricing');
const browser = process.env.STYLESEED_BROWSER_MODULE || resolve(demoRoot, 'node_modules/playwright/index.mjs');
const fromDemo = createRequire(resolve(demoRoot, 'package.json'));
const workflows = resolve(repoRoot, 'engine/.claude/skills/styleseed/workflows');
const resolver = resolve(workflows, 'ss-resolve/scripts/resolve-context.mjs');
const cli = resolve(workflows, 'ss-verify/scripts/drift-report.mjs');

const LOCK = `# StyleSeed — Design Lock
- App domain: ecommerce
- Surface adapter: product-ui
- Page type: list
- Output grammar: operations-console
- Brand recipe: commerce-operator
`;
const decision = (id, axis, values, statement, source) => ({ id, kind: 'decision', axis, values, statement, approvedBy: 'reviewer-a', date: '2026-12-14', ...(source ? { source } : {}) });
const PICK = [
  decision('D-001', 'controlHeights', [20, 24, 28, 32, 36, 44], 'Default controls are 32px tall.', 'default-height:32; chosen: 32'),
  decision('D-002', 'controlRadius', [6], 'Buttons use a 6px corner.'),
  decision('D-003', 'fieldRadius', [9], 'Inputs, selects, and textareas use a 9px corner.'),
];

// --- the hand-written pages ------------------------------------------------------------------------------------

const BASE = `*{box-sizing:border-box}body{margin:0;background:#f4f5f3;color:#1b1d1c;font:14px/20px system-ui,sans-serif}
main{padding:24px var(--ss-page-gutter);display:grid;gap:var(--ss-section-gap);justify-items:start}h1{font-size:24px;line-height:32px;margin:0}
.card{background:#fff;border:var(--ss-surface-border-width) solid #777;border-radius:var(--ss-surface-radius);padding:var(--ss-surface-padding)}
button{font:inherit;border:0;background:#14532d;color:#fff;padding:0 14px;margin-right:8px}input{font:inherit;border:1px solid #777;background:#fff;padding:0 10px;width:200px}
.b{height:var(--ss-control-height);border-radius:var(--ss-control-radius)}.s{height:calc(var(--ss-control-height) - 4px)}
.i{height:var(--ss-control-height);border-radius:var(--ss-field-radius,var(--ss-inset-radius))}`;
const TEXT = { add: 'Register order', done: 'Mark washed', undo: 'Undo', call: 'Call customer', name: 'Harbour laundry' };
const page = (css, body, { imported = true } = {}) => ({ css: `${imported ? "@import '../.styleseed/system.css';\n" : ''}${BASE}\n${css}\n`, body: `<main><h1>${TEXT.name}</h1>${body}</main>` });
const good = `<section class="card"><button class="b">${TEXT.add}</button><button class="b">${TEXT.done}</button><button class="b s">${TEXT.undo}</button><input class="i" aria-label="Phone"></section>`;
const PAGES = {
  follows: page('', good),
  fixed: page('button{height:36px;border-radius:6px}input{height:36px;border-radius:9px}', `<section class="card"><button>${TEXT.add}</button><button>${TEXT.done}</button><input aria-label="Phone"></section>`),
  'min-height': page('button{height:36px;min-height:var(--ss-control-height);border-radius:var(--ss-control-radius)}', `<section class="card"><button>${TEXT.add}</button><button>${TEXT.done}</button></section>`),
  'not-imported': page('button{height:36px}', `<section><button>${TEXT.add}</button></section>`, { imported: false }),
  half: page('.f{height:36px;border-radius:6px}', `<section class="card"><button class="b">${TEXT.add}</button><button class="f">${TEXT.done}</button><button class="b">${TEXT.call}</button><button class="f">${TEXT.undo}</button><input class="i" aria-label="Phone"></section>`),
  touch: page('@media(max-width:640px){.b,.i{height:max(44px,var(--ss-control-height))}.s{height:max(44px,calc(var(--ss-control-height) - 4px))}.m{height:var(--ss-control-height);min-height:44px}}', `${good}<button class="b m">${TEXT.call}</button>`),
  shapes: page('.r{border-radius:16px}.w{display:flex;align-items:center;width:240px;height:40px;margin-top:12px;border:1px solid #777;border-radius:9px;padding:0 8px;background:#fff}.w input{border:0;width:200px}', `<section class="card"><button class="b">${TEXT.add}</button><button class="b r">${TEXT.done}</button><input class="i" aria-label="Phone"><div class="w"><input class="i" aria-label="Address"></div></section>`),
  motion: page(`.b{transition:all .6s}.up{animation:up .4s both}@keyframes up{from{opacity:0;transform:translateY(12px)}}.show{visibility:hidden;animation:show .3s forwards}@keyframes show{to{visibility:visible}}
.grow{height:36px;border-radius:6px;transform:scale(.5);animation:grow .3s forwards}@keyframes grow{to{transform:none}}.pulse{animation:pulse 1s infinite alternate}@keyframes pulse{to{transform:scale(1.2)}}`, `<section class="card up"><button class="b">${TEXT.add}</button><button class="b pulse">${TEXT.done}</button><button class="grow">${TEXT.undo}</button></section><div class="show"><button class="b">${TEXT.call}</button><input class="i" aria-label="Phone"></div>`),
  // Two probes run before this one, so the delay is far longer than a run: only a finished animation shows the button.
  'fades-in': page('.h{height:36px;border-radius:6px;opacity:0;animation:in .4s 3600s forwards}@keyframes in{to{opacity:1}}', `<section class="card"><button class="h">${TEXT.add}</button></section>`),
  zoomed: page('.z{zoom:1.1}.t{transform:scale(.8);transform-origin:0 0}', `<div class="z">${good}</div><div class="t">${good}</div>`),
  'set-on-html': page('html:root:root{--ss-control-height:36px}', good),
  'set-on-body': page('body{--ss-control-height:36px}', good),
};

const root = realpathSync(mkdtempSync(join(tmpdir(), 'styleseed-sizes-'))); // the real path: Tailwind reports its dependencies by it
try {
  for (const dir of ['.styleseed', 'src/styles', 'out']) mkdirSync(join(root, dir), { recursive: true });
  writeFileSync(join(root, 'STYLESEED.md'), LOCK);
  const resolveWith = ledger => {
    writeFileSync(join(root, '.styleseed/decisions.json'), `${JSON.stringify(ledger, null, 2)}\n`);
    const run = spawnSync(process.execPath, [resolver, '--project-root', root, '--from-lock', 'STYLESEED.md', '--agent', 'claude'], { encoding: 'utf8' });
    assert.equal(run.status, 0, `resolve-context.mjs on the scratch project\n${run.stdout}\n${run.stderr}`);
  };
  resolveWith(PICK);
  const html = (name, body, attributes = '') => `<!doctype html><html lang="en"${attributes}><head><meta charset="utf-8"><title>orders</title><link rel="stylesheet" href="${name}.css"></head><body>${body}</body></html>`;
  for (const [name, { css, body }] of Object.entries(PAGES)) {
    writeFileSync(join(root, `out/${name}.css`), css);
    writeFileSync(join(root, `out/${name}.html`), html(name, body));
  }
  const url = name => pathToFileURL(join(root, 'out', `${name}.html`)).href;
  const measure = async (names, out = 'sizes') => {
    const result = await report(parseArgs([...names.map(url), '--out', join(root, out), '--browser', browser, '--project-root', root, '--sizes']), () => {});
    const written = JSON.parse(readFileSync(join(root, out, 'sizes.json'), 'utf8'));
    const { screens, file, verdict } = result.sizes;
    assert.deepEqual(written.screens, screens, 'sizes.json holds what the run decided');
    return Object.fromEntries(names.map((name, i) => [name, { views: screens[i].viewports, failure: sizesGateFailure({ screens: [screens[i]], file }), verdict }]));
  };
  const line = view => `@${view.viewport} buttons ${view.buttons.height} of ${view.buttons.counted} height, ${view.buttons.corner} corner; fields ${view.fields.height} of ${view.fields.counted} height, ${view.fields.corner} corner; card corner ${view.cards}`;
  const print = (name, { views, failure }) => console.log(`  ${name.padEnd(24)}${views.map(line).join('  ')}  ${failure ? 'fails' : 'passes'}`);

  console.log('sizes: hand-written pages, 32px, 6px, and 9px recorded under commerce-operator');
  const got = await measure(Object.keys(PAGES));
  for (const [name, entry] of Object.entries(got)) print(name, entry);
  const counts = (name, i) => { const { buttons, fields, cards } = got[name].views[i]; return [buttons.counted, buttons.height, buttons.corner, fields.counted, fields.height, fields.corner, cards]; };
  const notFollowing = (name, i) => got[name].views[i].notFollowing.map(({ control, height, corner, follows }) => [control, height, follows.height, corner, follows.corner]);
  for (const i of [0, 1]) {
    assert.deepEqual(counts('follows', i), [3, 3, 3, 1, 1, 1, 1], 'follows: every control, and the one card');
    assert.deepEqual(notFollowing('follows', i), []);
    assert.deepEqual(counts('half', i), [4, 2, 2, 1, 1, 1, 1], 'half: two of four buttons');
    assert.deepEqual(notFollowing('half', i), [['button', 36, false, 6, false], ['button', 36, false, 6, false]], 'half: the two fixed buttons are listed');
    assert.deepEqual(counts('touch', i), [4, 4, 4, 1, 1, 1, 1], 'touch: a control at the 44px floor follows');
    assert.deepEqual(counts('motion', i), [4, 3, 3, 1, 1, 1, 1], 'motion: every control that reads the variables is counted and follows');
    assert.deepEqual(notFollowing('motion', i), [['button', 36, false, 6, false]], 'motion: the button that scales up reads its own 36px, before and after');
    assert.deepEqual(notFollowing('shapes', i), [['button', 32, true, 16, false], ['field', 40, false, 9, false]], 'shapes: a fixed 16px corner on a button that follows the height, and the fixed wrapper a person sees as the field');
  }
  assert.deepEqual(got.touch.views.map(view => view.viewport), [1440, 390]);
  for (const i of [0, 1]) {
    // Five of the six: the 28px button is drawn at 22.4px under the scale, and the shared block counts buttons drawn at
    // 24px to 80px.
    assert.deepEqual(counts('zoomed', i).slice(0, 6), [5, 5, 5, 2, 2, 2], 'zoomed: a button reads its layout height under zoom and under a scale');
    assert.deepEqual(counts('fades-in', i).slice(0, 3), [1, 0, 0], 'fades-in: a button that is not there yet is counted');
  }
  assert.equal(got['fades-in'].failure, 'sizes gate: FAIL — fades-in @1440 and @390: the one counted button does not follow the height (--ss-control-height); fades-in @1440 and @390: the one counted button does not follow the corner (--ss-control-radius)');
  for (const name of ['follows', 'half', 'touch', 'motion', 'shapes', 'zoomed']) assert.equal(got[name].failure, null, `${name}: the gate passes`);
  assert.equal(got.fixed.failure, 'sizes gate: FAIL — fixed @1440 and @390: none of 2 buttons follows the height (--ss-control-height); fixed @1440 and @390: none of 2 buttons follows the corner (--ss-control-radius); fixed @1440 and @390: the one counted field does not follow the height (--ss-control-height); fixed @1440 and @390: the one counted field does not follow the corner (--ss-field-radius)');
  assert.equal(got['min-height'].failure, 'sizes gate: FAIL — min-height @1440 and @390: none of 2 buttons follows the height (--ss-control-height)', 'a fixed 36px does not follow because its minimum reads the variable');
  assert.equal(got['not-imported'].failure, 'sizes gate: FAIL — not-imported @1440 and @390: .styleseed/system.css is not loaded; import it once in the global stylesheet, outside every @layer');
  assert.match(got['set-on-html'].failure, /^sizes gate: FAIL — set-on-html @1440 and @390: --ss-control-height is 36px on <html> and 32px in D-001; /u);
  assert.equal(got['set-on-body'].failure, 'sizes gate: FAIL — set-on-body @1440 and @390: none of 3 buttons follows the height (--ss-control-height); set-on-body @1440 and @390: the one counted field does not follow the height (--ss-control-height)');

  // --- the shipped components beside a copied recipes.css ---------------------------------------------------------

  copyFileSync(resolve(repoRoot, 'skins/toss/theme.css'), join(root, 'src/styles/theme.css'));
  copyFileSync(resolve(repoRoot, 'engine/css/base.css'), join(root, 'src/styles/base.css'));
  copyFileSync(resolve(repoRoot, 'engine/css/recipes.css'), join(root, 'src/styles/recipes.css'));
  const attribute = ' data-styleseed-recipe="enterprise-workbench"';
  const SHIPPED = {
    'shipped-html': productPage({ htmlAttributes: attribute, stylesheet: 'shipped.css' }),
    'shipped-body': productPage({ htmlAttributes: '', stylesheet: 'shipped.css' }).replace('<body ', `<body${attribute} `),
    'shipped-nested': productPage({ htmlAttributes: '', stylesheet: 'shipped.css' }).replace('<main ', `<main${attribute} `),
    'shipped-absent': productPage({ htmlAttributes: '', stylesheet: 'shipped.css' }),
    'shipped-layer': productPage({ htmlAttributes: attribute, stylesheet: 'shipped-layer.css' }),
  };
  for (const [name, text] of Object.entries(SHIPPED)) { assert.equal(text.includes(attribute), name !== 'shipped-absent'); writeFileSync(join(root, `out/${name}.html`), text); }
  const tailwind = await import(pathToFileURL(fromDemo.resolve('@tailwindcss/node')).href);
  const candidates = [...new Set([...SHIPPED['shipped-html'].matchAll(/class="([^"]*)"/gu)].flatMap(match => match[1].split(/\s+/u)).filter(Boolean))];
  const compile = async (name, layer) => {
    const imports = [`'${fromDemo.resolve('tailwindcss/index.css').replace(/\\/gu, '/')}'`, "'./theme.css'", "'./base.css'", "'./recipes.css'", `'../../.styleseed/system.css'${layer}`];
    writeFileSync(join(root, `out/${name}.css`), (await tailwind.compile(imports.map(text => `@import ${text};`).join('\n'), { base: join(root, 'src/styles'), onDependency: () => {} })).build(candidates));
  };
  const four = ['shipped-html', 'shipped-body', 'shipped-nested', 'shipped-absent'];
  for (const [state, ledger] of [['a recorded pick', PICK], ['an empty ledger', []]]) {
    resolveWith(ledger);
    await compile('shipped', '');
    const shipped = await measure(four);
    console.log(`sizes: the shipped components beside recipes.css, the look attribute in four places, ${state}`);
    for (const name of four) {
      print(name, shipped[name]);
      assert.equal(shipped[name].failure, null, `${name}, ${state}: the gate passes`);
      for (const view of shipped[name].views) {
        assert.ok(view.buttons.counted >= 5 && view.fields.counted >= 2, `${name}: the page's buttons and fields are counted (${line(view)})`);
        assert.deepEqual([view.buttons.height, view.fields.height, view.fields.corner], [view.buttons.counted, view.fields.counted, view.fields.counted], `${name}, ${state}: every shipped control follows the height and every field the field corner`);
        // The shipped toggle takes the skin's rounded-md and not the control corner, so its three sizes are listed.
        assert.deepEqual(view.notFollowing.map(entry => [entry.control, entry.corner, entry.follows.height, entry.follows.corner]), Array(3).fill(['button', 8, true, false]), `${name}, ${state}: only the corner of the three toggles does not follow`);
        assert.ok(view.cards >= 1, `${name}: the shipped card follows the card corner`);
      }
    }
  }
  resolveWith(PICK);
  await compile('shipped-layer', ' layer(project)');
  const layered = await measure(['shipped-layer']);
  print('shipped-layer', layered['shipped-layer']);
  assert.match(layered['shipped-layer'].failure, /--ss-control-height is 36px on <html> and 32px in D-001; something sets it again, or the file is imported inside a layer/u, 'a layered import under recipes.css loses the recorded height');

  // --- the command: exit codes, files, bytes, strings ---------------------------------------------------------------

  const run = (names, out, flags) => spawnSync(process.execPath, [cli, ...names.map(url), '--out', join(root, out), '--browser', browser, '--project-root', root, ...flags], { encoding: 'utf8' });
  const two = ['follows', 'fixed'];
  const plain = run(two, 'plain', ['--faults']);
  const sized = run(two, 'sized', ['--faults', '--sizes']);
  assert.deepEqual([plain.status, sized.status], [0, 0], `${plain.stderr}\n${sized.stderr}`);
  for (const file of ['drift.json', 'DRIFT.md', 'faults.json', 'FAULTS.md']) assert.ok(readFileSync(join(root, 'plain', file)).equals(readFileSync(join(root, 'sized', file))), `${file}: the same bytes with and without --sizes`);
  for (const file of ['sizes.json', 'SIZES.md']) assert.deepEqual([existsSync(join(root, 'plain', file)), existsSync(join(root, 'sized', file))], [false, true], `${file}: written with the flag only`);
  const again = run(two, 'again', ['--sizes']);
  assert.equal(again.status, 0, again.stderr);
  for (const file of ['sizes.json', 'SIZES.md']) assert.ok(readFileSync(join(root, 'again', file)).equals(readFileSync(join(root, 'sized', file))), `${file}: two runs give the same bytes`);
  const { screens } = JSON.parse(readFileSync(join(root, 'sized/sizes.json'), 'utf8'));
  // The person's ids and the variable names of our own file are left out of the walk; the rest is numbers and enums.
  assert.deepEqual(disallowedStrings(screens.map(({ viewports }) => viewports.map(view => ({ ...view, differs: view.differs.map(({ value, found }) => ({ value, found })), reset: view.reset.map(({ look, found }) => ({ look, found })) })))), [], 'sizes.json holds no string the page wrote');
  for (const file of ['sizes.json', 'SIZES.md']) for (const text of Object.values(TEXT)) assert.ok(!readFileSync(join(root, 'sized', file), 'utf8').includes(text), `${file}: no page text (${text})`);

  const pass = run(['follows', 'half'], 'gate-pass', ['--sizes', '--gate']);
  assert.ok(!pass.stderr.includes('sizes gate:'), pass.stderr);
  assert.ok(pass.stdout.includes('sizes: 2 screens use the sizes this project draws; 2 controls do not follow a size (listed, not gated).'), pass.stdout);
  const fail = run(['fixed'], 'gate-fail', ['--sizes', '--gate']);
  assert.equal(fail.status, 3, `${fail.stdout}\n${fail.stderr}`);
  assert.ok(fail.stderr.includes('sizes gate: FAIL — fixed @1440 and @390: none of 2 buttons follows the height'), fail.stderr);
  console.log(`sizes: --gate on the page with 36px by hand exits ${fail.status}: ${fail.stderr.trim().split('\n').at(-1)}`);

  // The look alone: a page that sets its height again passes, and the verdict says what was found. A page over the
  // element limit says so there.
  resolveWith([]);
  const again52 = run(['set-on-html'], 'set-again', ['--sizes', '--gate', '--max-elements', '3']);
  assert.ok(!again52.stderr.includes('sizes gate:'), again52.stderr);
  assert.ok(again52.stdout.includes('Not gated: --ss-control-height is 36px on <html>, and the look has 40px (set-on-html @1440, set-on-html @390).'), again52.stdout);
  assert.ok(again52.stdout.includes('Not all of set-on-html @1440 and @390 was read'), again52.stdout);
  // An entry was recorded and nobody resolved.
  writeFileSync(join(root, '.styleseed/decisions.json'), `${JSON.stringify(PICK.slice(1, 2))}\n`);
  const stale = run(['follows'], 'stale', ['--sizes', '--gate']);
  assert.equal(stale.status, 3, `${stale.stdout}\n${stale.stderr}`);
  assert.ok(stale.stderr.includes('sizes gate: FAIL — .styleseed/system.css is not what the ledger records: --ss-control-radius is 6px (D-002) in .styleseed/decisions.json, not set in the file; resolve again (ss-resolve/scripts/resolve-context.mjs)'), stale.stderr);

  // The file of an older skill, which has no marker, then no file at all.
  writeFileSync(join(root, '.styleseed/system.css'), '/* Generated by ss-resolve from .styleseed/decisions.json and rewritten on every resolve; do not edit. */\n');
  const old = run(['follows'], 'old', ['--sizes', '--gate']);
  assert.equal(old.status, 3);
  assert.ok(old.stderr.includes('.styleseed/system.css is not loaded; the file in the project is from before this check: resolve again'), old.stderr);
  rmSync(join(root, '.styleseed/system.css'));
  const none = run(['follows'], 'none', ['--sizes', '--gate']);
  assert.equal(none.status, 3);
  assert.ok(none.stderr.includes('the project has no such file: resolve'), none.stderr);
  writeFileSync(join(root, '.styleseed/project.json'), '{}\n');
  const registry = spawnSync(process.execPath, [cli, url('follows'), '--out', join(root, 'registry'), '--project-root', root, '--sizes'], { encoding: 'utf8' });
  assert.equal(registry.status, 1, 'a registry project is refused before a browser starts');
  assert.equal(existsSync(join(root, 'registry')), false);
  console.log('sizes browser fixture passed');
} finally { rmSync(root, { recursive: true, force: true }); }
