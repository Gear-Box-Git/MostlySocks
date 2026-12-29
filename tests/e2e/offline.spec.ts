/** The one-file download, opened the way a person would: from a folder, with no network. */
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test as base, expect } from '@playwright/test';
import { enter, phase, state, watch } from './game';
import { fresh, saved } from './seeds';

const dir = resolve(process.env.RELEASE ?? 'release');
const file = pathToFileURL(resolve(dir, readdirSync(dir).find((f) => f.endsWith('.html')) ?? 'missing.html')).href;

base('the download plays from file:// with no network, and saves', async ({ page, context }) => {
  const problems = watch(context, file);
  await context.setOffline(true);
  await page.addInitScript(([k, v]) => { if (!localStorage.getItem(k!)) localStorage.setItem(k!, v!); }, ['mostlysocks.save', saved(fresh())]);
  await page.goto(file);
  await expect(page).toHaveTitle('Mostly Socks');
  await enter(page);
  await phase(page, 'table');
  expect(await page.evaluate(() => document.fonts.load('20px "Titan One"').then((f) => f.length))).toBeGreaterThan(0);
  expect(await page.evaluate(() => navigator.serviceWorker?.controller ?? null)).toBeNull();
  await page.reload();
  expect((await state(page)).version).toBe(1);
  expect(problems).toEqual([]);
});
