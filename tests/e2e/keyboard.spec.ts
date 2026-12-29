/** The game with a keyboard and nothing else. The mouse is never used here. */
import { enterByKey, expect, now, phase, seed, state, test } from './game';
import { fresh, hunt, player, QUICK, rich, saved, step } from './seeds';

const focused = (page: import('@playwright/test').Page) => page.evaluate(() => { const e = document.activeElement as HTMLElement; return e === document.body ? '' : (e.getAttribute('aria-label') ?? e.textContent ?? e.tagName).trim(); });

test('from the title through three boxes with Enter, a number and arrows', async ({ page }) => {
  await seed(page, saved(fresh())); await page.goto('./');
  await enterByKey(page);
  await phase(page, 'table');
  await page.keyboard.press('Enter'); await phase(page, 'loot');
  await expect.poll(() => focused(page)).not.toBe('');
  await expect.poll(async () => { if ((await now(page)).phase === 'loot') await page.keyboard.press('Enter'); return (await now(page)).phase; }, { intervals: [600] }).toBe('table');
  await page.keyboard.press('1');
  await expect.poll(async () => (await now(page)).box?.clues[0]?.kind).toBe('shake');
  await page.keyboard.press('Enter'); await phase(page, 'loot');
  expect((await now(page)).tray[0]!.item).toBe('wet-bread');
});

test('arrows browse the shelf and Enter takes what is shown', async ({ page }) => {
  await seed(page, saved(rich())); await page.goto('./');
  await enterByKey(page);
  const on = page.getByRole('group', { name: /boxes on the shelf/i }).getByRole('button', { pressed: true });
  await expect(on).toHaveAccessibleName(/soggy/i);
  await page.keyboard.press('ArrowRight'); await expect(on).toHaveAccessibleName(/nice/i);
  await page.keyboard.press('ArrowRight'); await expect(on).toHaveAccessibleName(/gamer/i);
  await page.keyboard.press('ArrowLeft'); await expect(on).toHaveAccessibleName(/nice/i);
  await page.keyboard.press('ArrowRight'); await expect(on).toHaveAccessibleName(/gamer/i);
  await page.waitForTimeout(300); // the button ignores the first moment on the shelf
  await page.keyboard.press('Enter');
  await phase(page, 'table');
  expect((await now(page)).box!.type).toBe('gamer');
});

test('plain letters do nothing at the table', async ({ page }) => {
  await seed(page, saved(step(rich(), { type: 'take', box: 'gamer' }, { type: 'clue', clue: 'shake' }))); await page.goto('./');
  await enterByKey(page); await expect(page.getByRole('button', { name: /^sell unopened/i })).toBeVisible();
  await page.waitForTimeout(800);
  for (const k of ['s', 'r', 'p']) await page.keyboard.press(k);
  await page.waitForTimeout(900);
  expect((await now(page)).phase).toBe('table'); expect((await state(page)).stats.pokes).toBe(0);
});

test('focus is never lost: every step puts it somewhere useful', async ({ page }) => {
  const s = hunt((n) => ({ ...rich(), rng: player({}, QUICK, n).rng }), (x) => !step(x, { type: 'take', box: 'gamer' }).runs.socks.box!.idea);
  await seed(page, saved(s)); await page.goto('./');
  await enterByKey(page);
  await expect.poll(() => focused(page), 'on the shelf').not.toBe('');
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(300); await page.keyboard.press('Enter');
  await phase(page, 'table'); await expect.poll(() => focused(page), 'at the table').not.toBe('');
  await page.keyboard.press('Enter'); await phase(page, 'loot');
  await expect.poll(() => focused(page), 'with the loot').not.toBe('');
  await page.waitForTimeout(600);
  if (await page.locator('.is-folded').count()) {
    for (let i = 0; i < 40 && !/^look through them$/i.test(await focused(page)); i++) await page.keyboard.press('Tab');
    await page.keyboard.press('Enter'); await page.waitForTimeout(600);
  }
  // Tab reaches the sorting buttons, and they work with Space.
  for (let i = 0; i < 40 && !/^mark all to sell$/i.test(await focused(page)); i++) await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  for (let i = 0; i < 40 && !(await page.locator('.rv-do').evaluate((b) => b === document.activeElement)); i++) await page.keyboard.press('Tab');
  const lint = (await now(page)).lint;
  await page.keyboard.press('Enter'); await phase(page, 'shelf');
  expect((await now(page)).lint).toBeGreaterThan(lint);
  await expect.poll(() => focused(page), 'back at the shelf').not.toBe('');
});

test('holding Enter does not run through boxes', async ({ page }) => {
  await seed(page, saved(player())); await page.goto('./');
  await enterByKey(page);
  await page.waitForTimeout(300);
  await page.keyboard.down('Enter');
  for (let i = 0; i < 40; i++) { await page.keyboard.down('Enter'); await page.waitForTimeout(30); }
  await page.keyboard.up('Enter');
  const s = await state(page);
  expect(s.stats.opened.soggy).toBe(30);
});

test('the pop-up opens with focus inside, Escape says no, and No never runs from keys', async ({ page }) => {
  await seed(page, saved({ ...rich({}, { ...QUICK, popups: true, motion: 'full' }), popupAt: 0 })); await page.goto('./');
  await enterByKey(page);
  const dialog = page.getByRole('dialog'); await expect(dialog).toBeVisible();
  expect(await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'))).toBe(true);
  for (let i = 0; i < 6; i++) { await page.keyboard.press('Tab'); expect(await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'))).toBe(true); }
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  expect((await state(page)).stats.popupsNo).toBe(1);
});

test('during a reveal, Space belongs to whatever has the focus, and focus is not pulled away', async ({ page }) => {
  const s = player({}, { ...QUICK, quickReveals: false, motion: 'full' });
  await seed(page, saved(step(s, { type: 'take', box: 'soggy' }))); await page.goto('./');
  await enterByKey(page); await phase(page, 'table');
  await page.keyboard.press('Enter'); await phase(page, 'loot');
  await page.waitForTimeout(400);
  const album = page.getByRole('navigation', { name: 'Places' }).getByRole('button', { name: 'Album' });
  await album.focus(); await page.keyboard.press('Escape');
  await expect(page.locator('.rv-next')).toBeVisible(); await page.waitForTimeout(900);
  await expect(album).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.locator('main')).toHaveAttribute('aria-label', /album/i);
});
