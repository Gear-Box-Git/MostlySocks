import { describe, expect, it } from 'vitest';
import { GLOVES, ITEMS, SETS } from '../../../src/content';
import {
  boxesOpened, dailyBoxes, duplicates, glovesOut, kindsNote, newGame, nextGoal, nextStep, passedOver, poolNow, RARITIES, rarityOf, reduce, rightOdds, roomReady, run, shelfCap, shelfUsed, usualSell,
  type GameState, type LootItem, type RunState, type ShelfBoxId,
} from '../../../src/core';
import { makeBox } from '../../../src/core/box';
import { LATER } from '../../../src/core/later';
import { game, loot, many, step } from './helpers';

const MET = ['box-nice', 'box-gamer', 'box-corporate'];
const at = (from: RunState['trayFrom'], tray: LootItem[], patch: Partial<RunState> = {}, seen = MET): GameState => ({ ...game(1, { phase: 'loot', tray, trayFrom: from, ...patch }), seen });
const done = (s: GameState) => { s.stats.opened.gamer = 1; return s; };
const isNew = (s: GameState) => new Set(run(s).tray.filter((l) => (s.album[l.item] ?? 0) <= 1).map((l) => l.uid));
const all = (s: GameState) => new Set(run(s).tray.map((l) => l.uid));

describe('the bright button', () => {
  it('goes back to a paid box as soon as there is lint for one, whatever came in between', () => {
    for (const from of ['soggy', 'pity', 'nice'] as const) {
      const s = at(from, [loot('plain-left')], { lint: 120 });
      expect(nextStep(s, all(s))).toEqual({ do: 'take', box: 'nice' });
    }
    const poor = at('nice', [loot('argyle-left')], { lint: 60 });
    expect(nextStep(poor, all(poor))).toEqual({ do: 'take', box: 'soggy', short: { lint: 38, price: 100 } });
  });
  it('moves up to a dearer box, but not for somebody who chose the cheaper one', () => {
    const up = done(at('nice', [loot('plain-left')], { lint: 5400 })); // came in on Nice with Corporate already payable: a choice
    expect(passedOver(up)).toEqual(['corporate', 'gamer']);
    expect(nextStep(up, all(up), passedOver(up)).box).toBe('nice');
    const won = done(at('nice', [loot('pigeon-law', 12)], { lint: 350 }));
    expect(passedOver(won)).toEqual([]);
    expect(nextStep(won, all(won)).box).toBe('corporate');
    const free = done(at('soggy', [loot('plain-left')], { lint: 5400 }));
    expect(nextStep(free, all(free)).box).toBe('corporate');
  });
  it('a sale that pays for a wrapped box is the way on, and mums and favourites are never that sale', () => {
    const s = at('soggy', [loot('other-dennis')], { lint: 62 }, []);
    const sell = new Set(usualSell(s, new Set())); expect(sell.size).toBe(1);
    expect(nextStep(s, sell)).toEqual({ do: 'unwrap', box: 'nice' });
    expect(usualSell({ ...s, seen: MET }, isNew(s))).toEqual([]);
    expect(usualSell({ ...s, seen: MET, album: { 'other-dennis': 2 } }, isNew({ ...s, album: { 'other-dennis': 2 } }))).toHaveLength(1); // a spare
    expect(usualSell(at('soggy', [loot('pigeon-law')], { lint: 62 }, []), new Set())).toEqual([]);
    expect(usualSell(at('soggy', [loot('other-dennis', 1, { fav: true })], { lint: 62 }, []), new Set())).toEqual([]);
  });
  it('on the way up, a sale that pays for a dearer box is worth more than the shelf', () => {
    const s = at('nice', [loot('other-dennis', 12)], { lint: 60 }, ['box-nice']); s.stats.opened.gamer = 1;
    expect(nextStep(s, new Set(usualSell(s, isNew(s))))).toEqual({ do: 'take', box: 'gamer' });
    expect(usualSell({ ...s, seen: MET }, isNew(s))).toEqual([]);
  });
  it('Gamer Dennis is not offered while he installs updates', () => {
    const s = at('soggy', [loot('plain-left')], { lint: 700 }); expect(nextStep(s, all(s)).box).toBe('nice');
  });
  it('a pity box goes first, and a full shelf is said out loud', () => {
    expect(nextStep(at('soggy', [loot('plain-left')], { lint: 700, pityBoxes: 1 }), new Set()).do).toBe('pity');
    const s = at('soggy', [loot('plain-left')], { lint: 700, shelf: many(58, 'plain-left') });
    expect(nextStep(s, all(s))).toEqual({ do: 'tidy', box: 'soggy', full: { price: 100 } });
  });
  it('keeping new things leaves room to buy the next box', () => {
    const s = at('gamer', ['wet-bread', 'argyle-left', 'other-dennis'].map((i) => loot(i)), { shelf: many(53, 'plain-left') });
    expect(usualSell(s, isNew(s))).toHaveLength(2);
  });

  it('pressing nothing else climbs from the first sock to Corporate, and never sits on the free box with money in hand', () => {
    const boxes: number[] = [];
    for (let seed = 1; seed <= 40; seed++) {
      let s = newGame(seed, 0); let passed: ShelfBoxId[] = []; let want: ShelfBoxId | 'pity' = 'soggy'; let idle = 0;
      while (!s.stats.opened.corporate && boxesOpened(s) < 1500) {
        s = step(s, { type: 'take', box: want }, { type: 'open' }, { type: 'revealDone' });
        const { trayFrom } = run(s); if (trayFrom && trayFrom !== 'soggy' && trayFrom !== 'pity') passed = passedOver(s);
        const sell = new Set(usualSell(s, isNew(s))); const next = nextStep(s, sell, passed);
        s = step(s, { type: 'settle', sell: [...sell] });
        while (run(s).phase === 'idea') s = step(s, run(s).idea!.status === 'choosing' ? { type: 'ideaKeep' } : { type: 'ideaDone' });
        // The shelf unwraps it and puts the button on it.
        if (next.do === 'unwrap') s = step(s, { type: 'seen', key: `box-${next.box}` });
        // Sent to the album to clear some shelf: they sell the spares there.
        if (next.do === 'tidy') s = step(s, { type: 'sell', uids: duplicates(s) });
        want = next.do === 'pity' ? 'pity' : next.box;
        idle = want === 'soggy' && next.do === 'take' && run(s).lint >= 100 ? idle + 1 : 0;
        expect(idle, `seed ${seed}, box ${boxesOpened(s)}, lint ${run(s).lint}, shelf ${shelfUsed(s)}, ${JSON.stringify(next)}`).toBeLessThan(2); // an Idea can pay out after the choice was made
        expect(shelfUsed(s)).toBeLessThanOrEqual(shelfCap(s));
      }
      expect(s.stats.opened.nice, `seed ${seed}`).toBeGreaterThan(0); expect(s.stats.opened.corporate, `seed ${seed}`).toBe(1);
      boxes.push(boxesOpened(s));
    }
    boxes.sort((a, b) => a - b); expect(boxes[20]).toBeLessThan(450);
  });
});

