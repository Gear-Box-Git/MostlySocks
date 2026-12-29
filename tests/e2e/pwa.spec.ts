/** Offline play and safe updates of the hosted build. */
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import type { Page } from '@playwright/test';
import { expect, test } from './game';
import { serve, type Site } from './server.mjs';

test.use({ serviceWorkers: 'allow' });
const DIST = resolve(process.env.DIST ?? 'dist');
let site: Site; let work: string;
test.beforeEach(async () => { work = mkdtempSync(join(tmpdir(), 'mostlysocks-')); site = await serve({ root: DIST }); });
test.afterEach(async () => { await site.close(); rmSync(work, { recursive: true, force: true }); });

const ready = (page: Page) => page.evaluate(async () => {
  const w = (await navigator.serviceWorker.ready).active!;
  if (w.state !== 'activated') await new Promise((r) => w.addEventListener('statechange', r, { once: true }));
});
const versions = (page: Page) => page.evaluate(async () => (await caches.keys()).map((k) => k.split('|').at(-1)));
/** A build whose page says `mark`, with the service worker's list brought up to date (unless it is to be broken). */
function nextVersion(mark: string, broken = false) {
  const dir = join(work, mark); cpSync(DIST, dir, { recursive: true });
  const index = join(dir, 'index.html'); const sw = join(dir, 'sw.js');
  const was = createHash('sha256').update(readFileSync(index)).digest('hex');
  writeFileSync(index, readFileSync(index, 'utf8').replace('<html ', `<html data-mark="${mark}" `));
  const is = createHash('sha256').update(readFileSync(index)).digest('hex');
  let text = readFileSync(sw, 'utf8').replace(/const VERSION = "[^"]+"/, `const VERSION = "${mark}"`);
  if (!broken) text = text.replace(was, is);
  writeFileSync(sw, text);
  return dir;
}
const mark = (page: Page) => page.evaluate(() => document.documentElement.dataset.mark ?? 'first');

test('the game opens with no network after one visit', async ({ page, context }) => {
  await page.goto(site.url); await ready(page);
  await site.close(); await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.btn-lime').first()).toBeVisible();
  await page.goto(`${site.url}index.html?from=home`);
  await expect(page.locator('.btn-lime').first()).toBeVisible();
  expect(await page.evaluate(() => document.fonts.load('20px "Titan One"').then((f) => f.length))).toBeGreaterThan(0);
});

test('a new version is fetched quietly and used on the next load', async ({ page }) => {
  await page.goto(site.url); await ready(page);
  const [old] = await versions(page);
  site.root = nextVersion('second');
  await page.reload(); // this load still has the old one, and finds the new one
  expect(await mark(page)).toBe('first');
  await expect.poll(() => versions(page)).toContain('second');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(async () => { await page.reload(); return mark(page); }).toBe('second');
  expect(await versions(page)).toEqual([old, 'second']); // the last one stays for pages still loading

  site.root = nextVersion('third');
  await expect.poll(async () => { await page.reload(); return mark(page); }).toBe('third');
  await expect.poll(() => versions(page)).toEqual(['second', 'third']);
});

test('after a rollback, the version that was live is the one that is kept', async ({ page }) => {
  await page.goto(site.url); await ready(page); const [first] = await versions(page);
  for (const [root, says] of [[nextVersion('second'), 'second'], [DIST, 'first'], [nextVersion('third'), 'third']] as const) {
    site.root = root; await expect.poll(async () => { await page.reload(); return mark(page); }).toBe(says);
  }
  await expect.poll(() => versions(page)).toEqual([first, 'third']);
});

test('a half-finished deploy changes nothing', async ({ page, problems }) => {
  await page.goto(site.url); await ready(page);
  site.root = nextVersion('broken', true);
  await page.reload();
  const failed = await page.evaluate(async () => {
    const r = (await navigator.serviceWorker.getRegistration())!;
    return r.update().then((x) => new Promise((done) => { const w = x.installing; if (!w) done('nothing'); else w.addEventListener('statechange', () => done(w.state)); }), () => 'refused');
  });
  expect(['redundant', 'refused', 'nothing']).toContain(failed);
  await page.reload();
  expect(await mark(page)).toBe('first');
  expect(await versions(page)).not.toContain('broken');
  problems.length = 0; // the browser logs the refused install
});

test('the manifest and icons are all there', async ({ page }) => {
  await page.goto(site.url);
  const m = await page.evaluate(async () => {
    const href = document.querySelector<HTMLLinkElement>('link[rel=manifest]')!.href;
    const json = await (await fetch(href)).json() as { start_url: string; icons: { src: string }[] };
    const icons = await Promise.all(json.icons.map(async (i) => (await fetch(new URL(i.src, href))).status));
    return { start: new URL(json.start_url, href).href, icons };
  });
  expect(m.start).toBe(site.url);
  expect(m.icons).toEqual(m.icons.map(() => 200));
});

test('building twice gives the same bytes', async () => {
  test.skip(!process.env.CI, 'CI only: it runs the whole build');
  const [a, b] = ['a', 'b'].map((d) => {
    const dist = join(work, d); const out = join(work, `${d}-release`);
    execFileSync('npx', ['vite', 'build', '--outDir', dist, '--emptyOutDir', '--logLevel', 'error']);
    execFileSync('node', ['scripts/build-offline.mjs', dist, out]);
    return readFileSync(join(out, 'SHA256SUMS'), 'utf8') + readFileSync(join(dist, 'sw.js'), 'utf8');
  });
  expect(a).toBe(b);
});
