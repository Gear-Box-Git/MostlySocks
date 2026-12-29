import { describe, expect, it } from 'vitest';
import { ITEMS } from '../../../src/content';
import { makeBox, readClue } from '../../../src/core/box';
import {
  BOXES, dailyBoxes, IDEA, itemValue, newGame, offerRange, PITY_LIMIT, priceOf, RARITIES, RARITY, rarityOf, reduce, REGRET, rightChance,
  rightOdds, scripted, type BoxId, type GameState, type HeldBox,
} from '../../../src/core';
import { chi2, eventOf, game, loot, many, step } from './helpers';

/** 99.99th percentile of chi-square, by degrees of freedom. */
const LIMIT: Record<number, number> = { 1: 15.1, 4: 23.5, 7: 29.9 };

function roll(type: BoxId, n: number, seed = 7, s: GameState = game(seed)): HeldBox[] {
  const d = structuredClone(s);
  return Array.from({ length: n }, () => makeBox(d, type));
}

describe('the odds table', () => {
  it('is the brief, literally', () => {
    const row = (id: BoxId) => { const b = BOXES[id]; return [b.price, b.count, b.mult, ...b.odds]; };
    expect(row('soggy')).toEqual([0, 1, 1, 71, 20, 7, 1.9, 0.1]);
    expect(row('nice')).toEqual([100, 1, 12, 70.9, 19.9, 7, 2, 0.2]);
    expect(row('gamer')).toEqual([500, 10, 5, 65, 22, 9.6, 3.2, 0.2]);
    expect(row('corporate')).toEqual([5000, 40, 8, 60, 24, 11.25, 4.5, 0.25]);
    expect(row('pity')).toEqual([0, 1, 1, 0, 0, 0, 90, 10]);
    expect(row('daily')).toEqual([0, 1, 1, 71, 20, 7, 1.9, 0.1]);
    for (const b of Object.values(BOXES)) expect(b.odds.reduce((a, x) => a + x, 0)).toBeCloseTo(100, 9);
    expect(RARITIES.map((r) => RARITY[r].value)).toEqual([2, 8, 40, 150, 2500]);
    expect([IDEA.oneIn, IDEA.basePrize, IDEA.maxDepth, IDEA.deeper]).toEqual([60, 500, 10, 0.5]);
    expect([REGRET.feed, REGRET.doubleChance, PITY_LIMIT]).toEqual([10, 0.1, 100]);
    expect(RARITIES.map((r) => ITEMS.filter((i) => i.rarity === r).length)).toEqual([40, 30, 24, 16, 12]);
  });

  it.each([['soggy', 100_000], ['nice', 100_000], ['gamer', 15_000], ['corporate', 4000], ['pity', 40_000]] as const)(
    '%s boxes come out as printed', (type, n) => {
      const seen = [0, 0, 0, 0, 0];
      for (const b of roll(type, n)) {
        expect(b.items.length).toBe(BOXES[type].count);
        for (const l of b.items) seen[RARITIES.indexOf(rarityOf(l.item))]!++;
      }
      const total = n * BOXES[type].count;
      expect(chi2(seen, BOXES[type].odds.map((p) => (total * p) / 100))).toBeLessThan(LIMIT[type === 'pity' ? 1 : 4]!);
    });

  it('every item of a rarity is as likely as the others', () => {
    const seen = new Map<string, number>(); const s = game(7); s.album = Object.fromEntries(ITEMS.map((i) => [i.id, 1])); // all of them about
    for (const b of roll('corporate', 3000, 7, s)) for (const l of b.items) seen.set(l.item, (seen.get(l.item) ?? 0) + 1);
    const socks = ITEMS.filter((i) => i.rarity === 'sock').map((i) => seen.get(i.id) ?? 0);
    const mean = socks.reduce((a, b) => a + b, 0) / 40;
    expect(chi2(socks, socks.map(() => mean))).toBeLessThan(90);
    expect(seen.size).toBe(122);
  });

  it('daily boxes come out as printed', () => {
    const seen = [0, 0, 0, 0, 0];
    for (let i = 0; i < 6000; i++) for (const b of dailyBoxes(`day ${i}`)) seen[RARITIES.indexOf(rarityOf(b.items[0]!))]!++;
    expect(chi2(seen, BOXES.daily.odds.map((p) => 600 * p))).toBeLessThan(LIMIT[4]!);
  });
});

