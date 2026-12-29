import { rarityOf, RIGHT_ID } from './items';
import { int, next, pick, type Rng } from './rng';
import { offerRange, poolNow, priceOf, rightChance, run, scripted } from './select';
import { BOXES, IDEA } from './tables';
import { RARITIES, type BoxDef, type BoxId, type ClueKind, type ClueResult, type GameState, type HeldBox, type ItemDef, type LootItem, type Rarity } from './types';

export function rollRarity(r: Rng, odds: BoxDef['odds']): Rarity {
  let x = next(r) * 100;
  for (let i = 0; i < 4; i++) if ((x -= odds[i]!) < 0) return RARITIES[i]!;
  // Only the top rarity is left (or a rounding crumb, when it has no odds at all).
  return RARITIES[4];
}

/** Advances d.rng and d.nextUid. Everything about the box is decided here and never changes. */
export function makeBox(d: GameState, type: BoxId): HeldBox {
  const { rng } = d;
  const { count, mult, odds } = BOXES[type];
  const { socksFound, rightFound } = run(d);
  const paid = priceOf(d, type);
  const loot = (item: string): LootItem => ({ uid: d.nextUid++, item, mult });

  if (type === 'soggy' && scripted(d)) {
    const items = [loot(d.stats.opened.soggy === 0 ? 'plain-left' : 'wet-bread')];
    return { uid: d.nextUid++, type, paid, items, right: false, lickIndex: 0, offer: null, idea: null, clues: [] };
  }

  const items: LootItem[] = [];
  const pools = new Map<Rarity, readonly ItemDef[]>();
  const pool = (x: Rarity) => pools.get(x) ?? pools.set(x, poolNow(d, x)).get(x)!;
  let right = false;
  let socks = 0;
  for (let i = 0; i < count; i++) {
    const rarity = rollRarity(rng, odds);
    if (rarity === 'sock' && type !== 'pity' && !right && !rightFound) {
      // Socks found so far, plus the ones ahead of it in this box. Only one box is ever held, so the count can't drift.
      if (next(rng) < rightChance(socksFound + socks, d.run)) { right = true; continue; }
      socks++;
    }
    items.push(loot(pick(rng, pool(rarity)).id));
  }
  // The right sock takes the place of the sock it replaced, and always goes last.
  // A lick avoids it when it can. Alone in a box it reads as a left sock, which is what everyone thought it was.
  const lickIndex = int(rng, Math.max(1, items.length));
  if (right) items.push(loot(RIGHT_ID[d.run]));

  // Rolled without looking at the contents.
  const { min, max } = offerRange(d);
  const price = Math.round(paid * (min + next(rng) * (max - min)));
  const hasIdea = next(rng) < 1 / IDEA.oneIn;
  const survives = hasIdea ? Array.from({ length: IDEA.maxDepth - 1 }, () => next(rng) < IDEA.deeper) : [];
  return {
    uid: d.nextUid++, type, paid, items, right, lickIndex,
    offer: paid > 0 && !right ? price : null,
    idea: hasIdea ? { survives } : null,
    clues: [],
  };
}

/** Clues only ever read the box. They are always true. */
export function readClue(box: HeldBox, kind: ClueKind): ClueResult {
  const rank = (l: LootItem) => RARITIES.indexOf(rarityOf(l.item));
  if (kind === 'lick') return { kind, rarity: rarityOf(box.items[box.lickIndex]!.item) };
  const floor = kind === 'shake' ? 2 : 3;
  return { kind, yes: box.items.some((l) => rank(l) >= floor) };
}
