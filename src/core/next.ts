/** The one bright button after a box: what goes, what stays, and what to open next. Pure, so a test can press nothing else. */
import { isRight, rarityOf } from './items';
import { duplicates, fits, itemValue, priceOf, run, shelfCap, shelfUsed, updatesLeft } from './select';
import type { GameState, LootItem, ShelfBoxId } from './types';

type S = Readonly<GameState>;
/** Dearest first. */
const PAID = ['corporate', 'gamer', 'nice'] as const satisfies readonly ShelfBoxId[];

/** `unwrap`: back to the shelf, where a box they have never seen comes out of its paper. `tidy`: the shelf is too full to buy, and there are spares on it. */
export interface NextStep {
  do: 'pity' | 'unwrap' | 'take' | 'tidy';
  box: ShelfBoxId;
  /** Why it isn't the box they were on, or a paid one at all. */
  short?: { lint: number; price: number }; full?: { price: number };
}

/** The game as it will be once the tray is dealt with. */
function after(s: S, kept: readonly LootItem[], sold: readonly LootItem[]): S {
  const r = run(s); const next = { ...r, lint: r.lint + sold.reduce((n, l) => n + itemValue(s, l), 0), shelf: [...r.shelf, ...kept] };
  return { ...s, runs: s.run === 'gloves' ? { ...s.runs, gloves: next } : { ...s.runs, socks: next } };
}
/** The game after selling these from the tray and keeping the rest. */
export const settled = (s: S, sell: ReadonlySet<number>) => {
  const loot = run(s).tray.filter((l) => !isRight(l.item));
  return after(s, loot.filter((l) => !sell.has(l.uid)), loot.filter((l) => sell.has(l.uid)));
};
/** Out of its wrapping: seen on the shelf, or opened. */
const met = (s: S, b: ShelfBoxId) => s.seen.includes(`box-${b}`) || s.stats.opened[b] > 0;
const payable = (s: S, lint = run(s).lint) => PAID.filter((b) => lint >= priceOf(s, b) && !(b === 'gamer' && updatesLeft(s)));
const roomToBuy = (s: S) => shelfUsed(s) <= shelfCap(s) * 0.9;

/** Dearer boxes that could have been had instead of the one just opened. Choosing the cheaper one is a choice, so nobody is moved on to these. */
export function passedOver(s: S): ShelfBoxId[] {
  const { trayFrom, lint } = run(s); const i = PAID.indexOf(trayFrom as (typeof PAID)[number]);
  return i < 0 ? [] : payable(s, lint + priceOf(s, trayFrom!)).filter((b) => PAID.indexOf(b) < i && met(s, b));
}

/**
 * What the bright button sells. Favourites and mums always stay. So does an Oh no on its own, and anything new out of a bigger box,
 * as long as the shelf keeps enough room to buy the next one. The exception: on the way up to Corporate Dennis, it sells whatever pays for a dearer box.
 */
export function usualSell(s: S, fresh: ReadonlySet<number>): number[] {
  const loot = run(s).tray.filter((l) => !isRight(l.item)); const one = loot.length === 1;
  const must = (l: LootItem) => Boolean(l.fav) || rarityOf(l.item) === 'mum';
  const byValue = [...loot].sort((a, b) => itemValue(s, b) - itemValue(s, a));
  const keep = loot.filter((l) => l.fav);
  for (const l of byValue) if (!l.fav && must(l) && fits(s, [...keep, l])) keep.push(l);
  for (const l of byValue) if (!must(l) && fresh.has(l.uid) && (!one || rarityOf(l.item) === 'ohno') && roomToBuy(after(s, [...keep, l], []))) keep.push(l);
  const sell = new Set(loot.filter((l) => !keep.includes(l)).map((l) => l.uid));
  // Until the first Corporate box they are climbing: selling is right when it moves them up a box. After that, only ever to unwrap one.
  const level = (x: ReadonlySet<number>) => { const can = payable(settled(s, x)).filter((b) => !met(s, 'corporate') || !met(s, b)); return can.length ? PAID.length - PAID.indexOf(can[0]!) : 0; };
  const rest = byValue.filter((l) => !must(l)); const top = level(new Set([...sell, ...rest.map((l) => l.uid)]));
  if (top > level(sell)) for (const l of rest) { sell.add(l.uid); if (level(sell) === top) break; }
  return [...sell];
}

/** A waiting pity box, then a box to unwrap, then the dearest one they can pay for, and the free one when there is nothing else. Never a dead end. */
export function nextStep(s: S, sell: ReadonlySet<number>, passed: readonly ShelfBoxId[] = []): NextStep {
  const { trayFrom, pityBoxes } = run(s); const then = settled(s, sell); const can = payable(then).filter((b) => !passed.includes(b));
  if (pityBoxes > 0) return { do: 'pity', box: 'soggy' };
  const wrapped = can.find((b) => !met(s, b)); if (wrapped) return { do: 'unwrap', box: wrapped };
  const best = can[0];
  if (best && !roomToBuy(then)) return { do: duplicates(then).length ? 'tidy' : 'take', box: 'soggy', full: { price: priceOf(s, best) } };
  const box = best ?? 'soggy'; const was = priceOf(s, trayFrom ?? 'soggy');
  return { do: 'take', box, ...(priceOf(s, box) < was && was > run(then).lint && { short: { lint: was - run(then).lint, price: was } }) };
}
