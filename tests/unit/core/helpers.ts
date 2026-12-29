import { newGame, reduce, type Action, type GameEvent, type GameState, type LootItem, type RunState } from '../../../src/core';

/** A game past the two teaching boxes, with changes to the socks run. */
export function game(seed = 1, patch: Partial<RunState> = {}): GameState {
  const s = newGame(seed, 0);
  s.stats.opened.soggy = 2;
  Object.assign(s.runs.socks, patch);
  return s;
}
export function step(s: GameState, ...actions: Action[]): GameState {
  for (const a of actions) {
    const { state, events } = reduce(s, a);
    if (events[0]?.type === 'refused') throw new Error(`${a.type} refused: ${events[0].reason}`);
    s = state;
  }
  return s;
}
export const refusal = (s: GameState, a: Action) => {
  const { state, events } = reduce(s, a);
  if (events[0]?.type !== 'refused') return null;
  if (state !== s || events.length !== 1) throw new Error('a refusal must change nothing');
  return events[0].reason;
};
export const eventOf = <T extends GameEvent['type']>(events: GameEvent[], type: T) =>
  events.find((e): e is Extract<GameEvent, { type: T }> => e.type === type);
let uid = 1e6;
export const loot = (item: string, mult = 1, extra: Partial<LootItem> = {}): LootItem => ({ uid: uid++, item, mult, ...extra });
export const many = (n: number, item: string, mult = 1, extra: Partial<LootItem> = {}) => Array.from({ length: n }, () => loot(item, mult, extra));

export function freeze<T>(x: T): T {
  if (typeof x === 'object' && x !== null && !Object.isFrozen(x)) { Object.freeze(x); Object.values(x).forEach(freeze); }
  return x;
}
/** Chi-square statistic. Seeds are fixed, so a pass is a pass for ever. */
export const chi2 = (seen: number[], expected: number[]) =>
  seen.reduce((sum, n, i) => (expected[i] ? sum + (n - expected[i]!) ** 2 / expected[i]! : sum + (n ? Infinity : 0)), 0);
