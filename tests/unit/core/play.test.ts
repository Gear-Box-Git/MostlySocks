import { describe, expect, it } from 'vitest';
import { GLOVE_SET, ITEMS, KEEPSAKES, POPUPS, SEASON, SETS, UPGRADES } from '../../../src/content';
import {
  boxesOpened, canTake, dailyBoxes, GAMER_UPDATES, GLOVE_GIFT, nextKeepsake, updatesLeft, FANCY_PRICE, favouriteLimit, ideaPrize, isRight, itemValue, makeGift, newGame, parseSave, pityLimit,
  POPUP_GAP, rarityOf, readGift, reduce, run, serialise, shelfCap, shelfUsed, type Action, type GameState, type HeldBox, type LootItem,
} from '../../../src/core';
import { int, next, pick, seeded } from '../../../src/core/rng';
import { eventOf, freeze, game, loot, many, refusal, step } from './helpers';

const held = (items: LootItem[], extra: Partial<HeldBox> = {}): HeldBox => ({
  uid: 999_999, type: 'corporate', paid: 5000, items, right: false, lickIndex: 0, offer: null, idea: null, clues: [], ...extra,
});
const NEVER = Array<boolean>(9).fill(false);
const ALWAYS = Array<boolean>(9).fill(true);

describe('a turn', () => {
  it('makes Gamer Dennis wait for his updates, one per box, and only once', () => {
    const s = game(2, { lint: 1000 });
    s.stats.opened.soggy = GAMER_UPDATES - 1;
    expect(updatesLeft(s)).toBe(1);
    expect(refusal(s, { type: 'take', box: 'gamer' })).toBe('locked');
    s.stats.opened.nice = 1;
    expect(updatesLeft(s)).toBe(0);
    expect(refusal(s, { type: 'take', box: 'gamer' })).toBe(null);
  });
  it('acts once, however often it is pressed', () => {
    let s = game(2, { lint: 1000 });
    s.stats.opened.soggy = GAMER_UPDATES;
    const twice = (a: Action, second: string) => { s = step(s, a); expect(refusal(s, a)).toBe(second); };
    twice({ type: 'take', box: 'gamer' }, 'phase');
    expect(s.runs.socks.lint).toBe(500);
    twice({ type: 'clue', clue: 'shake' }, 'clues');
    expect(refusal(s, { type: 'clue', clue: 'lick' })).toBe('clues');
    twice({ type: 'open' }, 'phase');
    expect(s.runs.socks).toMatchObject({ phase: 'loot', revealing: true, trayFrom: 'gamer' });
    twice({ type: 'revealDone' }, 'phase');
    const all = s.runs.socks.tray.map((l) => l.uid);
    twice({ type: 'settle', sell: all }, 'phase');
    expect(s.runs.socks.tray).toEqual([]);
    s = game(2, { lint: 100 });
    s = step(s, { type: 'take', box: 'nice' });
    const { offer } = s.runs.socks.box!;
    twice({ type: 'sellUnopened' }, 'phase');
    expect(s.runs.socks.lint).toBe(offer);
  });

  it('refuses what it should', () => {
    const s = game(1, { lint: 99, shelf: many(55, 'wet-bread') });
    expect(reduce(s, { type: 'take', box: 'nice' }).events).toEqual([{ type: 'refused', reason: 'lint', need: 1 }]);
    expect(refusal({ ...s, runs: { ...s.runs, socks: { ...s.runs.socks, lint: 100 } } }, { type: 'take', box: 'nice' })).toBe('shelf-full');
    expect(refusal(s, { type: 'take', box: 'pity' })).toBe('locked');
    expect(canTake(s, 'soggy')).toBeNull();
    expect(refusal(step(s, { type: 'take', box: 'soggy' }), { type: 'sellUnopened' })).toBe('locked');
    const full = game(1, { shelf: many(50, 'wet-bread'), phase: 'loot', trayFrom: 'corporate', tray: many(40, 'soup-lid') });
    expect(reduce(full, { type: 'settle', sell: [] }).events).toEqual([{ type: 'refused', reason: 'shelf-full', need: 30 }]);
    expect(refusal(full, { type: 'settle', sell: [12345] })).toBe('not-found');
    expect(refusal(full, { type: 'settle', sell: full.runs.socks.tray.slice(0, 30).map((l) => l.uid) })).toBeNull();
  });

  it('keeps favourites safe and to half the shelf', () => {
    let s = game(1, { shelf: many(40, 'wet-bread') });
    const uids = s.runs.socks.shelf.map((l) => l.uid);
    for (let i = 0; i < favouriteLimit(s); i++) s = step(s, { type: 'favourite', uid: uids[i]!, on: true });
    expect(refusal(s, { type: 'favourite', uid: uids[35]!, on: true })).toBe('favourite');
    expect(refusal(s, { type: 'sell', uids })).toBe('favourite');
    expect(refusal(s, { type: 'trade', uids: uids.slice(0, 10) })).toBe('favourite');
  });

  it('the machine is picky', () => {
    const s = game(1, { shelf: [...many(10, 'wet-bread'), ...many(10, 'moon-deed'), ...many(10, 'bus-stop', 0, { gift: true }), loot('plain-left')] });
    const u = s.runs.socks.shelf.map((l) => l.uid);
    expect(refusal(s, { type: 'trade', uids: u.slice(0, 9) })).toBe('mixed');
    expect(refusal(s, { type: 'trade', uids: [...u.slice(0, 9), u[0]!] })).toBe('mixed');
    expect(refusal(s, { type: 'trade', uids: [...u.slice(0, 9), u[30]!] })).toBe('mixed');
    expect(refusal(s, { type: 'trade', uids: u.slice(10, 20) })).toBe('top-rarity');
    expect(refusal(s, { type: 'trade', uids: u.slice(20, 30) })).toBe('locked');
    expect(refusal(s, { type: 'trade', uids: [] })).toBe('mixed');
  });
});

