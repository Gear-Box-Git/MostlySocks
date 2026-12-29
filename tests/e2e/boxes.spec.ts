/** Boxes: take, clue, raccoon, open, keep, sell. What the save says is what counts. */
import type { Page } from '@playwright/test';
import { ITEM } from '../../src/content';
import { itemValue, newGame, type BoxId } from '../../src/core';
import { button, enter, expect, goTo, now, PHONE, phase, settling, spread, state, takeBox, test } from './game';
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
      await expect(places.getByRole('button', { name: 'Machine' })).toHaveAttribute('aria-disabled', 'true'); // its slot is there, shut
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
    else { await spread(page); await button(page, 'sellLot').click(); await page.locator('button.rv-do').click(); }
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
    else { await spread(page); await button(page, 'keepLot').click(); await page.locator('button.rv-do').click(); }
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
  await expect(page.getByRole('button', { name: /^(shake|sniff|lick)/i })).toHaveCount(0);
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
  await expect(async () => { if ((await now(page)).phase === 'table') await sell.dblclick({ timeout: 1000 }); expect((await now(page)).phase).toBe('shelf'); }).toPass({ intervals: [700] });
  expect((await now(page)).lint).toBe(lint + box!.offer!);
  expect((await state(page)).stats.soldUnopened).toBe(1);
});

test('a second and third tap where "Ask the raccoon" was sells nothing and opens nothing', async ({ page, play }) => {
  await play(plain('gamer')); await takeBox(page, /gamer/i); await phase(page, 'table');
  await page.waitForTimeout(700);
  const open = await button(page, 'open').boundingBox();
  const spot = (await button(page, 'askRaccoon').boundingBox())!; const at = [spot.x + spot.width / 2, spot.y + spot.height / 2] as const;
  for (const wait of [0, 150, 200]) { await page.waitForTimeout(wait); await page.mouse.click(...at); }
  await page.waitForTimeout(700);
  expect((await now(page)).phase).toBe('table');
  expect(await button(page, 'open').boundingBox()).toEqual(open); // it never moves or grows
});

test('tapping the box in the middle pokes him; only the button takes', async ({ page, play }) => {
  await page.setViewportSize(PHONE); await play(plain('gamer'));
  const box = page.getByRole('group', { name: /boxes on the shelf/i }).getByRole('button', { name: /gamer/i }); // beside Corporate, who starts in the middle
  // A tap on the part of the neighbour that shows, as a thumb would. His neighbour's drawing must not take it.
  await page.waitForTimeout(400); const at = (await box.boundingBox())!;
  await page.mouse.click(Math.max(at.x + at.width * .4, 20), at.y + at.height / 2); await expect(box).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(400); await box.click(); await box.click();
  await expect.poll(async () => (await state(page)).stats.pokes).toBe(2);
  expect(await now(page)).toMatchObject({ phase: 'shelf', lint: plain('gamer').runs.socks.lint });
  await expect(button(page, 'take')).toContainText(/take it, \d+ lint/i);
});

