import { GLOVES, ITEMS, ITEMS_BY_RARITY } from '../content';
import type { ItemId, Rarity, RunId } from './types';

/** The run's one right item. Neither is among the 122, neither can be sold, traded or gifted. */
export const RIGHT_ID: Record<RunId, ItemId> = { socks: 'right-sock', gloves: 'right-glove' };
export const isRight = (id: ItemId) => id === RIGHT_ID.socks || id === RIGHT_ID.gloves;

/** A Map, so ids such as "__proto__" from a hostile save are simply unknown. */
const rarities = new Map<ItemId, Rarity>([...ITEMS, ...GLOVES].map((i) => [i.id, i.rarity]));
for (const id of Object.values(RIGHT_ID)) rarities.set(id, 'sock');
const giftable = new Map(ITEMS.map((i) => [i.id, i]));

export const isItem = (id: unknown): id is ItemId => typeof id === 'string' && rarities.has(id);
export const giftItem = (id: string) => giftable.get(id);
export const rarityOf = (id: ItemId): Rarity => rarities.get(id) ?? 'sock';
/** What a rarity can turn into. In the second run, left socks are left gloves, and only the first `gloves` designs are about yet. */
export const poolOf = (rarity: Rarity, run: RunId, gloves = GLOVES.length) => (rarity === 'sock' && run === 'gloves' ? GLOVES.slice(0, gloves) : ITEMS_BY_RARITY[rarity]);
