/** The parts around the boxes: Back, the strip, the places, held keys, and a save in trouble. */
import { boxesOpened } from '../../src/core';
import { button, enter, expect, goTo, KEY, now, phase, PHONE, settling, state, takeBox, test } from './game';
import { fresh, many, player, QUICK, rich, saved } from './seeds';

const main = 'main';
test('Back closes what is on top, then the side screen, and only then leaves', async ({ page, play }) => {
  await play(player()); await goTo(page, 'Settings');
  await page.getByRole('button', { name: /erase my save/i }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.evaluate(() => history.back()); await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator(main)).toHaveAttribute('aria-label', 'Settings');
  await page.waitForTimeout(150);
  await page.evaluate(() => history.back()); await expect(page.locator(main)).not.toHaveAttribute('aria-label', 'Settings');
  await expect(button(page, 'take')).toBeVisible();
});

test('every place has its slot from the start, and a shut one says what opens it', async ({ page, play }) => {
  await page.setViewportSize(PHONE); await play(player()); await goTo(page, 'Album');
  await expect(page.locator(main)).toHaveAttribute('aria-label', 'Album');
  await page.evaluate(([k, v]) => { addEventListener('pagehide', () => localStorage.setItem(k!, v!)); }, [KEY, saved(fresh())]);
  await page.reload(); await enter(page);
  const nav = page.getByRole('navigation', { name: 'Places' }); await expect(nav.getByRole('button')).toHaveCount(5);
  const room = nav.getByRole('button', { name: 'Room' }); await expect(room).toHaveAttribute('aria-disabled', 'true');
  await room.click({ force: true });
  await expect(page.locator('.strip')).toContainText(/after four boxes/i);
  await expect(page.locator(main)).not.toHaveAttribute('aria-label', 'Room');
});

for (const size of [PHONE, { width: 320, height: 568 }, { width: 1280, height: 800 }]) {
  test(`news stays inside the bar at ${size.width}`, async ({ page, play }) => {
    await page.setViewportSize(size); const s = player({ socksFound: 499, lint: 60_000 }); await play({ ...s, seen: [...s.seen, 'box-corporate'] });
    await takeBox(page, /corporate/i); await phase(page, 'table'); await page.waitForTimeout(700); await button(page, 'open').click(); await settling(page);
    await expect(page.locator('.strip button')).toHaveCount(0); // not a word until the loot is dealt with
    await page.keyboard.press('Enter');
    const strip = page.locator('.strip button'); await expect(strip).toContainText('5,000,000'); await page.waitForTimeout(500);
    const [a, bar] = await Promise.all([strip.boundingBox(), page.locator('.hud').boundingBox()]);
    expect(a!.y).toBeGreaterThanOrEqual(-1); expect(a!.y + a!.height).toBeLessThanOrEqual(bar!.height + 1);
    expect(await strip.evaluate((e) => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(1);
  });
}

test('holding Enter sells one, not the pile', async ({ page, play }) => {
  await play(player({ shelf: many(12, 'plain-left') })); await goTo(page, 'Album');
  await page.getByRole('button', { name: /^sell one/i }).focus(); await page.waitForTimeout(400);
  for (let i = 0; i < 15; i++) await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  expect((await now(page)).shelf).toHaveLength(11);
});

test('letter keys can be turned off', async ({ page, play }) => {
  await play(player({}, { ...QUICK, letterKeys: false })); await button(page, 'take').click(); await phase(page, 'table');
  await page.keyboard.press('1'); await page.waitForTimeout(400);
  expect((await now(page)).box!.clues).toEqual([]);
});

test('a full disk never claims there are two tabs', async ({ page, play }) => {
  await play(player());
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await button(page, 'take').click();
  await expect(page.getByRole('button', { name: 'Not saved' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Not saved' }).click();
  await expect(page.locator('.savenote')).toContainText(/isn.t being saved/i);
});

test('an old save that opens after all can be played again', async ({ page, play }) => {
  await page.addInitScript((v) => { if (!sessionStorage.getItem('b')) { sessionStorage.setItem('b', '1'); localStorage.setItem('mostlysocks.backup', v); } }, saved(rich()));
  await play(player(), { title: true });
  await page.getByRole('button', { name: /play old save/i }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^play it/i }).click();
  await expect.poll(async () => boxesOpened(await state(page))).toBe(boxesOpened(rich()));
});

test('the page at 400%: everything can be scrolled to', async ({ page, play }) => {
  await page.setViewportSize({ width: 320, height: 256 }); await play(player());
  const take = button(page, 'take'); await take.scrollIntoViewIfNeeded(); await expect(take).toBeInViewport();
  expect(await page.evaluate(() => { const a = document.querySelector('.app')!; return a.scrollHeight > a.clientHeight; })).toBe(true);
});

test('Back in the very moment a dialog appears closes the dialog, not the screen under it', async ({ page, play }) => {
  await play(player()); await goTo(page, 'Settings');
  await page.evaluate(() => {
    new MutationObserver((_, o) => { if (document.querySelector('[role=dialog]')) { o.disconnect(); dispatchEvent(new PopStateEvent('popstate')); } }).observe(document.body, { childList: true, subtree: true });
    [...document.querySelectorAll('button')].find((b) => /erase my save/i.test(b.textContent!))!.click();
  });
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator(main)).toHaveAttribute('aria-label', 'Settings');
});
