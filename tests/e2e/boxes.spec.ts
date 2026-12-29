/** Boxes: take, clue, raccoon, open, keep, sell. What the save says is what counts. */
import type { Page } from '@playwright/test';
import { ITEM } from '../../src/content';
import { itemValue, type BoxId } from '../../src/core';
import { button, enter, expect, now, PHONE, phase, settling, state, takeBox, test } from './game';
import { fresh, hunt, many, player, QUICK, rich, some, step } from './seeds';

const SLOW = { muted: true, music: 0, quickReveals: false, popups: false, motion: 'full' } as const;

test.describe('first run', () => {
  for (const [name, viewport] of Object.entries({ phone: PHONE, desktop: { width: 1280, height: 800 } })) {
    test(`a sock, then wet bread, one new thing at a time (${name})`, async ({ page, play }) => {
      await page.setViewportSize(viewport);
      await play(fresh()); // Play goes straight to the first box
      await phase(page, 'table');
      await expect(page.getByRole('button', { name: /^(shake|sniff|lick)/i })).toHaveCount(0);
      await button(page, 'open').click();
      await settling(page);
      expect((await now(page)).tray.map((l) => l.item)).toEqual(['plain-left']);
      await expect(page.getByRole('heading', { name: ITEM['plain-left']!.name, exact: true, level: 3 })).toBeVisible();
      await button(page, 'next').click();
      await phase(page, 'table');
      await expect(page.getByRole('button', { name: /^(shake|sniff|lick)/i })).toHaveCount(1);
      await page.getByRole('button', { name: /^shake/i }).click();
      await expect.poll(async () => (await now(page)).box?.clues.length).toBe(1);
      await button(page, 'open').click();
      await settling(page);
      expect((await now(page)).tray.map((l) => l.item)).toEqual(['wet-bread']);
      const places = page.getByRole('navigation', { name: 'Places' });
      await expect(places.getByRole('button', { name: 'Album' })).toBeVisible();
      await expect(places.getByRole('button', { name: 'Machine' })).toHaveCount(0);
    });
  }
});

const BOXES: { box: Exclude<BoxId, 'daily' | 'pity'>; name: RegExp; count: number }[] = [
  { box: 'soggy', name: /soggy/i, count: 1 }, { box: 'nice', name: /nice/i, count: 1 }, { box: 'gamer', name: /gamer/i, count: 10 }, { box: 'corporate', name: /corporate/i, count: 40 },
];
/** No Idea of Dennis inside, so the path back to the shelf is the plain one. */
const plain = (box: (typeof BOXES)[number]['box']) => hunt((n) => { const s = rich(); return { ...s, rng: player({}, QUICK, n).rng }; }, (s) => { const b = step(s, { type: 'take', box }).runs.socks.box!; return !b.idea && !b.right; });

for (const { box, name, count } of BOXES) {
  test(`${box}: take, one clue, open, sell`, async ({ page, play }) => {
    await play(plain(box));
    const before = await now(page).catch(() => null) ?? plain(box).runs.socks;
    await takeBox(page, name);
    await phase(page, 'table');
    const held = (await now(page)).box!;
    expect(held.type).toBe(box); expect(held.items).toHaveLength(count);
    expect((await now(page)).lint).toBe(before.lint - held.paid);
    await page.getByRole('button', { name: /^sniff/i }).click();
    await expect.poll(async () => (await now(page)).box?.clues[0]?.kind).toBe('sniff');
    if (box === 'soggy') await expect(page.getByRole('button', { name: /raccoon|sell unopened/i })).toHaveCount(0);
    await button(page, 'open').click();
    await settling(page);
    const lint = (await now(page)).lint; const s = await state(page);
    expect((await now(page)).tray.map((l) => l.uid)).toEqual(held.items.map((l) => l.uid)); // decided when taken
    if (count === 1) await button(page, 'sell').click();
    else { await button(page, 'sellLot').click(); await page.locator('button.rv-do').click(); }
    await phase(page, 'shelf');
    const worth = held.items.reduce((n, l) => n + itemValue(s, l), 0);
    expect((await now(page)).lint).toBe(lint + worth);
    expect((await now(page)).shelf).toHaveLength(before.shelf.length);
  });
  test(`${box}: keep`, async ({ page, play }) => {
    await play(plain(box));
    await takeBox(page, name); await phase(page, 'table');
    const held = (await now(page)).box!; const had = (await now(page)).shelf.length;
    await button(page, 'open').click(); await settling(page);
    if (count === 1) await button(page, 'keep').click();
    else { await button(page, 'keepLot').click(); await page.locator('button.rv-do').click(); }
    await phase(page, 'shelf');
    const shelf = (await now(page)).shelf;
    expect(shelf).toHaveLength(had + count);
    expect(shelf.map((l) => l.uid)).toEqual(expect.arrayContaining(held.items.map((l) => l.uid)));
  });
}