describe('ideas of Dennis', () => {
  const withIdea = (survives: boolean[]) =>
    step(game(1, { phase: 'table', box: held([loot('wet-bread')], { idea: { survives } }) }), { type: 'open' }, { type: 'revealDone' }, { type: 'settle', sell: [] });
  it('waits for the loot, then pays 500 doubling to depth 10', () => {
    let s = withIdea(ALWAYS);
    expect(s.runs.socks).toMatchObject({ phase: 'idea', idea: { depth: 1, status: 'choosing' } });
    expect([1, 2, 10].map((d) => ideaPrize(s, d))).toEqual([500, 1000, 256_000]);
    for (let i = 0; i < 9; i++) s = step(s, { type: 'ideaDeeper' });
    expect(s.runs.socks.idea).toMatchObject({ depth: 10, status: 'bottom' });
    expect(s.runs.socks.lint).toBe(256_000);
    expect(s.smallDennis).toBe(true);
    expect(refusal(s, { type: 'ideaKeep' })).toBe('phase');
    s = step(s, { type: 'ideaDone' });
    expect(s.runs.socks.phase).toBe('shelf');
  });
  it('keeps once, or turns into a real sock', () => {
    const kept = step(withIdea(NEVER), { type: 'ideaKeep' });
    expect(kept.runs.socks.lint).toBe(500);
    expect(refusal(kept, { type: 'ideaKeep' })).toBe('phase');
    const s = withIdea(NEVER);
    const out = reduce(s, { type: 'ideaDeeper' });
    const e = eventOf(out.events, 'idea')!;
    expect(e).toMatchObject({ status: 'sock', prize: 0 });
    expect(out.state.runs.socks.shelf.at(-1)).toEqual(e.item);
    expect(out.state.runs.socks.socksFound).toBe(s.runs.socks.socksFound + 1);
  });
});

