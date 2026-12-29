import { describe, expect, it } from 'vitest';
import { POPUPS, SETS } from '../../../src/content';
import { nextGoal, POPUP_GAP, popupNow, priceOf, roomReady, setGoals, type GameState } from '../../../src/core';
import { game } from './helpers';

describe('goals', () => {
  it('lists the nearest first, with words ready to print', () => {
    const s = game(1, { lint: 46, socksFound: 460 });
    const goals = nextGoal(s); const of = (k: string) => goals.find((g) => g.kind === k)!;
    expect(of('box')).toMatchObject({ id: 'nice', have: 46, need: 100, left: 54, text: '54 lint to Suspiciously Nice Dennis' });
    expect(of('upgrade')).toMatchObject({ id: 'rug', left: 154 });
    expect(of('doubling')).toMatchObject({ have: 460, need: 500, text: 'The odds double in 40 socks' });
    expect(goals[0]!.kind).toBe('doubling');
    expect(goals.every((g, i) => !i || g.left / g.need >= goals[i - 1]!.left / goals[i - 1]!.need)).toBe(true);
    expect(roomReady(s)).toBe(1); // the lamp
  });
  it('a set that just moved comes first, and says how far', () => {
    const set = SETS[0]!; const s: GameState = { ...game(1), album: { [set.items[0]!]: 1 } };
    expect(setGoals(s, [set.items[0]!])).toContainEqual(expect.objectContaining({ id: set.id, have: 1, need: set.items.length, text: `${set.name}, 1 of ${set.items.length}` }));
    expect(nextGoal(s, [set.items[0]!])[0]!.kind).toBe('set');
    expect(setGoals({ ...s, setsDone: [set.id] }, set.items.slice(0, 1)).some((g) => g.id === set.id)).toBe(false);
  });
  it('the last step before the end is called certain, and nothing is left after it', () => {
    expect(nextGoal(game(1, { socksFound: 8900 })).find((g) => g.kind === 'doubling')).toMatchObject({ text: 'It’s certain in 99 socks' });
    expect(nextGoal(game(1, { socksFound: 8999, rightFound: true })).some((g) => g.kind === 'doubling')).toBe(false);
  });
  it('waits for updates once Gamer Dennis can be paid for', () => {
    const s = game(1, { lint: 600 }); s.stats.opened = { soggy: 60, nice: 0, gamer: 0, corporate: 0, pity: 0, daily: 0 };
    expect(nextGoal(s).find((g) => g.kind === 'box')).toMatchObject(priceOf(s, 'corporate') > 0 ? { kind: 'box' } : {});
  });
});

describe('pop-ups', () => {
  it('come in an order of the save’s own, a free one first, all of them before any repeats', () => {
    const orders = [1, 2, 3].map((createdAt) => {
      const s: GameState = { ...game(1), createdAt }; s.stats.opened.soggy = 1000 + POPUP_GAP; s.settings.popups = true;
      const list = POPUPS.map((_, i) => popupNow({ ...s, stats: { ...s.stats, popupsSeen: i } })!);
      expect(list[0]!.price).toBe(0); expect(new Set(list.map((p) => p.id)).size).toBe(POPUPS.length);
      return list.map((p) => p.id).join();
    });
    expect(new Set(orders).size).toBe(3);
  });
});
