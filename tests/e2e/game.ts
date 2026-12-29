/**
 * The harness. `test` watches every page for console errors, crashes and requests to anywhere but the game.
 * `play(state)` opens the game with a save already in place and presses on past the title.
 */
import { expect, test as base, type BrowserContext, type Page } from '@playwright/test';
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

/** From the title into the game, by its one main button. */
export async function enter(page: Page) {
  await page.locator('.btn-lime').first().click();
  await expect(page.locator('main')).not.toHaveAttribute('aria-label', 'Title');
}

/** The same with the keyboard alone. */
export async function enterByKey(page: Page) {
  await expect(async () => {
    const main = page.locator('main'); await expect(main).toBeVisible();
    if (await main.getAttribute('aria-label') === 'Title') await page.keyboard.press('Enter');
    await expect(main).not.toHaveAttribute('aria-label', 'Title', { timeout: 250 });
  }).toPass({ timeout: 8_000 });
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
  take: /^take it/i, open: /^open it/i, keep: /^keep( no room)?$/i, sell: /^(sell for|let it go)/i, next: /and take another/i,
  keepLot: /^keep the lot$/i, sellLot: /^sell the lot$/i, askRaccoon: /raccoon/i, sellUnopened: /^sell unopened/i,
  deeper: /deeper/i, keepIdea: /^keep it/i,
};
export const button = (page: Page, name: keyof typeof SAYS) => page.getByRole('button', { name: SAYS[name] }).first();
/** Choose a box on the shelf by its name and take it. */
export async function takeBox(page: Page, name: RegExp) {
  const box = page.getByRole('group', { name: /boxes on the shelf/i }).getByRole('button', { name });
  await box.scrollIntoViewIfNeeded();
  if (await box.getAttribute('aria-pressed') !== 'true') await box.click();
  await expect(box).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'take').click();
}
/** With the loot, buttons ignore the first moment, so that hurrying never sells a pigeon. They are ready when one takes the focus. */
export async function settling(page: Page) {
  await phase(page, 'loot');
  await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('main button')), { timeout: 12_000 }).toBe(true);
}
