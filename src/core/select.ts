import { GLOVES, GLOVE_SET, ITEMS, KEEPSAKES, POPUPS, SETS, UPGRADES } from '../content';
import { isRight, poolOf, rarityOf } from './items';
import { LATER } from './later';
import { int, seeded } from './rng';
import { BASE_SHELF, BOXES, IDEA, OFFER, GAMER_UPDATES, GLOVES_EVERY, GLOVES_FIRST, KINDS_EVERY, KEEPSAKES_AFTER, PITY_LIMIT, RARITY, RIGHT_GLOVE, RIGHT_SOCK } from './tables';
import type {
  BoxId, DennisMood, GameState, ItemDef, ItemId, KeepsakeDef, LootItem, PerkKind, Rarity, RefusalReason, RunId, RunState, ShelfBoxId, ShopPopup, UpgradeEffect,
} from './types';

type S = Readonly<GameState>;

export const SEASON_LEVELS = 50;
export const FANCY_PRICE = 20_000;
/** Boxes opened between shop pop-ups. */
export const POPUP_GAP = 15;
/** The sock drawer upgrade holds this many left socks for free. After that they use the shelf, so a save can't grow for ever. */
export const DRAWER_SOCKS = 1000;
/** Lowest the raccoon's floor can go up to. Keeps his average below the price paid, so buying and reselling never pays. */
const MAX_OFFER_FLOOR = 0.65;

export const run = (s: S): RunState => (s.run === 'gloves' && s.runs.gloves) || s.runs.socks;

// ---------------------------------------------------------------- perks and upgrades
export function perkSum(s: S, kind: PerkKind, on?: { rarity?: Rarity; box?: BoxId }): number {
  let sum = 0;
  for (const { id, perk } of SETS) {
    if (perk.kind !== kind || !s.setsDone.includes(id)) continue;
    if ((perk.rarity && perk.rarity !== on?.rarity) || (perk.box && perk.box !== on?.box)) continue;
    sum += perk.amount;
  }
  return sum;
}
function upgradeSum(s: S, kind: UpgradeEffect['kind']): number {
  let sum = 0;
  for (const u of UPGRADES) if (u.effect.kind === kind && 'amount' in u.effect && s.upgrades.includes(u.id)) sum += u.effect.amount;
  return sum;
}
export const has = (s: S, kind: UpgradeEffect['kind']): boolean =>
  UPGRADES.some((u) => u.effect.kind === kind && s.upgrades.includes(u.id));

export const cluesAllowed = (s: S) => Math.min(3, 1 + upgradeSum(s, 'extraClue'));
export const revealSpeed = (s: S) => 1 + upgradeSum(s, 'reelSpeed');
export const pityLimit = (s: S) => Math.max(10, PITY_LIMIT - perkSum(s, 'pityFaster'));
export const ideaPrize = (s: S, depth: number) => Math.round(IDEA.basePrize * 2 ** (depth - 1) * (1 + perkSum(s, 'ideaPrize')));
export const priceOf = (s: S, box: BoxId) => Math.round(BOXES[box].price * (1 - Math.min(0.25, perkSum(s, 'boxDiscount', { box }))));
export const offerRange = (s: S) => ({
  min: Math.min(MAX_OFFER_FLOOR, OFFER.min + perkSum(s, 'offerFloor') + upgradeSum(s, 'offerFloor')),
  max: OFFER.max,
});

/** Lint for one item, now. Gifts are worth nothing, sentimentally or otherwise. */
export function itemValue(s: S, loot: LootItem): number {
  if (loot.gift || isRight(loot.item)) return 0;
  const rarity = rarityOf(loot.item);
  return Math.round(RARITY[rarity].value * loot.mult * (1 + perkSum(s, 'sellBonus', { rarity })));
}

// ---------------------------------------------------------------- the right sock
/**
 * THE chance that the next left sock from a bought, Soggy box is the right one. Boxes roll with it and screens print it.
 * `found` is the number of left socks before this one, so the 9,000th sock has found = 8,999 and is certain.
 */
export function rightChance(found: number, which: RunId): number {
  const t = which === 'gloves' ? RIGHT_GLOVE : RIGHT_SOCK;
  if (found >= t.guaranteedAt - 1) return 1;
  return Math.min(1, 2 ** Math.floor(found / t.doubleEvery) / t.baseOneIn);
}
/** `p` is exact, `oneIn` is rounded for reading. Once it is found: p 0, oneIn Infinity, guaranteedIn 0. */
export function rightOdds(s: S): { p: number; oneIn: number; found: number; guaranteedIn: number } {
  const r = run(s);
  const found = r.socksFound;
  if (r.rightFound) return { p: 0, oneIn: Infinity, found, guaranteedIn: 0 };
  const p = rightChance(found, s.run);
  const last = (s.run === 'gloves' ? RIGHT_GLOVE : RIGHT_SOCK).guaranteedAt;
  return { p, oneIn: Math.round(1 / p), found, guaranteedIn: Math.max(1, last - found) };
}
/**
 * The two teaching boxes. The first Soggy box ever holds plain-left and the second holds wet-bread; neither follows the odds
 * table. True while the held or next Soggy box is one of them, so the odds screen can say so. Every other box follows the table.
 */