test('pity: a free box with no socks in it, and no raccoon', async ({ page, play }) => {
  await play(player({ pityBoxes: 1, lint: 0 }));
  await page.getByRole('button', { name: /take the pity box/i }).click();
  await phase(page, 'table');
  await expect(page.getByRole('button', { name: /raccoon|sell unopened/i })).toHaveCount(0);
  await button(page, 'open').click(); await settling(page);
  expect(['ohno', 'mum']).toContain(ITEM[(await now(page)).tray[0]!.item]!.rarity);
});

test('the raccoon pays what he says, without looking', async ({ page, play }) => {
  await play(plain('gamer'));
  await takeBox(page, /gamer/i); await phase(page, 'table');
  const { box, lint } = await now(page);
  await button(page, 'askRaccoon').click();
  const sell = button(page, 'sellUnopened');
  await expect(sell).toContainText(box!.offer!.toLocaleString('en-AU'));
  await sell.dblclick();
  await phase(page, 'shelf');
  expect((await now(page)).lint).toBe(lint + box!.offer!);
  expect((await state(page)).stats.soldUnopened).toBe(1);
});

test('pressing twice opens one box and takes one payment', async ({ page, play }) => {
  await play(plain('nice'));
  const taken = (await state(page).catch(() => plain('nice'))).stats.opened.nice; const lint = plain('nice').runs.socks.lint;
  await takeBox(page, /nice/i); await phase(page, 'table');
  const paid = (await now(page)).box!.paid;
  await button(page, 'open').dblclick();
  await settling(page);
  expect((await state(page)).stats.opened.nice).toBe(taken + 1);
  expect((await now(page)).lint).toBe(lint - paid);
  await button(page, 'keep').dblclick();
  await phase(page, 'shelf');
  expect((await state(page)).stats.opened.nice).toBe(taken + 1);
});

test('hammering the free box never opens two', async ({ page, play }) => {
  await play(player());
  const take = button(page, 'take');
  await take.evaluate((b: HTMLElement) => { for (let i = 0; i < 8; i++) b.click(); });
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await now(page)).phase).not.toBe('shelf');
  const s = await state(page);
  expect(s.stats.opened.soggy).toBeLessThanOrEqual(31); // Enter may have opened the one it took
  expect(s.nextUid).toBe(player().nextUid + 2); // one item, one box
});

