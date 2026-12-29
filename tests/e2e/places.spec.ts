/** Everything beside the boxes: the machine, the room, the season, the daily, gifts, sharing and the save itself. */
import { readFileSync } from 'node:fs';
import { ITEM, UPGRADES } from '../../src/content';
import { dailyBoxes, exportCode, FANCY_PRICE, rarityOf, shelfCap } from '../../src/core';
import { button, enter, expect, goTo, KEY, now, phase, seed, settled, state, test, watch } from './game';
import { fresh, many, player, rich, saved } from './seeds';

test('ten socks into the machine, one better thing out, and no refund', async ({ page, play }) => {
  const start = player({ shelf: [...many(11, 'plain-left', 5), ...many(1, 'wet-bread')] });
  await play(start); await goTo(page, 'Machine');
  const sock = page.getByRole('button', { name: /^feed in/i }).first();
  const pull = page.getByRole('button', { name: /^pull/i });
  await expect(pull).toHaveAttribute('aria-disabled', 'true');
  for (let i = 0; i < 10; i++) await sock.click();
  await expect(pull).not.toHaveAttribute('aria-disabled', 'true');
  await pull.dblclick();
  await expect.poll(async () => (await state(page)).stats.trades).toBe(1);
  const shelf = (await now(page)).shelf; const out = shelf.filter((l) => !start.runs.socks.shelf.some((o) => o.uid === l.uid));
  expect([1, 2]).toContain(out.length); expect(shelf).toHaveLength(2 + out.length);
  for (const l of out) { expect(rarityOf(l.item)).toBe('junk'); expect(l.mult).toBe(5); }
  await expect(page.getByText(ITEM[out[0]!.item]!.name).first()).toBeVisible();
  await page.getByRole('button', { name: /on to the shelf/i }).click();
  await expect(sock).toBeVisible();
});
test('a pull it refuses brings the lever back up, and the next ten still go through', async ({ page, play }) => {
  // Socks live in the drawer and free no space, so with a full shelf there is no room for what comes out. Ten bits of junk make room.
  const s = rich(); s.upgrades = [...new Set([...s.upgrades, 'sock-drawer', 'funnel'])];
  const cap = shelfCap(s); s.runs.socks.shelf = [...many(12, 'plain-left'), ...many(cap, 'wet-bread')];
  await play(s); await goTo(page, 'Machine');
  await page.getByRole('button', { name: /fill it/i }).click(); await page.getByRole('button', { name: /pull the lever/i }).click();
  await expect(page.getByText(/no room for what comes out/i)).toBeVisible();
  await page.waitForTimeout(400); expect((await state(page)).stats.trades).toBe(s.stats.trades);
  await page.getByRole('button', { name: /^junk drawer/i }).click();
  await page.getByRole('button', { name: /fill it/i }).click(); await page.getByRole('button', { name: /pull the lever/i }).click();
  await expect.poll(async () => (await state(page)).stats.trades).toBe(s.stats.trades + 1);
});

test('the machine takes no favourites', async ({ page, play }) => {
  await play(player({ shelf: many(10, 'plain-left').map((l, i) => (i ? l : { ...l, fav: true })) })); await goTo(page, 'Machine');
  await expect(page.getByRole('button', { name: /^pull/i })).toHaveAttribute('aria-disabled', 'true');
  for (let i = 0; i < 9; i++) await page.getByRole('button', { name: /^feed in/i }).first().click();
  await page.getByRole('button', { name: /^pull/i }).click({ force: true });
  expect((await now(page)).shelf).toHaveLength(10);
});

test('an upgrade costs its price, once, and stays', async ({ page, play }) => {
  const rug = UPGRADES.find((u) => u.id === 'rug')!;
  await play(player({ lint: 250 })); await goTo(page, 'Room');
  await page.getByRole('button', { name: new RegExp(`buy ${rug.name}`, 'i') }).dblclick();
  await expect.poll(async () => (await state(page)).upgrades).toEqual(['rug']);
  expect((await now(page)).lint).toBe(50);
  await expect(page.getByRole('button', { name: /buy desk fan/i })).toHaveAttribute('aria-disabled', 'true');
  await page.reload(); await enter(page); await goTo(page, 'Room');
  await expect(page.getByRole('button', { name: new RegExp(`buy ${rug.name}`, 'i') })).toHaveCount(0);
});

test('the season shows its level, and the fancy row asks before it takes lint', async ({ page, play }) => {
  await play(rich()); await goTo(page, 'Season');
  await expect(page.getByText(/level 22 of 900/i)).toBeVisible();
  await page.getByRole('button', { name: /^fancy row/i }).click();
  await page.getByRole('dialog').getByRole('button', { name: /not today/i }).click();
  expect((await state(page)).season.fancy).toBe(false);
  await page.getByRole('button', { name: /^fancy row/i }).click();
  const lint = (await now(page)).lint;
  await page.getByRole('dialog').getByRole('button', { name: /^pay/i }).click();
  await expect.poll(async () => (await state(page)).season.fancy).toBe(true);
  expect((await now(page)).lint).toBeGreaterThanOrEqual(lint - FANCY_PRICE);
});