describe('the ending', () => {
  const right = () => held([loot('wet-bread', 8), loot('moon-deed', 8), ...many(37, 'plain-left', 8), loot('right-sock', 8)], { right: true, idea: { survives: ALWAYS } });
  it('comes last and loses nothing', () => {
    let s = game(1, { phase: 'table', box: right(), shelf: many(40, 'soup-lid') });
    s.season = { damp: 1e6, level: 50, fancy: false }; // no season socks in the way
    const out = reduce(s, { type: 'open' });
    expect(eventOf(out.events, 'opened')!.items.at(-1)!.item).toBe('right-sock');
    expect(out.state.runs.socks.rightFound).toBe(false); // no spoilers on the HUD
    expect(out.state.album['right-sock']).toBeUndefined();
    const done = reduce(out.state, { type: 'revealDone' });
    const names = done.events.map((e) => e.type).filter((t) => !['achievement', 'setDone', 'seasonLevel'].includes(t));
    expect(names).toEqual(['kept', 'sold', 'idea', 'rightSock']);
    const r = done.state.runs.socks;
    expect(r).toMatchObject({ phase: 'ending', rightFound: true, tray: [], idea: null, ideaNext: null });
    expect(r.shelf.length).toBe(60);
    expect(r.shelf.map((l) => l.item)).toContain('moon-deed');
    expect(eventOf(done.events, 'sold')).toMatchObject({ count: 19, amount: 19 * 16 });
    expect(eventOf(done.events, 'idea')).toMatchObject({ status: 'kept', prize: 500 });
    s = done.state;
    expect(refusal(s, { type: 'take', box: 'soggy' })).toBe('phase');
    s = step(s, { type: 'endingDone' });
    expect(refusal(s, { type: 'endingDone' })).toBe('phase');
    expect(s.runs.socks).toMatchObject({ phase: 'shelf', finished: true });
    s = step(s, { type: 'startGloves' });
    expect(run(s)).toMatchObject({ lint: GLOVE_GIFT, socksFound: 0, shelf: [] });
    expect(refusal(s, { type: 'startGloves' })).toBe('owned');
    for (let i = 0; i < 30; i++) {
      s = step(s, { type: 'take', box: 'soggy' }, { type: 'open' }, { type: 'revealDone' }, { type: 'settle', sell: [] });
      while (run(s).phase === 'idea') s = step(s, { type: 'ideaKeep' }, { type: 'ideaDone' });
    }
    for (const l of run(s).shelf) if (rarityOf(l.item) === 'sock' && !l.laminated) expect(l.item).toMatch(/^glove-/);
    s = step(s, { type: 'switchRun', run: 'socks' });
    expect(run(s).finished).toBe(true);
  });
  it('honours what was sold when settled directly', () => {
    const start = game(1, { phase: 'table', box: right() });
    start.season = { damp: 1e6, level: 50, fancy: false };
    const s = step(start, { type: 'open' });
    const uids = s.runs.socks.tray.slice(0, 39).map((l) => l.uid);
    expect(refusal(s, { type: 'settle', sell: s.runs.socks.tray.map((l) => l.uid) })).toBe('not-found');
    const end = step(s, { type: 'settle', sell: uids });
    expect(end.runs.socks).toMatchObject({ phase: 'ending', shelf: [] });
  });
});

describe('pity', () => {
  it('earns a box after 100 items without an Oh no, and only then', () => {
    const s = game(1, { pity: 95, phase: 'table', box: held(many(40, 'plain-left')) });
    const out = reduce(s, { type: 'open' });
    expect(eventOf(out.events, 'pityEarned')).toBeTruthy();
    expect(out.state.runs.socks).toMatchObject({ pity: 35, pityBoxes: 1 });
    const saved = reduce(game(1, { pity: 95, phase: 'table', box: held([...many(4, 'plain-left'), loot('the-tide'), ...many(35, 'plain-left')].map((l) => (l.item === 'the-tide' ? { ...l, item: 'whole-tide' } : l))) }), { type: 'open' });
    expect(saved.state.runs.socks).toMatchObject({ pity: 35, pityBoxes: 0 });
    const box = step({ ...out.state, runs: { ...out.state.runs, socks: { ...out.state.runs.socks, phase: 'shelf', tray: [], trayFrom: null, revealing: false } } }, { type: 'take', box: 'pity' });
    expect(box.runs.socks).toMatchObject({ pityBoxes: 0, box: { type: 'pity', paid: 0, offer: null } });
    expect(pityLimit({ ...s, setsDone: ['lids-and-regrets'] })).toBe(95);
  });
});