/** Shut the tab in the middle of the show. Everything was already owned. */
async function leaveMidway(page: Page, box: RegExp) {
  await takeBox(page, box); await phase(page, 'table');
  const held = (await now(page)).box!;
  await button(page, 'open').click(); await phase(page, 'loot');
  await page.waitForTimeout(500);
  expect((await now(page)).revealing).toBe(true);
  const context = page.context(); const url = page.url();
  await page.close({ runBeforeUnload: false });
  const again = await context.newPage(); await again.goto(url);
  return { held, again };
}
for (const { box, name, count } of BOXES.slice(1)) {
  test(`closing the tab during a ${box} reveal loses nothing`, async ({ page, play }) => {
    const s = plain(box); await play({ ...s, settings: { ...s.settings, ...SLOW } });
    const { held, again } = await leaveMidway(page, name);
    expect((await now(again)).tray.map((l) => l.uid)).toEqual(held.items.map((l) => l.uid));
    await enter(again); await settling(again);
    if (count === 1) await button(again, 'keep').click(); else { await button(again, 'keepLot').click(); await again.locator('button.rv-do').click(); }
    await phase(again, 'shelf');
    expect((await now(again)).shelf.map((l) => l.uid)).toEqual(expect.arrayContaining(held.items.map((l) => l.uid)));
  });
  test(`the whole ${box} show plays, and Escape ends it`, async ({ page, play }) => {
    const s = plain(box); await play({ ...s, settings: { ...s.settings, ...SLOW } });
    await takeBox(page, name); await phase(page, 'table');
    await button(page, 'open').click(); await phase(page, 'loot');
    const lint = await page.locator('.hud-lint').textContent();
    await page.waitForTimeout(700);
    expect(await page.locator('.hud-lint').textContent()).toBe(lint); // the HUD gives nothing away
    // One press per scene at most: the show, then anything special in it.
    const over = count === 1 ? button(page, 'keep') : button(page, 'keepLot');
    await expect(async () => {
      if (!(await over.isEnabled({ timeout: 200 }).catch(() => false))) await page.keyboard.press('Escape');
      const ring = page.getByRole('button', { name: /ring her/i }); if (await ring.isVisible()) await ring.click();
      await expect(over).toBeVisible({ timeout: 900 });
    }).toPass({ timeout: 12_000 });
    expect((await now(page)).revealing).toBe(false);
  });
}

test('not enough lint: the box says how much is missing and nothing happens', async ({ page, play }) => {
  await play({ ...player({ lint: 60 }), seen: ['box-nice', 'clue', 'raccoon'] });
  await page.getByRole('button', { name: /nice/i }).first().click();
  const take = button(page, 'take');
  await expect(take).toHaveAttribute('aria-disabled', 'true');
  await expect(take).toContainText('40');
  await take.click({ force: true });
  await page.keyboard.press('Enter');
  const r = await now(page).catch(() => null);
  expect(r?.phase ?? 'shelf').toBe('shelf'); expect(r?.lint ?? 60).toBe(60);
});

test('a full shelf stops buying, but never the free box', async ({ page, play }) => {
  const full = player({ lint: 5000, shelf: [...some('sock', 40), ...many(20, 'plain-left')] });
  await play({ ...full, seen: [...full.seen, 'box-nice', 'box-gamer', 'box-corporate'] });
  await page.getByRole('button', { name: /nice/i }).first().click();
  await expect(button(page, 'take')).toHaveCount(0);
  await expect(page.getByText(/60 of 60/)).toBeVisible();
  await takeBox(page, /soggy/i); await phase(page, 'table');
  await button(page, 'open').click(); await settling(page);
  await expect(button(page, 'keep')).toHaveAttribute('aria-disabled', 'true');
  await button(page, 'sell').click();
  await phase(page, 'shelf');
  expect((await now(page)).shelf).toHaveLength(60);
});

test('ten things: choose which stay', async ({ page, play }) => {
  await play(step(plain('gamer'), { type: 'take', box: 'gamer' }, { type: 'open' }, { type: 'revealDone' }));
  await settling(page);
  await button(page, 'keepLot').click();
  const cards = page.getByRole('group', { name: /loot/i }).getByRole('button', { pressed: true, name: /keeping/i });
  await expect(cards).toHaveCount(10);
  await cards.first().click(); await cards.first().click();
  await expect(cards).toHaveCount(8);
  const had = (await now(page)).shelf.length;
  await page.locator('button.rv-do').click(); await phase(page, 'shelf');
  expect((await now(page)).shelf).toHaveLength(had + 8);
});