describe('teaching boxes', () => {
  it('are a sock, then wet bread, then never again', () => {
    for (let seed = 0; seed < 20; seed++) {
      let s = newGame(seed, 0);
      const got: string[] = [];
      for (let i = 0; i < 2; i++) {
        expect(scripted(s)).toBe(true);
        s = step(s, { type: 'take', box: 'soggy' });
        expect(scripted(s)).toBe(true);
        got.push(s.runs.socks.box!.items[0]!.item);
        s = step(s, { type: 'open' }, { type: 'revealDone' }, { type: 'settle', sell: [] });
      }
      expect(got).toEqual(['plain-left', 'wet-bread']);
      expect(scripted(s)).toBe(false);
    }
  });
});

describe('the right sock', () => {
  it('follows the formula and is certain on the 9,000th', () => {
    expect(rightChance(0, 'socks')).toBe(1e-7);
    expect(rightChance(499, 'socks')).toBe(1e-7);
    expect(rightChance(500, 'socks')).toBe(2e-7);
    expect(rightChance(8500, 'socks')).toBeCloseTo(2 ** 17 / 1e7, 12);
    expect(rightChance(8998, 'socks')).toBeLessThan(0.02);
    expect(rightChance(8999, 'socks')).toBe(1);
    expect(rightChance(0, 'gloves')).toBe(1e-6);
    expect(rightChance(60, 'gloves')).toBe(2e-6);
    expect(rightChance(1078, 'gloves')).toBeLessThan(0.14);
    expect(rightChance(1079, 'gloves')).toBe(1);
    expect(rightOdds(game(1, { socksFound: 1000 }))).toEqual({ p: 4e-7, oneIn: 2_500_000, found: 1000, guaranteedIn: 8000 });
    expect(rightOdds(game(1, { socksFound: 8999 }))).toMatchObject({ p: 1, oneIn: 1, guaranteedIn: 1 });
    expect(rightOdds(game(1, { socksFound: 5, rightFound: true }))).toMatchObject({ p: 0, guaranteedIn: 0 });
  });
  it('turns up as often as shown, at most once a box, always last', () => {
    // 8,500 found: 1.31% a sock. A Corporate box holds about 24, so check the box rate from the socks it really had.
    const boxes = roll('corporate', 6000, 3, game(3, { socksFound: 8500 }));
    let expected = 0;
    let variance = 0;
    for (const b of boxes) {
      const socks = b.items.filter((l) => rarityOf(l.item) === 'sock').length;
      const p = 1 - (1 - rightChance(8500, 'socks')) ** socks;
      expected += p; variance += p * (1 - p);
      const at = b.items.findIndex((l) => l.item === 'right-sock');
      expect(at).toBe(b.right ? 39 : -1);
      expect(b.offer === null).toBe(b.right);
    }
    expect(Math.abs(boxes.filter((b) => b.right).length - expected)).toBeLessThan(4 * Math.sqrt(variance));
    const singles = roll('soggy', 60_000, 4, game(4, { socksFound: 8500 }));
    const want = 60_000 * 0.71 * rightChance(8500, 'socks');
    expect(Math.abs(singles.filter((b) => b.right).length - want)).toBeLessThan(4 * Math.sqrt(want));
  });
  it('counts socks earlier in the same box', () => {
    for (const b of roll('corporate', 300, 5, game(5, { socksFound: 8990 }))) {
      const socks = b.items.filter((l) => rarityOf(l.item) === 'sock').length;
      expect(b.right).toBe(true); // 10 or more socks in 40, in every one of these
      expect(socks).toBeGreaterThanOrEqual(10);
    }
    for (const b of roll('soggy', 300, 5, game(5, { socksFound: 8999 }))) expect(b.right).toBe(rarityOf(b.items[0]!.item) === 'sock');
    for (const b of roll('soggy', 300, 5, game(5, { socksFound: 8999, rightFound: true }))) expect(b.right).toBe(false);
  });
  it('is never in a pity box', () => {
    for (const b of roll('pity', 2000, 5, game(5, { socksFound: 8999 }))) expect(b.right).toBe(false);
  });
});

