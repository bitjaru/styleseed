#!/usr/bin/env node
// Browser fixture for WO-30: a light key colour is painted as it is, with dark text. A scratch project with a lock
// (key #FFD400, no registry) is resolved by resolve-context.mjs, and one small booking screen is written from the roles
// of .styleseed/palette.css alone: the main button is primary with primaryForeground, the link, the selected tab, the
// outline button, and the focus ring are brandInk. drift-report.mjs --structure --sizes --gate passes on it, and the main
// button's computed background is the key. Opened from a file: URL; nothing is loaded from the network.
// STYLESEED_LIGHT_KEY_SCREENSHOT=<file.png> keeps a screenshot of the screen at 390px.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadBrowser } from '../engine/.claude/skills/styleseed/workflows/ss-reference/scripts/measure-reference.mjs';

const repoRoot = resolve(fileURLToPath(new URL('../', import.meta.url)));
const browserModule = process.env.STYLESEED_BROWSER_MODULE || resolve(repoRoot, 'demo-pricing/node_modules/playwright/index.mjs');
const workflows = resolve(repoRoot, 'engine/.claude/skills/styleseed/workflows');
const resolver = resolve(workflows, 'ss-resolve/scripts/resolve-context.mjs');
const driftReport = resolve(workflows, 'ss-verify/scripts/drift-report.mjs');
const KEY = '#FFD400';

const LOCK = `# StyleSeed — Design Lock
- App domain: booking
- Surface adapter: product-ui
- Page type: form
- Output grammar: consumer-service
- Brand recipe: auto
- Palette recipe: auto
- Key color: ${KEY}
- Key color drawn: ${KEY}
- Palette character: balanced
- Palette mode: light
- Palette harmony: auto
- Surface temperature: neutral
- Aesthetic profile: none
`;