describe('progress', () => {
  it('a set perk applies the moment the set is complete', () => {
    const s = game(1, { phase: 'table', box: held([loot('sandwich-past')], { type: 'gamer' }) });
    s.album = { 'wet-bread': 1, 'warm-lettuce': 1 };
    const out = reduce(s, { type: 'open' });
    expect(eventOf(out.events, 'setDone')).toEqual({ type: 'setDone', id: 'damp-lunch' });
    expect(itemValue(out.state, loot('soup-lid', 5))).toBe(44);
  });
  it('season rewards come by themselves, and the fancy row pays back', () => {
    const s = game(1, { lint: FANCY_PRICE, phase: 'table', box: held(many(40, 'plain-left')) });
    const out = reduce(s, { type: 'open' });
    const { level } = out.state.season;
    expect(level).toBeGreaterThan(0);
    expect(out.events.filter((e) => e.type === 'seasonLevel').length).toBe(level);
    const lint = (row: 'free' | 'fancy') => SEASON.filter((l) => l.level <= level).reduce((n, l) => n + (l[row].kind === 'lint' ? l[row].amount : 0), 0);
    expect(out.state.runs.socks.lint).toBe(FANCY_PRICE + lint('free'));
    const fancy = step(out.state, { type: 'buyFancy' });
    expect(fancy.runs.socks.lint).toBe(lint('free') + lint('fancy'));
    expect(refusal(fancy, { type: 'buyFancy' })).toBe('owned');
  });
  it('upgrades cost their price, once, in order', () => {
    const s = game(1, { lint: 200_000 });
    const last = UPGRADES.find((u) => u.needs)!;
    expect(refusal(s, { type: 'upgrade', id: last.id })).toBe('needs');
    const t = step(s, { type: 'upgrade', id: last.needs! }, { type: 'upgrade', id: last.id });
    expect(refusal(t, { type: 'upgrade', id: last.id })).toBe('owned');
    expect(refusal(s, { type: 'upgrade', id: '__proto__' })).toBe('not-found');
  });
  it('pop-ups are paced by boxes', () => {
    const s = game(1, { lint: 1e6 });
    const say = (yes: boolean): Action => ({ type: 'popup', id: POPUPS[0]!.id, yes });
    expect(refusal(s, say(true))).toBe('locked');
    s.stats.opened.soggy = POPUP_GAP;
    expect(refusal(step(s, say(true)), say(true))).toBe('locked');
    expect(step(s, say(false)).runs.socks.lint).toBe(1e6);
  });
});

describe('daily and gifts', () => {
  it('daily is the same for everyone, five a day, each once', () => {
    expect(dailyBoxes('2026-03-01')).toEqual(dailyBoxes('2026-03-01'));
    expect(dailyBoxes('2026-03-01')).not.toEqual(dailyBoxes('2026-03-02'));
    expect(dailyBoxes('2026-03-01').length).toBe(10);
    const open = (index: number, date = '2026-03-02'): Action => ({ type: 'dailyOpen', date, index });
    let s = game(1);
    const out = reduce(s, open(3));
    expect(eventOf(out.events, 'daily')!.items.map((l) => l.item)).toEqual(dailyBoxes('2026-03-02')[3]!.items);
    s = out.state;
    for (const a of [open(3), open(10), open(-1), open(0.5), open(1, '2026-03-01'), open(1, '2026-02-30'), open(1, 'x')]) expect(refusal(s, a)).toBe('daily');
    s = step(s, open(0), open(1), open(2), open(4));
    expect(s.daily!.done).toBe(true);
    expect(refusal(s, open(5))).toBe('daily');
    expect(refusal(s, open(5, '2026-03-03'))).toBeNull();
    const full = reduce(game(1, { shelf: many(60, 'wet-bread') }), open(3));
    expect(eventOf(full.events, 'sold')!.count).toBe(1);
  });
  it('gift codes survive being pasted badly, once', () => {
    for (const { id } of ITEMS) expect(readGift(makeGift(id, 'Sam'))).toMatchObject({ ok: true, item: id, from: 'Sam' });
    const code = makeGift('wet-bread', 'Zoë <b>x</b>\n', 'K7F2A');
    expect(code).toContain('Wet Bread');
    const messy = `Hi!!\n> ${code.toLowerCase().replace('-wet', '\n - wet').replace(/-/g, '–')}\n> Sent from my phone`;
    expect(readGift(messy)).toMatchObject({ ok: true, item: 'wet-bread' });
    let s = step(game(1), { type: 'redeem', code: messy });
    const item = s.runs.socks.shelf.at(-1)!;
    expect(item).toMatchObject({ gift: true, mult: 0 });
    expect(refusal(s, { type: 'redeem', code })).toBe('code-used');
    s = step(s, { type: 'sell', uids: [item.uid] });
    expect(s.runs.socks.lint).toBe(0);
  });
  it('bad codes are refused safely', () => {
    const good = makeGift('wet-bread', '', 'K7F2A');
    const evil = ['', '   ', 'SOCKS-', 'SOCKS-__PROTO__-K7F2A-AAAA', 'SOCKS-RIGHT-SOCK-K7F2A-AAAA', good.replace('BREAD', 'BREAM'), good.slice(0, -1),
      good.replace('K7F2A', 'K7F2B'), 'SOCKS-'.repeat(300), 'x'.repeat(1e6), '\u0000\uffff', null, 7, {}] as string[];
    for (const code of evil) {
      expect(readGift(code).ok).toBe(false);
      expect(refusal(game(1), { type: 'redeem', code })).toBe('code');
    }
    expect(() => makeGift('right-sock')).toThrow();
  });
});

