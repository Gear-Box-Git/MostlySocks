/** Saves for tests and screenshots, made with the real rules and checked by the real loader. */
import {
  newGame, parseSave, rarityOf, reduce, seasonNeed, serialise, type Action, type GameState, type LootItem, type RunState, type Settings,
} from '../../src/core';
import { ITEMS, ITEMS_BY_RARITY, SETS, UPGRADES } from '../../src/content';

/** Quiet and quick, so a test waits for the game and not for the show. */
export const QUICK: Partial<Settings> = { muted: true, music: 0, quickReveals: true, popups: false, motion: 'reduced' };

export function fresh(settings: Partial<Settings> = QUICK, seed = 7): GameState {
  const s = newGame(seed, Date.UTC(2026, 0, 1));
  return { ...s, settings: { ...s.settings, ...settings } };
}
/** Past the teaching boxes, with every place open. */
export function player(patch: Partial<RunState> = {}, settings: Partial<Settings> = QUICK, seed = 7): GameState {
  const s = fresh(settings, seed);
  s.stats.opened.soggy = 30;
  s.stats.found.sock = 21; s.stats.found.junk = 9;
  s.album = { 'plain-left': 2, 'wet-bread': 1 };
  s.popupAt = 30;
  s.nextUid = 1000;
  Object.assign(s.runs.socks, { lint: 1000, socksFound: 21, pity: 30 }, patch);
  s.seen = ['clue', 'raccoon', 'machine', 'open-machine', 'been-machine', 'box-nice', 'box-gamer'];
  return reduce(s, { type: 'tick', ms: 1 }).state; // collects achievements now, so none pops up halfway through a test
}
export function step(s: GameState, ...actions: Action[]): GameState {
  for (const a of actions) {
    const r = reduce(s, a);
    if (r.events[0]?.type === 'refused') throw new Error(`${a.type} refused: ${r.events[0].reason}`);
    s = r.state;
  }
  return s;
}
/** The first seed whose game passes `ok`. Deterministic, so a found seed stays found. */
export function hunt(make: (seed: number) => GameState, ok: (s: GameState) => boolean, tries = 5000): GameState {
  for (let seed = 1; seed <= tries; seed++) { const s = make(seed); if (ok(s)) return s; }
  throw new Error('no seed fits');
}
let uid = 1_000_001; // far above anything a seed box is given
export const loot = (item: string, mult = 1, extra: Partial<LootItem> = {}): LootItem => ({ uid: uid++, item, mult, ...extra });
export const many = (n: number, item: string, mult = 1): LootItem[] => Array.from({ length: n }, () => loot(item, mult));
/** One of each of the first `n` items of a rarity. */
export const some = (rarity: keyof typeof ITEMS_BY_RARITY, n: number, mult = 1) => ITEMS_BY_RARITY[rarity].slice(0, n).map((i) => loot(i.id, mult));

/** Somebody most of the way through: things on the shelf, sets done, money about. */
export function rich(patch: Partial<RunState> = {}, settings: Partial<Settings> = QUICK): GameState {
  const s = player({
    lint: 250_000, socksFound: 3120, pity: 64,
    shelf: [...some('sock', 14), ...some('junk', 9, 5), ...some('slaps', 8, 5), ...some('ohno', 4, 8), ...some('mum', 2, 5)], ...patch,
  }, settings);
  s.stats.opened = { soggy: 210, nice: 60, gamer: 120, corporate: 45, pity: 6, daily: 20 };
  s.popupAt = 461;
  s.stats.found = { sock: 3120, junk: 1130, slaps: 480, ohno: 170, mum: 11 };
  s.stats.playMs = 9_000_000; s.stats.lintEarned = 900_000; s.stats.lintSpent = 650_000; s.stats.trades = 12; s.stats.longestDry = 88;
  for (const [i, item] of ITEMS.entries()) if (i % 7 !== 3) s.album[item.id] = 1 + (i % 9);
  for (const l of s.runs.socks.shelf) s.album[l.item] ??= 1; // owning it is proof, and the loader thinks so too
  s.upgrades = UPGRADES.slice(0, 8).map((u) => u.id);
  s.season.level = 22; s.season.damp = Array.from({ length: 22 }, (_, l) => seasonNeed(l)).reduce((a, b) => a + b, 0) + 60;
  s.setsDone = SETS.filter((d) => d.items.every((i) => s.album[i])).map((d) => d.id);
  return reduce(s, { type: 'tick', ms: 1 }).state;
}
/** One sealed box in hand whose last item is the right sock (or glove). The 9,000th sock is certain. */
export function rightNext(settings: Partial<Settings> = QUICK): GameState {
  return hunt((seed) => player({ lint: 0, socksFound: 8999 }, settings, seed), (s) => step(s, { type: 'take', box: 'soggy' }).runs.socks.box!.right);
}
/** An idea on the floor that survives every step down. */
export function luckyIdea(settings: Partial<Settings> = QUICK, survives = true): GameState {
  const s = player({}, settings);
  Object.assign(s.runs.socks, { phase: 'idea', idea: { depth: 1, survives: Array(9).fill(survives), status: 'choosing' } });
  return s;
}
export const finished = (settings: Partial<Settings> = QUICK): GameState =>
  step(rightNext(settings), { type: 'take', box: 'soggy' }, { type: 'open' }, { type: 'revealDone' }, { type: 'endingDone' });

/** The text that goes into the browser. Throws if the game would refuse it. */
export function saved(s: GameState): string {
  const text = serialise(s); const r = parseSave(text);
  if (!r.ok) throw new Error(`bad seed: ${r.reason}`);
  return text;
}
export { rarityOf };