test('Daily Dennis: the same boxes for the date, five and no more', async ({ page, play }) => {
  await page.clock.setFixedTime(new Date('2026-03-14T10:00:00+11:00'));
  await play(player()); await goTo(page, 'Daily Dennis');
  const boxes = page.getByRole('button', { name: /^open box/i });
  await expect(boxes).toHaveCount(10);
  for (const n of [2, 4, 6, 8, 10]) await page.getByRole('button', { name: new RegExp(`^open box ${n}$`, 'i') }).click();
  await expect.poll(async () => (await state(page)).daily).toEqual({ date: '2026-03-14', picked: [1, 3, 5, 7, 9], done: true });
  const want = dailyBoxes('2026-03-14');
  expect((await now(page)).shelf.map((l) => l.item).sort()).toEqual([1, 3, 5, 7, 9].flatMap((i) => want[i]!.items).sort());
  await expect(page.locator('.daily-box:enabled')).toHaveCount(0);
  await page.reload(); await enter(page); await goTo(page, 'Daily Dennis');
  await expect(page.locator('.daily-box:enabled')).toHaveCount(0);
});

test('a gift goes from one player to another, once', async ({ page, play, browser, baseURL }) => {
  await play(player({ shelf: many(1, 'wet-bread') })); await goTo(page, 'Gifts');
  await page.getByRole('button', { name: new RegExp(ITEM['wet-bread']!.name, 'i') }).click();
  await page.getByRole('textbox', { name: /who is it from/i }).fill('Test <b>Friend</b>');
  await page.getByRole('button', { name: /make the code/i }).click();
  const text = await page.getByRole('textbox', { name: /gift message/i }).inputValue();
  expect((await now(page)).shelf).toHaveLength(1); // the sender keeps it

  const other = await browser.newContext({ baseURL, serviceWorkers: 'block' }); const problems = watch(other, baseURL!);
  const friend = await other.newPage(); await seed(friend, saved(player())); await friend.goto('./'); await enter(friend); await goTo(friend, 'Gifts');
  const field = friend.getByRole('textbox', { name: /paste the whole message/i }); const open = friend.getByRole('button', { name: /open the present/i });
  await field.fill(text.replace(/-(\w)(\w{3})$/, '-$2$1')); await open.click();
  await expect(friend.getByRole('alert')).not.toBeEmpty();
  expect((await now(friend).catch(() => player().runs.socks)).shelf).toHaveLength(0);
  await field.fill(text); await open.click();
  await expect(friend.getByRole('dialog')).toContainText(ITEM['wet-bread']!.name);
  expect(await friend.locator('b', { hasText: 'Friend' }).count()).toBe(0); // the name is only ever text
  expect((await now(friend)).shelf).toMatchObject([{ item: 'wet-bread', mult: 0, gift: true }]);
  await friend.getByRole('dialog').getByRole('button').last().click();
  await field.fill(text); await open.click();
  await expect(friend.getByRole('alert')).not.toBeEmpty();
  expect((await now(friend)).shelf).toHaveLength(1);
  expect(problems).toEqual([]);
  await other.close();
});

test('export, erase, import: the same save comes back', async ({ page, play }) => {
  await play(rich()); await goTo(page, 'Settings');
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /save as a file/i }).click()]);
  const code = readFileSync(await file.path(), 'utf8');
  const before = await state(page).catch(() => rich());
  await page.getByRole('button', { name: /erase my save/i }).click();
  await page.getByRole('dialog').getByRole('button', { name: /i.m sure/i }).click();
  await page.getByRole('dialog').getByRole('button', { name: /erase it all/i }).click();
  await expect.poll(async () => (await state(page)).stats.opened.soggy).toBe(0);
  expect((await state(page)).settings.quickReveals).toBe(true); // settings stay
  await page.getByRole('button', { name: 'Settings' }).first().click();
  const field = page.getByRole('textbox', { name: /paste a save code/i });
  await field.fill(code.slice(0, -40)); await page.getByRole('button', { name: /check this code/i }).click();
  await expect(page.getByRole('alert')).not.toBeEmpty();
  expect((await state(page)).stats.opened.soggy).toBe(0);
  await field.fill(code); await page.getByRole('button', { name: /check this code/i }).click();
  await page.getByRole('dialog').getByRole('button', { name: /replace it/i }).click();
  await expect.poll(async () => (await state(page)).stats.opened.soggy).toBe(210);
  const after = await state(page);
  expect({ ...after, stats: { ...after.stats, playMs: 0 }, seen: [] }).toEqual({ ...before, stats: { ...before.stats, playMs: 0 }, seen: [] });
});