describe('anything a player might do', () => {
  /** A random action, mostly sensible, sometimes nonsense. */
  function anything(s: GameState, r: ReturnType<typeof seeded>): Action {
    const me = run(s);
    const some = (l: readonly LootItem[], p: number) => l.filter(() => next(r) < p).map((x) => x.uid);
    const flow: Action[] = {
      shelf: [{ type: 'take', box: pick(r, ['soggy', 'nice', 'gamer', 'corporate', 'pity'] as const) }] as Action[],
      table: [{ type: 'open' }, { type: 'clue', clue: pick(r, ['shake', 'sniff', 'lick'] as const) }, { type: 'sellUnopened' }] as Action[],
      loot: [{ type: 'revealDone' }, { type: 'settle', sell: some(me.tray, 0.7) }, { type: 'settle', sell: me.tray.filter((l) => !l.fav && !isRight(l.item)).map((l) => l.uid) }] as Action[],
      idea: [{ type: 'ideaDeeper' }, { type: 'ideaKeep' }, { type: 'ideaDone' }] as Action[],
      ending: [{ type: 'endingDone' }] as Action[],
    }[me.phase];
    if (next(r) < 0.65) return pick(r, flow);
    const kind = rarityOf(me.shelf.length ? pick(r, me.shelf).item : 'wet-bread');
    return pick<Action>(r, [
      { type: 'take', box: 'corporate' }, { type: 'open' }, { type: 'revealDone' }, { type: 'ideaKeep' }, { type: 'endingDone' }, { type: 'startGloves' },
      { type: 'sell', uids: some(me.shelf, 0.4) }, { type: 'sell', uids: me.shelf.filter((l) => !l.fav).map((l) => l.uid) }, { type: 'sell', uids: [1] },
      { type: 'favourite', uid: pick(r, [...me.shelf, ...me.tray, { uid: 0 }]).uid, on: next(r) < 0.7 },
      { type: 'trade', uids: me.shelf.filter((l) => rarityOf(l.item) === kind && !l.fav).slice(0, 10).map((l) => l.uid) },
      { type: 'upgrade', id: pick(r, UPGRADES).id }, { type: 'keepsake', id: pick(r, KEEPSAKES).id }, { type: 'buyFancy' }, { type: 'popup', id: pick(r, POPUPS).id, yes: next(r) < 0.5 },
      { type: 'dailyOpen', date: `2026-01-${10 + int(r, 15)}`, index: int(r, 11) }, { type: 'redeem', code: makeGift(pick(r, ITEMS).id, '', `K7F${2 + int(r, 8)}A`) },
      { type: 'switchRun', run: next(r) < 0.7 ? 'gloves' : 'socks' }, { type: 'poke' }, { type: 'tick', ms: 1000 },
      { type: 'nonsense' } as unknown as Action, { type: 'take', box: '__proto__' } as unknown as Action,
    ]);
  }
  const everything = (s: GameState) => [s.runs.socks, s.runs.gloves].flatMap((r) => (r ? [...r.shelf, ...r.tray, ...(r.box?.items ?? [])] : []));

  it('never breaks the rules (12 players, 24,000 actions)', () => {
    const reached = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) {
      const r = seeded(`fuzz ${seed}`);
      let s = newGame(seed, 0);
      s.runs.socks.lint = seed % 3 ? 50_000 : 0;
      if (seed % 2) s.runs.socks.socksFound = 8700; // near the end, so endings and gloves are covered too
      let opened = boxesOpened(s);
      for (let i = 0; i < 2000; i++) {
        freeze(s); // the reducer must not touch what it was given
        const before = s;
        const a = anything(s, r);
        const { state, events } = reduce(s, a);
        reached.add(run(state).phase);
        if (events[0]?.type === 'refused') { expect(state).toBe(before); continue; }
        s = state;
        const me = run(s);
        const all = everything(s);
        const uids = new Set(all.map((l) => l.uid));
        // Plain ifs, because expect() a million times is slow.
        const wrong: string[] = [];
        for (const x of [s.runs.socks, s.runs.gloves]) if (x && !(Number.isSafeInteger(x.lint) && x.lint >= 0)) wrong.push('lint');
        if (uids.size !== all.length) wrong.push('duplicate uid');
        if (all.some((l) => l.uid >= s.nextUid)) wrong.push('uid from the future');
        if ((me.phase === 'table') !== (me.box !== null) || (me.phase === 'loot') !== (me.tray.length > 0) || (me.phase === 'idea') !== (me.idea !== null)) wrong.push('phase');
        if (boxesOpened(s) - opened > 1) wrong.push('two boxes');
        opened = boxesOpened(s);
        // Nothing vanishes unless it was sold, traded, or was in a box sold unopened. Favourites never do.
        const gone = everything(before).filter((l) => !uids.has(l.uid) && !isRight(l.item));
        const sold = events.reduce((n, e) => n + (e.type === 'sold' ? e.count : 0), 0);
        const allowed = a.type === 'trade' ? 10 : a.type === 'sellUnopened' ? before.runs[s.run]!.box!.items.length : sold;
        const newSold = a.type === 'dailyOpen' || a.type === 'ideaDeeper' ? sold : 0;
        if (gone.length !== allowed - newSold) wrong.push(`lost ${gone.length}, not ${allowed}`);
        if (gone.some((l) => l.fav)) wrong.push('favourite lost');
        if (a.type !== 'favourite' && all.filter((l) => l.fav).length !== everything(before).filter((l) => l.fav).length) wrong.push('favourite changed');
        for (const l of all) if (!isRight(l.item) && l.item !== me.box?.items.find((b) => b.uid === l.uid)?.item && !s.album[l.item]) wrong.push('album');
        if (shelfUsed(s) > shelfCap(s) + SEASON.length * 2 + 40) wrong.push('shelf');
        if (wrong.length) throw new Error(`seed ${seed}, step ${i}, ${JSON.stringify(a).slice(0, 200)}: ${wrong.join(', ')}`);

        if (i % 40 === 0) { // reload, then the future is the same
          const loaded = parseSave(serialise(s));
          if (!loaded.ok) throw new Error(loaded.reason);
          expect(loaded.state).toEqual(s);
          // and a Soggy box is always reachable
          let t = s;
          for (let n = 0; n < 30 && !(run(t).phase === 'table' && run(t).box!.type === 'soggy'); n++) {
            const p = run(t);
            const fav = p.tray.filter((l) => l.fav);
            t = step(t, p.phase === 'shelf' ? { type: 'take', box: 'soggy' } : p.phase === 'table' ? { type: 'open' } : p.phase === 'ending' ? { type: 'endingDone' }
              : p.phase === 'idea' ? (p.idea!.status === 'choosing' ? { type: 'ideaKeep' } : { type: 'ideaDone' })
                : p.revealing ? { type: 'revealDone' } : fav.length ? { type: 'favourite', uid: fav[0]!.uid, on: false } : { type: 'settle', sell: p.tray.map((l) => l.uid) });
          }
          expect(run(t).box?.type).toBe('soggy');
        }
      }
    }
    expect([...reached].sort()).toEqual(['ending', 'idea', 'loot', 'shelf', 'table']);
  }, 60_000);
  it('content lines up: every set, season and pop-up item exists', () => {
    const ids = new Set(ITEMS.map((i) => i.id));
    for (const x of SETS) for (const i of x.items) expect(ids).toContain(i);
    for (const l of SEASON) for (const x of [l.free, l.fancy]) if (x.kind === 'sock') expect(rarityOf(x.item)).toBe('sock');
    for (const p of POPUPS) if (p.gives.kind === 'sock') expect(ids).toContain(p.gives.item);
  });
});