export const scripted = (s: S): boolean => s.run === 'socks' && s.stats.opened.soggy < 2;

/** Mostly Gloves brings its designs in one by one, in the order of the album: 6 to begin with and another every 60 left gloves. */
export const glovesOut = (s: S) => Math.min(GLOVES.length, GLOVES_FIRST + Math.floor((s.runs.gloves?.socksFound ?? 0) / GLOVES_EVERY));

const LATER_AT = new Map(LATER.map((id, i) => [id, (i + 1) * KINDS_EVERY]));
/** Is this one of the things that can turn up yet? Anything already in the album always can. */
const about = (s: S, id: ItemId) => {
  const { socksFound, rightFound } = s.runs.socks;
  return rightFound || socksFound >= (LATER_AT.get(id) ?? 0) || (s.album[id] ?? 0) > 0;
};
/** What a rarity can turn into right now, each as likely as the next. Boxes, the Regret Machine and Ideas all draw from this. Daily Dennis has everything. */
export const poolNow = (s: S, rarity: Rarity): readonly ItemDef[] =>
  (rarity === 'sock' && s.run === 'gloves' ? GLOVES.slice(0, glovesOut(s)) : poolOf(rarity, s.run).filter((i) => about(s, i.id)));
/** The honest sentence about it, for the Odds page. */
export function kindsNote(s: S): string {
  const same = 'Within a rarity, everything that can turn up is equally likely.'; const never = 'That changes which thing you get, never how rare it is.';
  if (s.run === 'gloves') {
    const out = glovesOut(s);
    return out < GLOVES.length ? `${same} ${out} of the ${GLOVES.length} gloves can turn up so far, and every ${GLOVES_EVERY} left gloves bring in another. ${never}` : same;
  }
  const waiting = LATER.filter((id) => !about(s, id)); if (!waiting.length) return same;
  return `${same} ${ITEMS.length - waiting.length} of the ${ITEMS.length} things are about so far. The rest arrive one at a time as you find left socks, the next at ${LATER_AT.get(waiting[0]!)!.toLocaleString('en-AU')} and the last at ${LATER_AT.get(waiting.at(-1)!)!.toLocaleString('en-AU')}. ${never} Daily Dennis has all of them from the start.`;
}

// ---------------------------------------------------------------- shelf
export const shelfCap = (s: S) => BASE_SHELF + perkSum(s, 'shelfSpace') + upgradeSum(s, 'shelfSpace');
/** Spaces these items would use. */
export function spaceFor(s: S, items: readonly LootItem[]): number {
  if (!has(s, 'sockDrawer')) return items.length;
  const socks = items.filter((l) => rarityOf(l.item) === 'sock').length;
  return items.length - Math.min(socks, DRAWER_SOCKS);
}
export const shelfUsed = (s: S) => spaceFor(s, run(s).shelf);
/** Would the shelf still be legal with `more` on it? Items that take no space always fit, even on an overfull shelf. */
export const fits = (s: S, more: readonly LootItem[], shelf: readonly LootItem[] = run(s).shelf) =>
  spaceFor(s, [...shelf, ...more]) <= Math.max(shelfCap(s), spaceFor(s, shelf));

/** Boxes still to open before Gamer Dennis has finished installing. */
export const updatesLeft = (s: S) => (s.run === 'gloves' || s.stats.opened.gamer ? 0 : Math.max(0, GAMER_UPDATES - boxesOpened(s)));
export function canTake(s: S, box: ShelfBoxId | 'pity'): RefusalReason | null {
  const r = run(s);
  if (r.phase !== 'shelf') return 'phase';
  if (box === 'soggy') return null;
  if (box === 'pity') return r.pityBoxes > 0 ? null : 'locked';
  if (box === 'gamer' && updatesLeft(s) > 0) return 'locked';
  if (r.lint < priceOf(s, box)) return 'lint';
  return shelfUsed(s) > shelfCap(s) * 0.9 ? 'shelf-full' : null;
}
export const favouriteLimit = (s: S) => Math.floor(shelfCap(s) / 2);

// ---------------------------------------------------------------- presents for Dennis
/** The present that can be bought now or saved for, or null: too few upgrades, or he has them all. */
export const nextKeepsake = (s: S): KeepsakeDef | null =>
  (s.upgrades.length >= KEEPSAKES_AFTER && KEEPSAKES.find((k) => !s.keepsakes.includes(k.id))) || null;