test('a new box comes out by itself: no pop-up in the way, and it is the one in the middle', async ({ page, play }) => {
  const s = player({ lint: 300 }, { ...QUICK, popups: true });
  await play({ ...s, seen: ['clue', 'raccoon'], popupAt: 0 });
  await expect(page.getByRole('group', { name: /boxes on the shelf/i }).getByRole('button', { name: /suspiciously nice/i })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(button(page, 'take')).toContainText('100 lint');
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

test('the shelf starts on the box the save can pay for, and remembers a cheaper one the player picked', async ({ page, play }) => {
  await play(rich()); const { lint } = await now(page);
  const on = page.getByRole('group', { name: /boxes on the shelf/i }).getByRole('button', { pressed: true });
  await expect(on).toHaveAccessibleName(/corporate/i);
  expect((await now(page)).lint).toBe(lint); expect((await now(page)).phase).toBe('shelf'); // looking costs nothing
  await page.keyboard.press('ArrowLeft'); await expect(on).toHaveAccessibleName(/gamer/i);
  await goTo(page, 'Album'); await goTo(page, 'Boxes');
  await expect(on).toHaveAccessibleName(/gamer/i);
});

test('a box coming out of its paper does not take the middle from one the player just picked', async ({ page, play }) => {
  await play(player({ lint: 6000 })); const shelf = page.getByRole('group', { name: /boxes on the shelf/i });
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft');
  await expect(shelf.getByRole('button', { name: /corporate dennis/i })).toBeVisible(); // out of its paper
  await expect(shelf.getByRole('button', { pressed: true })).not.toHaveAccessibleName(/corporate/i);
});

test('hammering the free box never opens two', async ({ page, play }) => {
  await play(player({ lint: 0 }));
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
    if (count === 1) await button(again, 'keep').click(); else { await spread(again); await button(again, 'keepLot').click(); await again.locator('button.rv-do').click(); }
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
    const over = count === 1 ? button(page, 'keep') : page.locator('.rv-do');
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
  await spread(page);
  await button(page, 'keepLot').click();
  const cards = page.getByRole('group', { name: /loot/i }).getByRole('button', { pressed: true, name: /keeping/i });
  await expect(cards).toHaveCount(10);
  await cards.first().click(); await cards.first().click();
  await expect(cards).toHaveCount(8);
  const had = (await now(page)).shelf.length;
  await page.locator('button.rv-do').click(); await phase(page, 'shelf');
  expect((await now(page)).shelf).toHaveLength(had + 8);
});

/** A sealed box with exactly these things in it. */
const holding = (type: BoxId, items: string[], patch: Parameters<typeof player>[0] = {}, extra: Partial<ReturnType<typeof player>> = {}) => {
  const s = player(patch); let uid = s.nextUid;
  Object.assign(s, extra, { nextUid: uid + items.length + 1 });
  Object.assign(s.runs.socks, { phase: 'table', box: { uid: uid++, type, paid: 0, items: items.map((item) => ({ uid: uid++, item, mult: 1 })), right: false, lickIndex: 0, offer: null, idea: null, clues: [] } });
  return s;
};

test('the way on from one thing: sell, even when it is new, but never an Oh no or a mum', async ({ page, play }) => {
  await play(holding('soggy', ['argyle-left'])); await button(page, 'open').click(); await settling(page);
  await expect(page.getByText('The album has it. Safe to sell.')).toBeVisible();
  await expect(button(page, 'next')).toHaveText('Sell and take the 100 lint box');
  await expect(button(page, 'next')).toBeFocused();
});
for (const [item, words] of [['other-dennis', 'Keep and take the 100 lint box'], ['pigeon-law', 'Keep and take the 100 lint box']] as const) {
  test(`${item} is kept`, async ({ page, play }) => {
    const id = item;
    await play(holding('soggy', [id])); await button(page, 'open').click(); await settling(page);
    await expect(button(page, 'next')).toHaveText(words);
    await button(page, 'next').click(); await phase(page, 'table');
    expect((await now(page)).shelf.map((l) => l.item)).toContain(id);
  });
}
test('when another costs too much, the way on is the free box', async ({ page, play }) => {
  await play(holding('nice', ['argyle-left'], { lint: 60 })); await button(page, 'open').click(); await settling(page);
  await expect(button(page, 'next')).toHaveText('Sell and take the free box');
  await expect(page.getByText('38 lint short of another 100 box')).toBeVisible();
  await button(page, 'next').click(); await phase(page, 'table');
  expect((await now(page)).box!.type).toBe('soggy');
});
test('a waiting pity box is next', async ({ page, play }) => {
  await play(holding('soggy', ['argyle-left'], { pityBoxes: 1 })); await button(page, 'open').click(); await settling(page);
  await button(page, 'next').click(); await phase(page, 'table');
  expect((await now(page)).box!.type).toBe('pity');
});
test('ten things: new ones, favourites and mums stay, spares go', async ({ page, play }) => {
  await play(holding('gamer', ['plain-left', 'plain-left', 'argyle-left', 'argyle-left', 'wet-bread', 'pigeon-law', 'pigeon-law', 'wet-bread', 'plain-left', 'plain-left']));
  await button(page, 'open').click(); await settling(page);
  await expect(page.getByRole('heading', { name: 'What stays?' })).toBeVisible();
  await page.locator('.rv-do').click(); await phase(page, 'shelf');
  // The season pass may have dropped a sock on the shelf too.
  expect((await now(page)).shelf.filter((l) => l.uid <= 1010).map((l) => l.item).sort()).toEqual(['argyle-left', 'pigeon-law', 'pigeon-law']);
});
test('nothing new, or a laundry basket: one press', async ({ page, play }) => {
  await play(holding('gamer', Array(10).fill('plain-left'))); await button(page, 'open').click(); await settling(page);
  await expect(page.getByText('7 others')).toBeVisible();
  await expect(page.locator('#announce')).toContainText('10 items: Left sock 10.');
  await button(page, 'next').click(); await phase(page, 'table');
  expect((await now(page)).shelf.filter((l) => l.uid <= 1010)).toHaveLength(0);
});

test('selling pays for a box still in its paper: green sells, goes back and unwraps it', async ({ page, play }) => {
  const s = holding('soggy', ['other-dennis'], { lint: 62 }); s.seen = s.seen.filter((k) => !k.startsWith('box-')); s.stats.opened.nice = 0;
  await play(s); await button(page, 'open').click(); await settling(page);
  await expect(button(page, 'next')).toHaveText('Sell for 150 and unwrap a new Dennis');
  await button(page, 'next').click(); await phase(page, 'shelf');
  await expect(page.getByRole('group', { name: /boxes on the shelf/i }).getByRole('button', { name: /suspiciously nice/i })).toHaveAttribute('aria-pressed', 'true');
  await expect(button(page, 'take')).toContainText('100 lint');
});
test('a new thing out of ten has its story told, and so does the card in focus', async ({ page, play }) => {
  await play(holding('gamer', [...Array(9).fill('plain-left'), 'argyle-left'])); await button(page, 'open').click(); await settling(page);
  await expect(page.locator('.rv-about')).toContainText(ITEM['argyle-left']!.blurb);
  await page.locator('.rv-pick-main', { hasText: ITEM['plain-left']!.name }).first().focus();
  await expect(page.locator('.rv-about')).toContainText(ITEM['plain-left']!.blurb);
});
test('holding a card skips, and letting go flips nothing', async ({ page, play }) => {
  const s = plain('gamer'); await play({ ...s, settings: { ...s.settings, ...SLOW } });
  await takeBox(page, /gamer/i); await phase(page, 'table'); await button(page, 'open').click();
  const card = page.locator('.rv-flip').nth(4); await expect(card).toBeVisible(); await page.waitForTimeout(900);
  await card.click(); await page.waitForTimeout(700); await expect(page.locator('.rv-flip.is-up')).toHaveCount(1); // a tap still flips
  const at = (await page.locator('.rv-flip').nth(1).boundingBox())!;
  await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2); await page.mouse.down(); await page.waitForTimeout(600);
  await expect(page.locator('.rv-tens')).toHaveCount(0); await page.mouse.up();
  await page.waitForTimeout(300); expect((await now(page)).phase).toBe('loot');
});
test('Call your mum can be shared as a picture', async ({ page, play }) => {
  const s = holding('soggy', ['pigeon-law']); await play({ ...s, settings: { ...s.settings, ...SLOW } });
  await button(page, 'open').click(); await phase(page, 'loot');
  const share = page.getByRole('button', { name: 'Share the picture' });
  await expect(async () => { if (!(await share.isVisible())) await page.keyboard.press('Escape'); await expect(share).toBeVisible({ timeout: 600 }); }).toPass();
  await page.waitForTimeout(600); const file = page.waitForEvent('download'); await share.click(); await file;
  await expect(page.locator('.rv-said')).toHaveText('Picture saved with your downloads.');
});
test('pressing only the bright button, from nothing, buys boxes and unwraps them', async ({ page, play }) => {
  test.setTimeout(240_000);
  // Seed 3 is an ordinary start. The unit test plays forty of these through to Corporate; this one checks that the screens agree.
  const s = newGame(3, 0); await play({ ...s, settings: { ...s.settings, ...QUICK } });
  const opened = async () => (await state(page)).stats.opened;
  for (let i = 0; i < 260 && !(await opened()).nice; i++) {
    const go = page.locator('main .btn-lime:not([aria-disabled=true])').last();
    if (await go.isVisible().catch(() => false)) await go.click({ timeout: 1500 }).catch(() => {});
    await page.waitForTimeout(480);
  }
  expect((await opened()).nice).toBeGreaterThan(0);
  expect((await state(page)).seen).toContain('box-nice');
});
test('the HUD keeps the bottom of an Idea to itself until he has been taken home', async ({ page, play }) => {
  const s = player({ lint: 60 }); Object.assign(s.runs.socks, { phase: 'idea', idea: { depth: 9, status: 'choosing', survives: Array(9).fill(true) } });
  await play(s); const lint = page.locator('.hud-lint'); await expect(lint).toContainText('60');
  await page.getByRole('button', { name: /one deeper/i }).click();
  await expect.poll(async () => (await now(page)).lint).toBeGreaterThan(1000);
  await expect(lint).toHaveText(/60$/);
  const home = page.getByRole('button', { name: /take him home/i }); await expect(home).toBeVisible(); await expect(lint).toHaveText(/60$/);
  await page.waitForTimeout(800); await home.click(); await phase(page, 'shelf'); await expect(lint).not.toHaveText(/60$/);
});
test('Call your mum answers to Enter alone', async ({ page, play }) => {
  const s = holding('soggy', ['pigeon-law']); await play({ ...s, settings: { ...s.settings, ...SLOW } });
  await button(page, 'open').click(); await phase(page, 'loot'); const ring = page.getByRole('button', { name: /ring her/i });
  await expect(async () => { if (!(await ring.isVisible())) await page.keyboard.press('Escape'); await expect(ring).toBeVisible({ timeout: 600 }); }).toPass();
  await expect(ring).toBeFocused(); await page.keyboard.press('Enter');
  await expect(page.locator('.rv-next')).toBeFocused();
});
test('impatient tapping gets through in the end', async ({ page, play }) => {
  await play(holding('soggy', ['plain-left'])); await button(page, 'open').click(); await phase(page, 'loot');
  for (let i = 0; i < 16 && (await now(page)).phase === 'loot'; i++) { await page.locator('.rv-keep').click({ force: true, timeout: 500 }).catch(() => {}); await page.waitForTimeout(150); }
  expect((await now(page)).phase).toBe('shelf');
});
test('a full shelf and a mum: the way on is to make some room, and she waits', async ({ page, play }) => {
  const s = holding('soggy', ['pigeon-law'], { shelf: many(60, 'plain-left') }); await play(s);
  await button(page, 'open').click(); await settling(page);
  await expect(button(page, 'keep')).toHaveAttribute('aria-disabled', 'true');
  const next = page.locator('.rv-next'); await expect(next).toHaveText('Make some room first'); await expect(next).toBeEnabled(); await next.click();
  await expect(page.locator('main')).toHaveAttribute('aria-label', /album/i);
  expect((await now(page)).tray.map((l) => l.item)).toEqual(['pigeon-law']);
  await page.getByRole('navigation', { name: 'Places' }).getByRole('button', { name: 'Boxes' }).click();
  await expect(next).toHaveText('Make some room first');
});
test('the basket shows what is new, tagged, and nothing twice', async ({ page, play }) => {
  const s = holding('gamer', ['wet-bread', 'wet-bread', 'wet-bread', ...Array(6).fill('plain-left'), 'argyle-left']);
  s.upgrades = [...s.upgrades, 'laundry-basket']; await play(s); await button(page, 'open').click(); await settling(page);
  const top = page.locator('.rv-top3'); await expect(top.first()).toContainText('New'); await expect(top.first()).toContainText(ITEM['argyle-left']!.name);
  expect(new Set(await top.locator('.rv-pick-name').allTextContents()).size).toBe(3);
});

test('one skip is enough, even with an Oh no on the way', async ({ page, play }) => {
  const slow = { ...rich(), settings: { ...rich().settings, quickReveals: false } };
  await play(hunt((n) => ({ ...slow, rng: player({}, QUICK, n).rng }), (s) => {
    const b = step(s, { type: 'take', box: 'gamer' }).runs.socks.box!; const kinds = b.items.map((i) => ITEM[i.item]!.rarity);
    return !b.idea && !b.right && kinds.includes('ohno') && !kinds.includes('mum');
  }));
  await takeBox(page, /gamer/i); await phase(page, 'table'); await button(page, 'open').click();
  await expect(page.locator('.rv')).toBeVisible(); await page.waitForTimeout(300);
  await page.keyboard.press('Escape'); const from = Date.now();
  await expect.poll(async () => (await now(page)).revealing, { intervals: [50] }).toBe(false);
  expect(Date.now() - from).toBeLessThan(1300);
});