describe('presents for Dennis', () => {
  const rich = (upgrades: number) => { const s = game(1, { lint: 1e6 }); s.upgrades = UPGRADES.slice(0, upgrades).map((u) => u.id); return s; };
  const [one, two] = KEEPSAKES;
  it('wait for ten upgrades, then come one after another', () => {
    expect(nextKeepsake(rich(9))).toBeNull();
    expect(refusal(rich(9), { type: 'keepsake', id: one!.id })).toBe('needs');
    let s = rich(10);
    expect(refusal(s, { type: 'keepsake', id: two!.id })).toBe('needs');
    expect(refusal(s, { type: 'keepsake', id: 'yacht' })).toBe('not-found');
    s = step(s, { type: 'keepsake', id: one!.id });
    expect(s.runs.socks.lint).toBe(1e6 - one!.price);
    expect(refusal(s, { type: 'keepsake', id: one!.id })).toBe('owned');
    for (const k of KEEPSAKES.slice(1)) s = step(s, { type: 'keepsake', id: k.id });
    expect(s.keepsakes).toEqual(KEEPSAKES.map((k) => k.id));
    expect(nextKeepsake(s)).toBeNull();
    expect(reduce(game(1), { type: 'keepsake', id: one!.id }).state.keepsakes).toEqual([]);
  });
  it('are refused when lint is short', () => {
    const s = rich(10); s.runs.socks.lint = one!.price - 1;
    expect(reduce(s, { type: 'keepsake', id: one!.id }).events).toEqual([{ type: 'refused', reason: 'lint', need: 1 }]);
  });
  it('change nothing but the room: same odds, prices, space and box', () => {
    const a = rich(10), b = { ...rich(10), keepsakes: KEEPSAKES.map((k) => k.id) };
    expect([shelfCap(b), pityLimit(b), ideaPrize(b, 3), itemValue(b, loot('wet-bread', 5))]).toEqual([shelfCap(a), pityLimit(a), ideaPrize(a, 3), itemValue(a, loot('wet-bread', 5))]);
    const take = (s: GameState) => step(s, { type: 'take', box: 'corporate' }).runs.socks;
    expect(take(b)).toEqual(take(a));
  });
});

describe('the start of Mostly Gloves', () => {
  const begin = () => { const s = game(1, { rightFound: true, finished: true }); return step(s, { type: 'startGloves' }); };
  it('has a gift of lint that does not count as earned', () => {
    const s = begin();
    expect(run(s).lint).toBe(GLOVE_GIFT);
    expect(canTake(s, 'corporate')).toBeNull();
    expect(s.stats.lintEarned).toBe(0);
  });
  it('announces the sixteen gloves once, and leaves the twelve sets alone', () => {
    const s = begin();
    for (const id of GLOVE_SET.items) s.album[id] = 1;
    const out = reduce(s, { type: 'poke' });
    expect(out.events).toContainEqual({ type: 'setDone', id: GLOVE_SET.id });
    expect(out.state.setsDone).toEqual([]);
    expect(reduce(out.state, { type: 'poke' }).events).toEqual([]);
  });
});