/** Dennis's face when nothing is going on. He is happier with two socks. */
export const restingMood = (s: S): DennisMood => (s.runs.socks.finished ? 'happy' : 'meh');

// ---------------------------------------------------------------- progress
export function setProgress(s: S, setId: string): { have: number; of: number } {
  const items = [...SETS, GLOVE_SET].find((x) => x.id === setId)?.items ?? [];
  return { have: items.filter((i) => (s.album[i] ?? 0) > 0).length, of: items.length };
}
/** Damp needed to go from `level` to the next one. About 10,000 in all, so most people reach 50 near the ending. */
export const seasonNeed = (level: number) => (level >= SEASON_LEVELS ? 0 : 8 * (level + 1));
/** `damp` is progress inside the current level, `need` the size of that level (0 at the top). */
export function seasonProgress(s: S): { level: number; damp: number; need: number } {
  let { damp } = s.season;
  for (let l = 0; l < s.season.level; l++) damp -= seasonNeed(l);
  return { level: s.season.level, damp: Math.max(0, damp), need: seasonNeed(s.season.level) };
}
export const boxesOpened = (s: S) => Object.values(s.stats.opened).reduce((a, b) => a + b, 0);
export const popupReady = (s: S) =>
  s.settings.popups && run(s).phase === 'shelf' && boxesOpened(s) - s.popupAt >= POPUP_GAP;
/** Every save meets the pop-ups in its own order, all of them before any comes round again. The first one is always free. */
function popupOrder(s: S, round: number): ShopPopup[] {
  const r = seeded(`popups ${s.createdAt} ${round}`); const list = [...POPUPS];
  for (let i = list.length - 1; i > 0; i--) { const j = int(r, i + 1); [list[i], list[j]] = [list[j]!, list[i]!]; }
  if (!round) list.unshift(...list.splice(list.findIndex((p) => !p.price), 1));
  return list;
}
/** The pop-up to show now, if any. */
export function popupNow(s: S): ShopPopup | null {
  if (!popupReady(s)) return null;
  const n = s.stats.popupsSeen; return popupOrder(s, Math.floor(n / POPUPS.length))[n % POPUPS.length] ?? null;
}

// ---------------------------------------------------------------- what to look forward to
export interface Goal {
  kind: 'box' | 'upgrade' | 'keepsake' | 'set' | 'doubling';
  /** Box id, upgrade id, present id or set id. For 'doubling', the run. */
  id: string;
  /** What it is called, ready to print: "Gamer Dennis", "Damp Lunch". For 'doubling': "The odds double". */
  name: string;
  have: number; need: number;
  /** What `have` and `need` count. */
  unit: 'lint' | 'boxes' | 'pieces' | 'socks' | 'gloves';
  left: number;
  /** One short line: "54 lint to Gamer Dennis", "Damp Lunch, 2 of 3", "The odds double in 40 socks". */
  text: string;
}
const setItems = (id: string) => [...SETS, GLOVE_SET].find((x) => x.id === id)?.items ?? [];
/** Sets that these items belong to and that aren't finished: "that one moved a set". Pass newly discovered ids. */
export function setGoals(s: S, items?: readonly string[]): Goal[] {
  return [...SETS, ...(s.run === 'gloves' ? [GLOVE_SET] : [])].filter((x) => !s.setsDone.includes(x.id) && (!items || items.some((i) => x.items.includes(i)))).flatMap((x) => {
    const { have, of } = setProgress(s, x.id);
    return have && have < of ? [{ kind: 'set', id: x.id, name: x.name, have, need: of, unit: 'pieces', left: of - have, text: `${x.name}, ${have} of ${of}` } satisfies Goal] : [];
  });
}
/**
 * The nearest goals, nearest first: at most one of each kind. Sets that `fresh` (newly discovered item ids) just moved come first.
 * A set waiting for something that can't turn up yet is not a goal. Things the player can already afford are not goals either: see `roomReady` and `canTake`.
 */
