/** What the clue table says has to be true of the box, word for word. */
import { describe, expect, it } from 'vitest';
import { newGame, RARITIES, RARITY, rarityOf, reduce, type ClueKind, type GameState } from '../../src/core';
import { rough, roughly, truth, worth } from '../../src/ui/screens/TableClues';

const take = (box: 'nice' | 'gamer' | 'corporate', seed: number): GameState => {
  const s = newGame(seed, 0); s.stats.opened.soggy = 100; s.runs.socks.lint = 1e6;
  return reduce(s, { type: 'take', box }).state;
};
describe('clues', () => {
  it('rounds to a number that is really near', () => {
    expect([1, 2, 3, 4, 7, 8, 12, 13].map(rough)).toEqual([1, 2, 3, 5, 5, 10, 10, 15]);
    for (let n = 0; n <= 40; n++) expect(Math.abs(rough(n) - n)).toBeLessThanOrEqual(2);
  });
  it('asks about a worth that only the right sorts reach, and answers from the box', () => {
    for (const box of ['nice', 'gamer', 'corporate'] as const) for (let seed = 1; seed < 80; seed++) {
      for (const kind of ['shake', 'sniff'] as ClueKind[] as ('shake' | 'sniff')[]) {
        const { state, events } = reduce(take(box, seed), { type: 'clue', clue: kind });
        const e = events.find((x) => x.type === 'clued'); if (e?.type !== 'clued') throw new Error('no clue');
        const held = state.runs.socks.box!; const least = worth(held, kind);
        const n = held.items.filter((l) => RARITY[rarityOf(l.item)].value * l.mult >= least).length;
        expect(e.result.yes).toBe(n > 0);
        expect(truth(held, e.result, (r) => RARITY[r].name).good).toBe(n > 0);
        const said = roughly(held, kind);
        if (box !== 'corporate' || !n) expect(said).toBeNull();
        else expect(said).toMatch(/^About [a-z-]+\.$/);
      }
    }
    expect(RARITIES.indexOf('slaps')).toBe(2);
  });
});
