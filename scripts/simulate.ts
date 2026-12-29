/**
 * A headless player, for checking the economy: `npm run sim [runs]`.
 *
 * Assumed human time, in seconds, before any browsing. These are guesses about people, not levers for hitting a target:
 *   choose a box 1.5 | one clue 3 (first eight boxes always, then 25% of free boxes and 30-70% of paid ones) | raccoon 2
 *   reveal: single 7, ten 18, forty 35. 70% of that is animation, which reveal upgrades shorten. The rest is reading.
 *   settle: single 2, ten 5, forty 9. The laundry basket halves it.
 *   machine: 14 a go, 6 with the bigger funnel | an Idea: 5 a layer | shop pop-up 6 | buying an upgrade 10
 *   teaching: first box +25, second +15, first of each new box, and the first go of the machine, +20
 *   browsing album, upgrades and shop: 15% on top of everything
 * Each player also has a pace (x0.8 to x1.25) and may or may not save Oh no items for the machine once Corporate is in reach.
 *
 * How they play: the dearest box they can pay for. After a bad sniff the raccoon can have it if he offers enough, which is
 * anywhere from 80% to 115% of the price depending on the player. (80% is close to the best play, 115% is wanting a profit.)
 * Until the first Corporate box they are saving up, so they sell all but the 10-40% of loot they grow fond of. After that
 * they keep whatever is new, and sell from the shelf when that pays for the next Corporate box. The spread matters: played sharply, Corporate comes in half the time it takes a hoarder.
  *
 * Shopping: half of them buy whichever is cheaper of the next upgrade and the next present for Dennis. The other half finish the
 * room first. A present costs 20 seconds, because he
 * says something and people stop to read it.
 * Then Mostly Gloves, played by the same person with the same habits, timed from the first glove box to the glove ending.
 */
import { KEEPSAKES, UPGRADES } from '../src/content';
import {
  boxesOpened, canTake, duplicates, feedPick, has, itemValue, newGame, nextKeepsake, popupNow, priceOf, rarityOf, reduce, revealSpeed, run,
  scripted, sellAllButNew, shelfCap, shelfUsed, type Action, type GameState, type ShelfBoxId,
} from '../src/core';
import { next, seeded } from '../src/core/rng';

interface Result { saver: boolean; marks: Record<string, number>; boxes: number; items: number; minutes: number; lint: number; level: number; idle: number; socks: number; left: number; gloves: number; gloveBoxes: number; lefts: number }
const REVEAL = { soggy: 7, nice: 7, pity: 7, daily: 7, gamer: 18, corporate: 35 };
const SETTLE = { soggy: 2, nice: 2, pity: 2, daily: 2, gamer: 5, corporate: 9 };