describe('goals that say all of it', () => {
  it('Gamer Dennis needs lint and boxes', () => {
    const s = game(1, { lint: 454 }); s.stats.opened.soggy = 30;
    expect(nextGoal(s).find((g) => g.kind === 'box')).toMatchObject({ id: 'gamer', unit: 'boxes', left: 40, text: 'Gamer Dennis: 46 lint and 40 boxes' });
    s.stats.opened.soggy = 69; s.runs.socks.lint = 200;
    expect(nextGoal(s).find((g) => g.kind === 'box')).toMatchObject({ unit: 'lint', left: 300, text: 'Gamer Dennis: 300 lint and 1 box' });
  });
  it('a present for Dennis counts once', () => {
    const s = game(1, { lint: 0 }); s.upgrades = Array.from({ length: 10 }, (_, i) => `u${i}`);
    const before = roomReady({ ...s, runs: { ...s.runs, socks: { ...s.runs.socks, lint: 1e9 } } });
    const without = roomReady({ ...s, upgrades: [], runs: { ...s.runs, socks: { ...s.runs.socks, lint: 1e9 } } });
    expect(before - without).toBe(1);
    expect(new Set(nextGoal(s).map((g) => g.kind)).size).toBe(nextGoal(s).length);
  });
});

describe('things that turn up later', () => {
  const ids = (s: GameState) => RARITIES.flatMap((r) => poolNow(s, r).map((i) => i.id));
  const found = (n: number) => game(1, { socksFound: n });
  it('start at 70 of the 122 and are all here by 4,680 left socks', () => {
    expect([0, 89, 90, 900, 4679, 4680].map((n) => ids(found(n)).length)).toEqual([70, 70, 71, 80, 121, 122]);
    expect(new Set(LATER).size).toBe(52); expect(LATER.every((i) => ITEMS.some((x) => x.id === i))).toBe(true);
    for (const n of [0, 900, 2000, 4000]) expect(ids(found(n + 90))).toEqual(expect.arrayContaining(ids(found(n)))); // nothing leaves
    expect(SETS[0]!.items.every((i) => ids(found(0)).includes(i))).toBe(true);
  });
  it('never take away what an older save has met, nor hold anything back once the right sock is found', () => {
    const s = found(0); s.album = { 'nearly-left': 1, 'sun-spare': 2 };
    expect(ids(s)).toEqual(expect.arrayContaining(['nearly-left', 'sun-spare'])); expect(ids(s)).toHaveLength(72);
    expect(ids(game(1, { rightFound: true }))).toHaveLength(122);
  });
  it('leave every rarity and every roll where it was', () => {
    const early = found(0), late = found(0); late.album = Object.fromEntries(ITEMS.map((i) => [i.id, 1]));
    for (let i = 0; i < 60; i++) {
      const a = makeBox(early, 'corporate'), b = makeBox(late, 'corporate');
      expect(a.items.map((l) => rarityOf(l.item))).toEqual(b.items.map((l) => rarityOf(l.item)));
      expect({ ...a, items: 0 }).toEqual({ ...b, items: 0 });
      expect(a.items.some((l) => LATER.includes(l.item))).toBe(false);
    }
    expect(early.rng).toEqual(late.rng);
  });
  it('the machine follows the same rule, a set waiting for one is no goal, and the Odds page says so', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const s = game(seed, { shelf: many(10, 'plain-left') }); const t = reduce(s, { type: 'trade', uids: s.runs.socks.shelf.map((l) => l.uid) }).state;
      expect(run(t).shelf.some((l) => LATER.includes(l.item))).toBe(false);
    }
    const s = found(0); s.album = Object.fromEntries(['tiny-trophy', 'map-of-here', 'cold-chip', 'perfect-biscuit'].map((i) => [i, 1])); // all but the very last thing
    expect(nextGoal(s).some((g) => g.kind === 'set')).toBe(false);
    expect(nextGoal({ ...s, runs: { ...s.runs, socks: { ...s.runs.socks, socksFound: 4680 } } }).some((g) => g.id === 'nearly-there')).toBe(true);
    expect(kindsNote(found(100))).toContain('71 of the 122 things are about so far. The rest arrive one at a time as you find left socks, the next at 180 and the last at 4,680.');
    expect(kindsNote(found(5000))).toBe('Within a rarity, everything that can turn up is equally likely.');
  });
});

