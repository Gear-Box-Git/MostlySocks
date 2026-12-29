// Takes the README's pictures from the real, finished game and fills in the README's Screenshots section.
// Run by hand before a release: npm run build && node scripts/shots.mjs
import { chromium } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { tsImport } from 'tsx/esm/api';
import { serve } from '../tests/e2e/server.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const seeds = await tsImport('../tests/e2e/seeds.ts', import.meta.url);
const site = await serve({ root: process.env.DIST ?? `${root}dist` });
const browser = await chromium.launch();
const out = `${root}docs/screenshots`;
await mkdir(out, { recursive: true });

// Full motion and pop-ups off: the pictures show the game as it first looks.
const look = { muted: true, music: 0, popups: false, quickReveals: false, motion: 'full' };
const quick = { ...look, quickReveals: true };
const { step, rich, player, luckyIdea, saved, hunt } = seeds;
const DESKTOP = { width: 1280, height: 800 }; const PHONE = { width: 390, height: 844 };
const at = (page, name) => page.getByRole('navigation', { name: 'Places' }).getByRole('button', { name, exact: true }).click();
const wait = (ms) => (page) => page.waitForTimeout(ms);

/** name, what it shows, size, save, what to do once in the game */
const SHOTS = [
  ['title', 'The title: Dennis, coughing up socks', DESKTOP, null, null],
  ['shelf', 'The shelf, with every price and the odds', DESKTOP, rich({}, look), wait(400)],
  ['table', 'One clue, and an offer from a raccoon', DESKTOP, step(rich({}, look), { type: 'take', box: 'gamer' }, { type: 'clue', clue: 'shake' }), wait(400)],
  ['cards', 'Ten cards', DESKTOP, step(rich({}, quick), { type: 'take', box: 'gamer' }, { type: 'open' }, { type: 'revealDone' }), wait(800)],
  ['machine', 'The Regret Machine', DESKTOP, rich({}, look), async (page) => { await at(page, 'Machine'); await page.waitForTimeout(500); }],
  ['album', 'The album', DESKTOP, rich({}, look), async (page) => { await at(page, 'Album'); await page.waitForTimeout(500); }],
  ['phone-shelf', 'The shelf on a phone', PHONE, rich({}, look), wait(400)],
  ['phone-mum', 'A good day', PHONE, step(hunt((n) => player({}, quick, n), (s) => seeds.rarityOf(step(s, { type: 'take', box: 'nice' }).runs.socks.box.items[0].item) === 'mum'), { type: 'take', box: 'nice' }, { type: 'open' }, { type: 'revealDone' }), wait(800)],
  ['phone-idea', 'An Idea of Dennis', PHONE, luckyIdea(look), wait(500)],
  ['phone-room', 'The room', PHONE, rich({}, look), async (page) => { await at(page, 'Room'); await page.waitForTimeout(500); }],
];

try {
  for (const [name, , viewport, state, then] of SHOTS) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: viewport === PHONE ? 2 : 1, locale: 'en-AU', serviceWorkers: 'block' });
    const page = await context.newPage();
    if (state) await page.addInitScript((v) => localStorage.setItem('mostlysocks.save', v), saved(state));
    await page.goto(site.url);
    await page.evaluate(() => document.fonts.ready);
    if (then) { await page.locator('.btn-lime').first().click(); await then(page); } else await page.waitForTimeout(1200);
    await page.screenshot({ path: `${out}/${name}.png` });
    await context.close();
    console.log(`docs/screenshots/${name}.png`);
  }
  const img = ([name, alt, size]) => `<img src="docs/screenshots/${name}.png" alt="${alt}" width="${size === PHONE ? 200 : 400}">`;
  const block = `<!-- screenshots:start (written by scripts/shots.mjs) -->\n<p>\n${SHOTS.map(img).join('\n')}\n</p>\n<!-- screenshots:end -->`;
  const readme = await readFile(`${root}README.md`, 'utf8');
  if (!/<!-- screenshots:start[\s\S]*screenshots:end -->/.test(readme)) throw new Error('README.md has lost its screenshots markers');
  await writeFile(`${root}README.md`, readme.replace(/<!-- screenshots:start[\s\S]*screenshots:end -->/, () => block));
} finally {
  await browser.close(); await site.close();
}