test('a save file can be brought in', async ({ page, play }) => {
  await play(fresh()); await goTo(page, 'Settings');
  await page.locator('input[type=file]').setInputFiles({ name: 'save.txt', mimeType: 'text/plain', buffer: Buffer.from(exportCode(rich())) });
  await page.getByRole('dialog').getByRole('button', { name: /replace it/i }).click();
  await expect.poll(async () => (await now(page)).lint).toBe(250_000);
});

for (const [what, text] of Object.entries({ 'half a save': saved(rich()).slice(0, 900), rubbish: '{"version":1,"runs":"no"}', 'a save from the future': '{"version":99}' })) {
  test(`${what} is refused kindly, kept as a copy, and the game still plays`, async ({ page, play }) => {
    await play(text, { title: true });
    await expect(page.getByRole('alert')).toBeVisible();
    await enter(page); await phase(page, 'table');
    expect(await page.evaluate(() => localStorage.getItem('mostlysocks.backup'))).toBe(text);
    await button(page, 'open').click(); await phase(page, 'loot');
  });
}

test('two tabs: the first one stops and says so', async ({ page, play, context }) => {
  await play(player()); await settled(page);
  const second = await context.newPage(); await second.goto('./'); await enter(second);
  await button(second, 'take').click(); await phase(second, 'table');
  await expect(page.getByRole('dialog', { name: /two places/i })).toBeVisible();
  const kept = await second.evaluate((k) => localStorage.getItem(k), KEY);
  await page.evaluate(() => dispatchEvent(new Event('pagehide')));
  expect(await second.evaluate((k) => localStorage.getItem(k), KEY)).toBe(kept);
  await page.getByRole('dialog').getByRole('button').click();
  await expect(page.locator('.btn-lime').first()).toBeVisible();
});

test('storage blocked: the game says it cannot save, and still plays', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('no', 'SecurityError'); } }); });
  await page.goto('./');
  await expect(page.getByRole('alert')).toBeVisible();
  await enter(page);
  await button(page, 'open').click();
  await expect(page.getByRole('heading', { name: ITEM['plain-left']!.name, exact: true }).first()).toBeVisible({ timeout: 12_000 });
});

test('the odds screen prints the table the game uses', async ({ page, play }) => {
  await play(rich()); await goTo(page, 'Odds');
  const text = await page.locator('main').innerText();
  for (const n of ['70.9', '19.9', '11.25', '0.25', '9.6', '3.2', '10,000,000', '9,000']) expect(text).toContain(n);
});

test('a finished set can be shared as a picture', async ({ page, play }) => {
  await play(rich()); const done = (await state(page)).setsDone.length; await goTo(page, 'Album');
  await page.getByRole('tab', { name: /^sets/i }).click();
  const share = page.getByRole('button', { name: /^share the picture of/i }); await expect(share).toHaveCount(done); expect(done).toBeGreaterThan(0);
  const got = page.waitForEvent('download'); await share.first().click(); const file = await got;
  expect(file.suggestedFilename()).toBe('mostly-socks-set.png');
  const png = readFileSync(await file.path());
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]); expect(png.length).toBeGreaterThan(30_000);
  await expect(page.locator('.al-share [role=status]').first()).toHaveText('Picture saved with your downloads.');
  if (process.env.SHOTS) await file.saveAs(`${process.env.SHOTS}/set.png`);
});

test('an empty shelf opens the album on what has been found', async ({ page, play }) => {
  await play(player()); await goTo(page, 'Album');
  await expect(page.getByRole('tab', { name: /^collection/i })).toHaveAttribute('aria-selected', 'true');
});

test('a save brought in while nothing can be stored does not claim to be stored', async ({ page, play }) => {
  await page.addInitScript(() => {
    const put = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k.includes('backup')) throw new DOMException('full', 'QuotaExceededError'); put.call(this, k, v); };
  });
  await play('broken'); await goTo(page, 'Settings');
  await page.locator('#set-in').fill(exportCode(player({ lint: 4321 }))); await page.getByRole('button', { name: /check this code/i }).click();
  await page.getByRole('button', { name: /^replace it/i }).click();
  await expect(page.locator('.set-said')).toContainText('Loaded, but not saved yet');
  expect(await page.evaluate(() => localStorage.getItem('mostlysocks.save'))).toBe('broken');
  await page.getByRole('button', { name: 'Start saving here' }).click(); await page.getByRole('button', { name: /^let it go/i }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('mostlysocks.save'))).toContain('4321');
});
