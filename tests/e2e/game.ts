/**
 * The harness. `test` watches every page for console errors, crashes and requests to anywhere but the game.
 * `play(state)` opens the game with a save already in place and presses on past the title.
 */
import { expect, test as base, type BrowserContext, type Locator, type Page } from '@playwright/test';
import { parseSave, run, type GameState, type RunState } from '../../src/core';
import { saved } from './seeds';

export const KEY = 'mostlysocks.save';
export const PHONE = { width: 390, height: 844 };
export const DESKTOP = { width: 1280, height: 800 };

export function watch(context: BrowserContext, home: string) {
  const problems: string[] = []; const local = home.startsWith('file:');
  context.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  context.on('weberror', (e) => problems.push(`crash: ${e.error().stack ?? e.error()}`));
  context.on('request', (r) => { const u = r.url(); if (!/^(data|blob|about):/.test(u) && !(local ? u === home : u.startsWith('http://127.0.0.1:'))) problems.push(`asked for ${u}`); });
  return problems;
}

interface Kit {
  /** Fails the test at the end if anything is in here. A test that expects trouble can empty it. */
  problems: string[];
  play: (state?: GameState | string, opts?: { title?: boolean }) => Promise<void>;
}
export const test = base.extend<Kit>({
  problems: [async ({ context, baseURL }, use) => {
    const problems = watch(context, baseURL!);
    await use(problems);
    expect(problems, 'console errors, crashes and outside requests').toEqual([]);
  }, { auto: true }],
  play: async ({ page }, use) => {
    await use(async (state, opts = {}) => {
      if (state) await seed(page, typeof state === 'string' ? state : saved(state));
      await page.goto('./');
      if (!opts.title) await enter(page);
    });
  },
});
export { expect };

/** Puts a save in before the game starts, once: a reload then finds whatever the game wrote. */
export const seed = (page: Page, text: string) => page.addInitScript(([key, value]) => {
  if (sessionStorage.getItem('seeded')) return;
  sessionStorage.setItem('seeded', '1'); localStorage.setItem(key!, value!);
}, [KEY, text]);

/** New controls ignore the first moment after they appear, so a double tap never presses what slid under the finger. */
const ARRIVE = 700;
/** From the title into the game, by its one main button. */
export async function enter(page: Page) {
  await page.locator('.btn-lime').first().click();
  await expect(page.locator('main')).not.toHaveAttribute('aria-label', 'Title');
  await page.waitForTimeout(ARRIVE);
}

/** The same with the keyboard alone. */
export async function enterByKey(page: Page) {
  await expect(async () => {
    const main = page.locator('main'); await expect(main).toBeVisible();
    if (await main.getAttribute('aria-label') === 'Title') await page.keyboard.press('Enter');
    await expect(main).not.toHaveAttribute('aria-label', 'Title', { timeout: 250 });
  }).toPass({ timeout: 8_000 });
  await page.waitForTimeout(ARRIVE);
}

/** The save as the browser holds it. */
export async function state(page: Page): Promise<GameState> {
  const text = await page.evaluate((k) => localStorage.getItem(k), KEY);
  const r = parseSave(text ?? ''); if (!r.ok) throw new Error(`the save is bad: ${r.reason}`);
  return r.state;
}
export const now = async (page: Page): Promise<RunState> => run(await state(page));
export const phase = (page: Page, want: RunState['phase']) => expect.poll(async () => (await now(page)).phase).toBe(want);

/** Go to a place by the menu, on a phone through "More" when it is not on the bar. */
export async function goTo(page: Page, name: string | RegExp) {
  const nav = page.getByRole('navigation', { name: 'Places' });
  const there = nav.getByRole('button', { name, exact: typeof name === 'string' });
  if (!(await there.count())) {
    const more = nav.getByRole('button', { name: 'More' });
    if (await more.count()) { await more.click(); await page.getByRole('dialog').getByRole('button', { name, exact: typeof name === 'string' }).click(); return; }
    await page.locator('.hud').getByRole('button', { name }).click(); return;
  }
  await there.click();
}

/** Waits for entrances to finish. Endless loops, such as breathing, don't count. */
export const settled = (page: Page) => page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity));

/** The few words the tests lean on, all in one place. */
export const SAYS = {
  take: /^take it/i, open: /^open it/i, keep: /^keep( no room)?$/i, sell: /^(sell for|let it go)/i, next: /and (take (another|the)|see what’s behind|make some room)/i,
  keepLot: /^mark all to keep$/i, sellLot: /^mark all to sell$/i, look: /^look through them$/i, askRaccoon: /raccoon/i, sellUnopened: /^sell unopened/i,
  deeper: /deeper/i, keepIdea: /^keep it/i,
};
export const button = (page: Page, name: keyof typeof SAYS) => page.getByRole('button', { name: SAYS[name] }).first();
/** New buttons ignore their first moment, so a second tap can't press what has just appeared. Press until it takes, as a person would. */
export const pressTill = (what: Locator, done: () => Promise<boolean>) => expect(async () => {
  if (await done()) return;
  await what.click({ timeout: 1500 }); await expect.poll(done, { timeout: 300, intervals: [50] }).toBe(true);
}).toPass({ timeout: 8_000, intervals: [200] });
/** Choose a box on the shelf by its name and take it. */
export async function takeBox(page: Page, name: RegExp) {
  const box = page.getByRole('group', { name: /boxes on the shelf/i }).getByRole('button', { name });
  await box.scrollIntoViewIfNeeded();
  if (await box.getAttribute('aria-pressed') !== 'true') { await box.click(); await page.waitForTimeout(ARRIVE); }
  await expect(box).toHaveAttribute('aria-pressed', 'true');
  await pressTill(button(page, 'take'), async () => (await now(page)).phase !== 'shelf');
}
/** A box with nothing new in it, or a laundry basket, folds the sorting away. This opens it up. */
export async function spread(page: Page) {
  await settling(page);
  const look = button(page, 'look'); if (await look.count()) await look.click();
  await expect(button(page, 'keepLot')).toBeVisible();
}
/** With the loot, buttons ignore the first moment, so that hurrying never sells a pigeon. They are ready when one takes the focus. */
export async function settling(page: Page) {
  await phase(page, 'loot');
  await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('main button')), { timeout: 12_000 }).toBe(true);
}
