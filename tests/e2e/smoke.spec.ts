/** The least that must work in every browser. Firefox and WebKit run only this file. */
import { readFileSync } from 'node:fs';
import { ITEM } from '../../src/content';
import { button, enter, expect, goTo, now, phase, settling, state, takeBox, test } from './game';
import { many, player } from './seeds';

test('a new game starts, saves and comes back after a reload', async ({ page, play }) => {
  await play();
  await phase(page, 'table');
  const before = await state(page);
  await page.reload();
  await enter(page);
  expect((await now(page)).box).toEqual(before.runs.socks.box);
});

test('a box goes from the shelf to the lint', async ({ page, play }) => {
  await play(player());
  await takeBox(page, /soggy/i); await phase(page, 'table');
  await page.getByRole('button', { name: /^shake/i }).click();
  await expect.poll(async () => (await now(page)).box?.clues.length).toBe(1);
  await button(page, 'open').click(); await settling(page);
  await button(page, 'sell').click(); await phase(page, 'shelf');
  expect((await now(page)).lint).toBeGreaterThan(1000);
});

test('every place opens', async ({ page, play }) => {
  await play(player());
  for (const name of ['Album', 'Room', 'Machine', 'Season', 'Daily Dennis', 'Gifts', 'Stats', 'Odds', 'Credits', 'Settings']) {
    await goTo(page, name);
    await expect(page.getByRole('main', { name })).toBeVisible();
    await expect(page.getByRole('main').getByRole('heading').first()).toBeAttached();
  }
});

test('a picture to share is a real picture, made here', async ({ page, play }) => {
  await play(player({ shelf: many(1, 'wet-bread') })); await goTo(page, 'Gifts');
  await page.getByRole('button', { name: new RegExp(ITEM['wet-bread']!.name, 'i') }).click();
  await page.getByRole('button', { name: /make the code/i }).click();
  const got = page.waitForEvent('download'); await page.getByRole('button', { name: /^picture$/i }).click();
  const png = readFileSync(await (await got).path());
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  expect(png.length).toBeGreaterThan(30_000); // not a blank card
  if (process.env.SHOTS) await (await got).saveAs(`${process.env.SHOTS}/share.png`);
});