describe('Mostly Gloves', () => {
  const gloves = (found: number): GameState => {
    const s = game(3); return { ...s, run: 'gloves', runs: { ...s.runs, gloves: { ...structuredClone(s.runs.socks), socksFound: found, rightFound: true } } };
  };
  it('brings designs in one by one, without moving a single rarity', () => {
    expect([0, 59, 60, 599, 600, 1079].map((n) => glovesOut(gloves(n)))).toEqual([6, 6, 7, 15, 16, 16]);
    const early = gloves(0), late = gloves(900); const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const a = makeBox(early, 'corporate'), b = makeBox(late, 'corporate');
      expect(a.items.map((l) => rarityOf(l.item))).toEqual(b.items.map((l) => rarityOf(l.item)));
      for (const l of a.items) if (rarityOf(l.item) === 'sock') seen.add(l.item);
    }
    expect([...seen].sort()).toEqual(GLOVES.slice(0, 6).map((g) => g.id).sort());
    expect(early.rng).toEqual(late.rng);
  });
  it('daily socks count in the socks run and not in the gloves run', () => {
    const date = '2026-12-29'; const index = dailyBoxes(date).findIndex((b) => b.items.some((i) => rarityOf(i) === 'sock'));
    const open = (s: GameState) => reduce({ ...s, runs: { ...s.runs, socks: { ...s.runs.socks, rightFound: false } } }, { type: 'dailyOpen', date, index }).state;
    expect(run(open(game(1))).socksFound).toBe(1);
    const g = open(gloves(59)); expect(run(g).socksFound).toBe(59); expect(rightOdds(g).found).toBe(59); expect(run(g).shelf).toHaveLength(1);
  });
});