describe('ideas, offers, clues and the machine', () => {
  it('an idea is in 1 of 60 boxes and each layer is 50/50', () => {
    const n = 90_000;
    const ideas = roll('soggy', n, 11).flatMap((b) => (b.idea ? [b.idea] : []));
    expect(chi2([ideas.length, n - ideas.length], [n / 60, n - n / 60])).toBeLessThan(LIMIT[1]!);
    const flips = ideas.flatMap((i) => i.survives);
    expect(flips.length).toBe(ideas.length * 9);
    const good = flips.filter(Boolean).length;
    expect(chi2([good, flips.length - good], [flips.length / 2, flips.length / 2])).toBeLessThan(LIMIT[1]!);
  });
  it('offers are 50-130%, even, and blind to the contents', () => {
    const boxes = roll('corporate', 8000, 12);
    const bins = Array<number>(8).fill(0);
    let [good, goodN, dull, dullN] = [0, 0, 0, 0];
    for (const b of boxes) {
      const x = b.offer! / 5000;
      expect(x).toBeGreaterThanOrEqual(0.5);
      expect(x).toBeLessThanOrEqual(1.3);
      bins[Math.min(7, Math.floor((x - 0.5) * 10))]!++;
      if (b.items.some((l) => rarityOf(l.item) === 'mum')) { good += x; goodN++; } else { dull += x; dullN++; }
    }
    expect(chi2(bins, bins.map(() => 1000))).toBeLessThan(LIMIT[7]!);
    expect(Math.abs(good / goodN - dull / dullN)).toBeLessThan(0.04);
    for (const b of roll('soggy', 200)) expect(b.offer).toBeNull();
  });
  it('buying and reselling loses on average, whatever perks are owned', () => {
    const s = game();
    s.setsDone = ['lost-property', 'nautical-sort-of', 'serious-business', 'nearly-there'];
    s.upgrades = ['comfy-chair'];
    const { min, max } = offerRange(s);
    expect((min + max) / 2).toBeLessThan(1);
    expect(priceOf(s, 'corporate')).toBe(4750);
  });
  it('clues are always true', () => {
    for (const type of ['soggy', 'nice', 'gamer', 'corporate', 'pity'] as const) {
      for (const b of roll(type, 400, 13, game(13, { socksFound: 8600 }))) {
        const ranks = b.items.map((l) => RARITIES.indexOf(rarityOf(l.item)));
        expect(readClue(b, 'shake').yes).toBe(Math.max(...ranks) >= 2);
        expect(readClue(b, 'sniff').yes).toBe(Math.max(...ranks) >= 3);
        expect(readClue(b, 'lick').rarity).toBe(rarityOf(b.items[b.lickIndex]!.item));
        if (b.items.length > 1) expect(b.items[b.lickIndex]!.item).not.toBe('right-sock');
      }
    }
  });
  it('the machine takes ten, gives one of the next rarity, two 10% of the time, at the lowest multiplier', () => {
    let s = game(14);
    let doubles = 0;
    const n = 6000;
    for (let i = 0; i < n; i++) {
      const fed = [...many(9, 'wet-bread', 12), loot('soup-lid', 5)];
      s = { ...s, runs: { ...s.runs, socks: { ...s.runs.socks, shelf: fed } } };
      const out = reduce(s, { type: 'trade', uids: fed.map((l) => l.uid) });
      const { got, rarity } = eventOf(out.events, 'traded')!;
      expect(rarity).toBe('slaps');
      for (const l of got) { expect(rarityOf(l.item)).toBe('slaps'); expect(l.mult).toBe(5); }
      expect(out.state.runs.socks.shelf).toEqual(got);
      if (got.length === 2) doubles++;
      s = out.state;
    }
    expect(chi2([doubles, n - doubles], [n * 0.1, n * 0.9])).toBeLessThan(LIMIT[1]!);
  });
  it('values are lint x multiplier x set perk', () => {
    const s = game();
    expect(itemValue(s, loot('wet-bread', 5))).toBe(40);
    s.setsDone = ['damp-lunch'];
    expect(itemValue(s, loot('wet-bread', 5))).toBe(44);
    expect(itemValue(s, loot('pigeon-law', 12))).toBe(30_000);
    expect(itemValue(s, loot('pigeon-law', 0, { gift: true }))).toBe(0);
  });
});