const CSS = `@import '../.styleseed/system.css';
@import '../.styleseed/palette.css';
*{box-sizing:border-box}
body{margin:0;background:var(--ss-background);color:var(--ss-foreground);font:15px/22px system-ui,sans-serif}
main{max-width:560px;margin:0 auto;padding:24px var(--ss-page-gutter);display:grid;gap:var(--ss-section-gap)}
h1{margin:0;font-size:24px;line-height:32px}
nav{display:flex;gap:16px;border-bottom:1px solid var(--ss-border)}
nav a{padding:8px 0;color:var(--ss-muted-foreground);text-decoration:none}
nav a[aria-current="page"]{color:var(--ss-brand-ink);border-bottom:2px solid var(--ss-brand-ink);font-weight:600}
.card{background:var(--ss-surface);border:var(--ss-surface-border-width) solid var(--ss-border);border-radius:var(--ss-surface-radius);padding:var(--ss-surface-padding);display:grid;gap:12px}
.card p{margin:0;color:var(--ss-muted-foreground)}
dl{margin:0;display:grid;gap:8px}dl div{display:flex;justify-content:space-between;gap:16px}dt{color:var(--ss-foreground)}dd{margin:0;font-weight:600}
.card a{color:var(--ss-brand-ink);font-weight:600}
label{display:grid;gap:6px;font-weight:600}
input{height:max(44px,var(--ss-control-height));border:1px solid var(--ss-muted-foreground);border-radius:var(--ss-field-radius,var(--ss-inset-radius));background:var(--ss-surface);color:var(--ss-foreground);padding:0 12px;font:inherit;font-weight:400}
.actions{display:flex;gap:8px;justify-content:flex-end}
button{height:max(44px,var(--ss-control-height));border-radius:var(--ss-control-radius);padding:0 18px;font:inherit;font-weight:600}
.primary{background:var(--ss-primary);color:var(--ss-primary-foreground);border:1px solid var(--ss-primary)}
.outline{background:var(--ss-surface);color:var(--ss-brand-ink);border:1px solid var(--ss-brand-ink)}
:focus-visible{outline:2px solid var(--ss-focus);outline-offset:2px}
`;
const HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Booking</title><link rel="stylesheet" href="booking.css"></head>
<body><main>
<h1>Book a repair</h1>
<nav aria-label="Steps"><a href="#when" aria-current="page">When</a><a href="#what">What</a><a href="#who">Who</a></nav>
<section class="card"><dl><div><dt>Bicycle</dt><dd>City bike, blue</dd></div><div><dt>Day</dt><dd>Thursday, 10:30</dd></div><div><dt>Place</dt><dd>The workshop</dd></div></dl><p>We call you when it is ready.</p><a href="#change">Change the day</a></section>
<section class="card">
<label>What is wrong<input type="text" placeholder="A few words"></label>
<div class="actions"><button type="button" class="outline">Back</button><button type="button" class="primary" id="book">Book</button></div>
</section>
</main></body></html>
`;

const root = realpathSync(mkdtempSync(join(tmpdir(), 'styleseed-light-key-')));
try {
  for (const dir of ['.styleseed', 'out']) mkdirSync(join(root, dir), { recursive: true });
  writeFileSync(join(root, 'STYLESEED.md'), LOCK);
  const resolved = spawnSync(process.execPath, [resolver, '--project-root', root, '--from-lock', 'STYLESEED.md', '--agent', 'claude'], { encoding: 'utf8' });
  assert.equal(resolved.status, 0, `resolve-context.mjs on the scratch project\n${resolved.stdout}\n${resolved.stderr}`);
  const { roles } = JSON.parse(readFileSync(join(root, '.styleseed/palette.json'), 'utf8'));
  assert.equal(roles.primary, KEY, 'the key is the primary');
  assert.ok(roles.brandInk, 'the palette has brandInk');
  assert.match(readFileSync(join(root, '.styleseed/palette.css'), 'utf8'), new RegExp(`--ss-brand-ink: ${roles.brandInk};`, 'u'));
  writeFileSync(join(root, 'out/booking.css'), CSS);
  writeFileSync(join(root, 'out/booking.html'), HTML);
  const url = pathToFileURL(join(root, 'out/booking.html')).href;

  const out = join(root, 'drift');
  const run = spawnSync(process.execPath, [driftReport, url, '--out', out, '--browser', browserModule, '--project-root', root, '--structure', '--sizes', '--gate'], { encoding: 'utf8' });
  console.log(run.stdout.trim());
  assert.equal(run.status, 0, `drift-report.mjs --structure --sizes --gate exits 0 (exit ${run.status})\n${run.stdout}\n${run.stderr}`);
  const drift = JSON.parse(readFileSync(join(out, 'drift.json'), 'utf8'));
  assert.equal(drift.baseline.values.accent.toUpperCase(), KEY, 'the drift baseline accent is the key');
  assert.equal(drift.screens[0].values.accent?.toUpperCase(), KEY, 'the accent read from the filled button is the key');

  const hex = (rgb) => `#${rgb.match(/\d+/gu).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
  const { chromium } = await loadBrowser(browserModule);
  const browser = await chromium.launch({ headless: true });
  try {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(url);
      const seen = await page.evaluate(() => {
        const style = (selector, property) => getComputedStyle(document.querySelector(selector))[property];
        return {
          button: style('#book', 'backgroundColor'), buttonText: style('#book', 'color'),
          link: style('.card a', 'color'), tab: style('nav a[aria-current="page"]', 'color'), tabLine: style('nav a[aria-current="page"]', 'borderBottomColor'),
          outline: style('.outline', 'borderTopColor'),
        };
      });
      assert.equal(hex(seen.button), KEY, `@${width}: the main button's computed background is the key`);
      assert.equal(hex(seen.buttonText), roles.primaryForeground, `@${width}: its text is the dark ink`);
      for (const part of ['link', 'tab', 'tabLine', 'outline']) assert.equal(hex(seen[part]), roles.brandInk, `@${width}: ${part} is brandInk`);
      await page.focus('#book');
      assert.equal(hex(await page.evaluate(() => getComputedStyle(document.activeElement).outlineColor)), roles.focus, `@${width}: the focus ring`);
      console.log(`light key @${width}: button ${hex(seen.button)} with ${hex(seen.buttonText)}; link, selected tab, outline ${roles.brandInk}; focus ${roles.focus}`);
      if (width === 390 && process.env.STYLESEED_LIGHT_KEY_SCREENSHOT) {
        await page.screenshot({ path: process.env.STYLESEED_LIGHT_KEY_SCREENSHOT, fullPage: true });
        console.log(`screenshot: ${process.env.STYLESEED_LIGHT_KEY_SCREENSHOT}`);
      }
      await page.close();
    }
  } finally { await browser.close(); }
  console.log('light key: the screen passes the drift gate, and the main button is the key colour');
} finally {
  rmSync(root, { recursive: true, force: true });
}