export function play(seed: number, opts: { only?: ShelfBoxId; tapper?: boolean; maxMinutes?: number } = {}): Result {
  let s: GameState = newGame(seed, 0);
  const r = seeded(`player ${seed}`);
  const pace = 0.8 + 0.45 * next(r);
  const saver = next(r) < 0.5;
  const minOffer = 0.8 + 0.35 * next(r);
  const curious = 0.3 + 0.4 * next(r);
  const fond = 0.1 + 0.3 * next(r);
  const roomFirst = next(r) < 0.5;
  const marks: Record<string, number> = {};
  let t = 0;
  const spend = (sec: number) => { t += opts.tapper ? sec : sec * pace * 1.15; };
  const mark = (k: string) => { marks[k] ??= t / 60; };
  const does = (a: Action) => {
    const out = reduce(s, a);
    if (out.events[0]?.type === 'refused') throw new Error(`refused ${JSON.stringify(a)}: ${out.events[0].reason}`);
    s = out.state;
    return out.events;
  };
  const seen = new Set<string>();
  const first = (k: string, sec: number) => { if (!seen.has(k)) { seen.add(k); if (!opts.tapper) spend(sec); } };

  let end: Pick<Result, 'boxes' | 'items' | 'lint' | 'level' | 'idle' | 'socks' | 'left'> | undefined;
  let gloves = NaN, gloveBoxes = NaN, lefts = NaN;

  while (t < (opts.maxMinutes ?? 1500) * 60) {
    // ---- shop. Before Corporate, saving for the next box comes first, so an upgrade is bought when it costs at most a third
    // of the lint in hand. After that, whenever two more Corporate boxes are still covered.
    if (!opts.only) {
      for (;;) {
        const u = UPGRADES.find((x) => !s.upgrades.includes(x.id) && (!x.needs || s.upgrades.includes(x.needs)));
        const k = nextKeepsake(s);
        const buy = u && k ? (k.price < u.price && !roomFirst ? k : u) : u ?? k;
        const { lint } = run(s);
        if (!buy || !(seen.has('corporate') ? lint >= buy.price + 2 * priceOf(s, 'corporate') : lint >= buy.price * 3)) break;
        if (buy === k) { does({ type: 'keepsake', id: buy.id }); spend(20); mark(`for:${buy.id}`); }
        else { does({ type: 'upgrade', id: buy.id }); spend(10); mark(`up:${buy.id}`); }
      }
      const p = popupNow(s);
      if (p) { does({ type: 'popup', id: p.id, yes: p.price <= run(s).lint * 0.05 && next(r) < 0.6 }); spend(6); }
    }
    // ---- machine and shelf tidying
    if (!opts.only) {
      if (saver) {
        for (let uids = feedPick(s, 'ohno'); uids.length; uids = feedPick(s, 'ohno')) { first('machine', 20); does({ type: 'trade', uids }); spend(has(s, 'bulkFeed') ? 6 : 14); }
      }
      if (shelfUsed(s) > shelfCap(s) * 0.8) {
        const extra = new Set(duplicates(s));
        let uids = run(s).shelf.filter((l) => extra.has(l.uid) && !(saver && rarityOf(l.item) === 'ohno')).map((l) => l.uid);
        // The album remembers, so the least valuable half can go.
        if (!uids.length) uids = [...run(s).shelf].sort((a, b) => itemValue(s, a) - itemValue(s, b)).slice(0, 30).map((l) => l.uid);
        does({ type: 'sell', uids }); spend(has(s, 'bulkSell') ? 3 : 10);
      }
    }
    // ---- short of the next Corporate box? Sell from the shelf, dearest first, if that covers it.
    if (!opts.only && seen.has('corporate') && run(s).lint < priceOf(s, 'corporate')) {
      let lack = priceOf(s, 'corporate') - run(s).lint;
      const uids: number[] = [];
      for (const l of [...run(s).shelf].sort((a, b) => itemValue(s, b) - itemValue(s, a))) {
        if (lack <= 0) break;
        if (saver && rarityOf(l.item) === 'ohno') continue;
        uids.push(l.uid); lack -= itemValue(s, l);
      }
      if (uids.length && lack <= 0) { does({ type: 'sell', uids }); spend(8); }
    }
    // ---- choose the best box in reach
    for (const b of ['nice', 'gamer', 'corporate'] as const) if (run(s).lint >= priceOf(s, b)) mark(`afford:${b}`);
    const want = opts.only ?? (run(s).pityBoxes ? 'pity' : (['corporate', 'gamer', 'nice'] as const).find((b) => canTake(s, b) === null) ?? 'soggy');
    const lesson = scripted(s);
    does({ type: 'take', box: want });
    mark(want);
    spend(opts.tapper ? 0.3 : 1.5);
    if (lesson) first(`lesson${s.stats.opened.soggy}`, s.stats.opened.soggy ? 15 : 25);
    else first(want, 20);

    // ---- one clue, maybe, and the raccoon
    const box = run(s).box!;
    let sold = false;
    if (!opts.tapper && (boxesOpened(s) < 8 || next(r) < (box.paid ? curious : 0.25))) {
      const kind = box.paid ? 'sniff' : 'shake';
      const [e] = does({ type: 'clue', clue: kind });
      spend(3);
      if (box.offer && box.offer >= box.paid * minOffer && e?.type === 'clued' && !e.result.yes) {
        spend(2); does({ type: 'sellUnopened' }); sold = true;
      }
    }
    if (sold) continue;
    does({ type: 'open' });
    spend(opts.tapper ? 1 : REVEAL[want] * (0.3 + 0.7 / revealSpeed(s)));
    does({ type: 'revealDone' });
    if (run(s).phase === 'ending') {
      if (s.run === 'gloves') { gloves = t / 60 - marks.ending!; gloveBoxes = boxesOpened(s) - end!.boxes; lefts = run(s).socksFound; break; }
      mark('ending');
      end = {
        boxes: boxesOpened(s), items: Object.values(s.stats.found).reduce((a, b) => a + b, 0), lint: s.stats.lintEarned, level: s.season.level,
        idle: run(s).lint, socks: run(s).socksFound, left: UPGRADES.length + KEEPSAKES.length - s.upgrades.length - s.keepsakes.length,
      };
      if (opts.only) break;
      does({ type: 'endingDone' }); does({ type: 'startGloves' });
      continue;
    }
    const { tray } = run(s);
    let sell: number[];
    if (opts.only) sell = tray.map((l) => l.uid);
    else if (!seen.has('corporate')) sell = tray.filter(() => next(r) > fond).map((l) => l.uid);
    else {
      const room = shelfUsed(s) + tray.length < shelfCap(s);
      const saved = new Set(saver && room ? tray.filter((l) => rarityOf(l.item) === 'ohno').map((l) => l.uid) : []);
      sell = sellAllButNew(s).filter((u) => !saved.has(u));
    }
    does({ type: 'settle', sell });
    spend(opts.tapper ? 0.3 : SETTLE[want] * (has(s, 'autoSort') ? 0.5 : 1));
    while (run(s).phase === 'idea') {
      const i = run(s).idea!;
      if (i.status !== 'choosing') does({ type: 'ideaDone' });
      else does({ type: i.depth < 3 && next(r) < 0.6 ? 'ideaDeeper' : 'ideaKeep' });
      spend(opts.tapper ? 0.3 : 5);
    }
  }
  const now = { boxes: boxesOpened(s), items: Object.values(s.stats.found).reduce((a, b) => a + b, 0), lint: s.stats.lintEarned, level: s.season.level, idle: run(s).lint, socks: run(s).socksFound, left: 0 };
  return { saver, marks, minutes: marks.ending ?? t / 60, gloves, gloveBoxes, lefts, ...(end ?? now) };
}