export function nextGoal(s: S, fresh: readonly string[] = []): Goal[] {
  const r = run(s); const out: Goal[] = [];
  const nearest = (list: Goal[]) => list.sort((a, b) => a.left / a.need - b.left / b.need)[0];
  const lint = (kind: 'box' | 'upgrade' | 'keepsake', id: string, name: string, need: number): Goal =>
    ({ kind, id, name, have: r.lint, need, unit: 'lint', left: need - r.lint, text: `${(need - r.lint).toLocaleString('en-AU')} lint to ${name}` });
  const boxes = (['nice', 'gamer', 'corporate'] as const).flatMap((b): Goal[] => {
    const wait = b === 'gamer' ? updatesLeft(s) : 0; const { name } = BOXES[b]; const price = priceOf(s, b); const short = price - r.lint;
    if (!wait) return short > 0 ? [lint('box', b, name, price)] : [];
    const boxes = `${wait} ${wait === 1 ? 'box' : 'boxes'}`; const text = short > 0 ? `${name}: ${short.toLocaleString('en-AU')} lint and ${boxes}` : `${name} in ${wait} more ${wait === 1 ? 'box' : 'boxes'}`;
    // Whichever is further off decides how near it is.
    return [short / price > wait / GAMER_UPDATES ? { ...lint('box', b, name, price), text } : { kind: 'box', id: b, name, have: GAMER_UPDATES - wait, need: GAMER_UPDATES, unit: 'boxes', left: wait, text }];
  });
  const upgrades = UPGRADES.filter((u) => !s.upgrades.includes(u.id) && (!u.needs || s.upgrades.includes(u.needs)) && u.price > r.lint)
    .map((u) => lint('upgrade', u.id, u.name, u.price));
  const present = nextKeepsake(s); if (present && present.price > r.lint) upgrades.push(lint('keepsake', present.id, present.name, present.price));
  // The cheapest one is the next one, for boxes and for the room.
  for (const g of [boxes[0], upgrades.sort((a, b) => a.left - b.left)[0]]) if (g) out.push(g);
  const set = nearest(setGoals(s).filter((g) => setItems(g.id).every((i) => about(s, i)))); if (set) out.push(set);
  if (!r.rightFound) {
    const t = s.run === 'gloves' ? RIGHT_GLOVE : RIGHT_SOCK; const unit = s.run === 'gloves' ? 'gloves' : 'socks';
    const have = r.socksFound % t.doubleEvery; const left = Math.min(t.doubleEvery - have, Math.max(1, t.guaranteedAt - 1 - r.socksFound));
    const what = r.socksFound + left >= t.guaranteedAt - 1 ? 'It’s certain' : 'The odds double';
    out.push({ kind: 'doubling', id: s.run, name: what, have, need: have + left, unit, left, text: `${what} in ${left} ${left === 1 ? unit.slice(0, -1) : unit}` });
  }
  out.sort((a, b) => a.left / a.need - b.left / b.need);
  const moved = fresh.length ? nearest(setGoals(s, fresh)) : undefined;
  return moved ? [moved, ...out.filter((g) => g.kind !== 'set')] : out;
}
/** How many things for the room, or presents for Dennis, could be bought right now. */
export const roomReady = (s: S) =>
  UPGRADES.filter((u) => !s.upgrades.includes(u.id) && (!u.needs || s.upgrades.includes(u.needs)) && run(s).lint >= u.price).length
  + Number(run(s).lint >= (nextKeepsake(s)?.price ?? Infinity));

// ---------------------------------------------------------------- helpers for the bulk buttons. They pick; the player still presses.
const byValue = (s: S) => (a: LootItem, b: LootItem) => itemValue(s, b) - itemValue(s, a);

/** "Keep new, sell the rest": the uids to sell. New means its first ever copy. Always settles without a refusal. */
export function sellAllButNew(s: S): number[] {
  const r = run(s);
  const inTray = new Map<string, number>();
  for (const l of r.tray) inTray.set(l.item, (inTray.get(l.item) ?? 0) + 1);
  const isNew = new Set<number>();
  for (const l of r.tray) if ((s.album[l.item] ?? 0) <= (inTray.get(l.item) ?? 0)) { isNew.add(l.uid); inTray.set(l.item, -1); }
  const keep = r.tray.filter((l) => l.fav);
  for (const l of r.tray.filter((x) => !x.fav && isNew.has(x.uid)).sort(byValue(s))) if (fits(s, [...keep, l])) keep.push(l);
  return r.tray.filter((l) => !keep.includes(l)).map((l) => l.uid);
}
/** Shelf copies beyond the best one of each item. Leaves favourites, gifts and laminated things alone. */
export function duplicates(s: S): number[] {
  const seen = new Set<string>();
  const out: number[] = [];
  const special = (l: LootItem) => Boolean(l.fav || l.gift || l.laminated);
  for (const l of [...run(s).shelf].sort((a, b) => Number(special(b)) - Number(special(a)) || byValue(s)(a, b))) {
    if (seen.has(l.item) && !special(l)) out.push(l.uid);
    seen.add(l.item);
  }
  return out;
}
/** "Fill it for me": the ten least valuable items of a rarity the machine will take, or [] if there aren't ten. */
export function feedPick(s: S, rarity: Rarity): number[] {
  if (rarity === 'mum') return [];
  const ok = run(s).shelf.filter((l) => !l.fav && !l.gift && !l.laminated && rarityOf(l.item) === rarity).sort(byValue(s)).slice(-10);
  return ok.length === 10 ? ok.map((l) => l.uid) : [];
}
