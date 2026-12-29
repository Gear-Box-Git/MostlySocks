/**
 * Every screen, on every size: draws without errors, nothing is cut off, targets are big enough, text can be read.
 * To add a screen, add a line to SCREENS.
 */
import type { Page } from '@playwright/test';
import type { GameState } from '../../src/core';
import { cutOff, lowContrast, smallTargets } from './audit';
import { expect, goTo, pressTill, settled, test } from './game';
import { finished, fresh, luckyIdea, player, QUICK, rich, rightNext, saved, some, step } from './seeds';

const take = (box: 'soggy' | 'nice' | 'gamer' | 'corporate' | 'pity') => ({ type: 'take', box }) as const;
const open = { type: 'open' } as const; const done = { type: 'revealDone' } as const;
const place = (name: string) => (page: Page) => goTo(page, name);

const SCREENS: Record<string, { state: () => GameState | undefined; then?: (page: Page) => Promise<unknown>; title?: true }> = {
  'title, new': { state: () => fresh(), title: true },
  'title, returning': { state: () => rich(), title: true },
  'shelf, poor': { state: () => player({ lint: 0 }) },
  'shelf, rich': { state: () => rich() },
  'shelf, full': { state: () => rich({ shelf: [...some('sock', 40), ...some('junk', 30), ...some('slaps', 24), ...some('ohno', 16), ...some('mum', 12), ...some('sock', 40)] }) },
  'pity box waiting': { state: () => rich({ pityBoxes: 1 }) },
  'table, Soggy': { state: () => step(player(), take('soggy')) },
  'table, clues on a big box': { state: () => step(rich(), take('corporate'), { type: 'clue', clue: 'shake' }, { type: 'clue', clue: 'sniff' }) },
  'table, with an offer': { state: () => step(rich(), take('gamer'), { type: 'clue', clue: 'shake' }) },
  'one thing': { state: () => step(rich(), take('nice'), open, done) },
  'ten things': { state: () => step(rich(), take('gamer'), open, done) },
  'forty things': { state: () => step(rich(), take('corporate'), open, done) },
  'idea': { state: () => luckyIdea() },
  'idea, a sock': { state: () => luckyIdea(QUICK, false), then: (p) => pressTill(p.getByRole('button', { name: /deeper/i }), async () => !(await p.getByRole('button', { name: /deeper/i }).count())) },
  'ending, the pair': { state: () => { const s = step(rightNext(), take('soggy'), open, done); return { ...s, seen: [...s.seen, 'ending-socks-turned', 'ending-socks-pair'] }; } },
  'ending, gloves?': { state: () => { const s = step(rightNext(), take('soggy'), open, done); return { ...s, seen: [...s.seen, 'ending-socks-turned', 'ending-socks-pair', 'ending-socks-ask'] }; } },
  'after the ending': { state: () => finished() },
  'gloves': { state: () => step(finished(), { type: 'startGloves' }) },
  'album': { state: () => rich(), then: place('Album') },
  'album, nearly empty': { state: () => player(), then: place('Album') },
  'room': { state: () => rich(), then: place('Room') },
  'machine, filled': { state: () => rich({ shelf: [...some('sock', 14), ...some('junk', 9, 5)] }), then: async (p) => { await goTo(p, 'Machine'); await p.getByRole('button', { name: /fill it/i }).click(); } },
  'machine': { state: () => rich(), then: place('Machine') },
  'season': { state: () => rich(), then: place('Season') },
  'daily': { state: () => rich(), then: place('Daily Dennis') },
  'gifts': { state: () => rich(), then: place('Gifts') },
  'stats': { state: () => rich(), then: place('Stats') },
  'odds': { state: () => rich(), then: place('Odds') },
  'settings': { state: () => rich(), then: place('Settings') },
  'credits': { state: () => rich(), then: place('Credits') },
  'menu on a phone': { state: () => rich(), then: async (p) => { const b = p.getByRole('button', { name: 'More' }); if (await b.count()) await b.click(); } },
  'shop pop-up': { state: () => ({ ...rich({}, { ...QUICK, popups: true }), popupAt: 0 }), then: (p) => expect(p.getByRole('dialog')).toBeVisible() },
};
const SIZES = { 'small phone': { width: 320, height: 568 }, phone: { width: 390, height: 844 }, landscape: { width: 844, height: 390 }, desktop: { width: 1280, height: 800 } };

for (const [size, viewport] of Object.entries(SIZES)) {
  test.describe(size, () => {
    test.use({ viewport, hasTouch: size !== 'desktop' });
    for (const [name, { state, then, title }] of Object.entries(SCREENS)) {
      test(name, async ({ page, play }) => {
        await play(state() && saved(state()!), { title });
        await then?.(page);
        await page.evaluate(() => document.fonts.ready);
        await page.mouse.move(0, 0); // nothing is hovered
        await settled(page);
        const shots = process.env.SHOTS; if (shots) await page.screenshot({ path: `${shots}/${size}-${name.replace(/\W+/g, '-')}.png` });
        expect(await page.getByRole('heading').count(), 'the screen has a heading').toBeGreaterThan(0);
        expect.soft(await cutOff(page), 'cut off').toEqual([]);
        expect.soft(await smallTargets(page), 'targets under 44px').toEqual([]);
        if (size === 'phone' || size === 'desktop') expect.soft(await lowContrast(page), 'contrast').toEqual([]);
      });
    }
  });
}

test.describe('larger text on a small phone', () => {
  test.use({ viewport: SIZES['small phone'], hasTouch: true });
  for (const name of ['shelf, rich', 'table, with an offer', 'ten things', 'settings', 'machine']) {
    test(name, async ({ page, play }) => {
      const s = SCREENS[name]!.state()!;
      await play({ ...s, settings: { ...s.settings, textSize: 'large' } }); await SCREENS[name]!.then?.(page);
      await settled(page);
      expect(await cutOff(page)).toEqual([]);
    });
  }
});
test.describe('high contrast', () => {
  for (const name of ['shelf, rich', 'one thing', 'machine', 'season']) {
    test(name, async ({ page, play }) => {
      const s = SCREENS[name]!.state()!;
      await play({ ...s, settings: { ...s.settings, highContrast: true } }); await SCREENS[name]!.then?.(page);
      await settled(page);
      expect(await lowContrast(page)).toEqual([]);
    });
  }
});