const at = (xs: number[], q: number) => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(q * xs.length))] ?? NaN;
const f = (n: number) => n.toFixed(n < 100 ? 1 : 0).padStart(8);

if (process.argv[1]?.endsWith('simulate.ts')) {
  const runs = Number(process.argv[2]) || 300;
  const all = Array.from({ length: runs }, (_, i) => play(i + 1));
  const row = (name: string, xs: number[]) => console.log(name.padEnd(24), f(at(xs, 0.1)), f(at(xs, 0.5)), f(at(xs, 0.9)), `${Math.round((xs.length / runs) * 100)}%`.padStart(6));
  console.log(`${runs} players, minutes`.padEnd(24), '     p10   median      p90  reach');
  const keys = ['afford:nice', 'nice', 'afford:gamer', 'gamer', 'afford:corporate', 'corporate', ...UPGRADES.map((u) => `up:${u.id}`), ...KEEPSAKES.map((k) => `for:${k.id}`), 'ending'];
  for (const k of keys) row(k, all.map((x) => x.marks[k]).filter((x): x is number => x !== undefined));
  console.log('\nother figures at the end');
  row('boxes opened', all.map((x) => x.boxes));
  row('items found', all.map((x) => x.items));
  row('left socks found', all.map((x) => x.socks));
  row('season level', all.map((x) => x.level));
  row('lint in hand', all.map((x) => x.idle));
  row('things still to buy', all.map((x) => x.left));
  row('lint earned', all.map((x) => x.lint));
  row('hours, uses the machine', all.filter((x) => x.saver).map((x) => x.minutes / 60));
  row('hours, ignores it', all.filter((x) => !x.saver).map((x) => x.minutes / 60));
  console.log('\nMostly Gloves');
  row('minutes', all.map((x) => x.gloves));
  row('boxes', all.map((x) => x.gloveBoxes));
  row('left gloves found', all.map((x) => x.lefts));
  const given = (n: number) => `${Math.round((all.filter((x) => Object.keys(x.marks).filter((k) => k.startsWith('for:')).length >= n).length / runs) * 100)}%`;
  console.log(`\npresents given by the end of both runs: 1+ ${given(1)}, 3+ ${given(3)}, 5+ ${given(5)}, all 8 ${given(8)}`);
  const hour = (o: Parameters<typeof play>[1]) => at(Array.from({ length: Math.min(runs, 100) }, (_, i) => play(i + 1, { ...o, maxMinutes: 60 }).lint), 0.5);
  console.log('\nlint earned in the first hour, median');
  console.log('  Soggy only, inhumanly fast (1.9 s a box)', hour({ only: 'soggy', tapper: true }));
  console.log('  Soggy only, ordinary pace               ', hour({ only: 'soggy' }));
  console.log('  ordinary play                           ', hour({}));
  const tap = Array.from({ length: 12 }, (_, i) => play(i + 1, { only: 'soggy', tapper: true }).minutes / 60);
  console.log(`  hours of nonstop tapping on Soggy alone to reach the ending: ${f(at(tap, 0.5)).trim()}`);
}
