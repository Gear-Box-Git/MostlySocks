import { ACHIEVEMENTS, GLOVE_SET, KEEPSAKES, POPUPS, SEASON, SETS, UPGRADES } from '../content';
import { makeBox, readClue } from './box';
import { isRight, poolOf, rarityOf, RIGHT_ID } from './items';
import { next, pick } from './rng';
import { cleanSettings } from './settings';
import {
  boxesOpened, canTake, cluesAllowed, FANCY_PRICE, favouriteLimit, fits, glovesOut, ideaPrize, itemValue, nextKeepsake, pityLimit, popupReady, priceOf,
  rightOdds, run, SEASON_LEVELS, seasonNeed, setProgress, shelfCap, shelfUsed, spaceFor, perkSum,
} from './select';
import { DAILY_PICKS, dailyBoxes, isDate, readGift } from './social';
import { newRun } from './state';
import { BOXES, GLOVE_GIFT, IDEA, REGRET } from './tables';
import {
  RARITIES, type Action, type GameEvent, type GameState, type IdeaState, type ItemId, type LootItem, type Reduce, type RefusalReason, type SeasonReward,
} from './types';

/*
 * HOW A TURN FLOWS
 *   shelf --take--> table --open--> loot (revealing) --revealDone--> loot --settle--> shelf, or idea --ideaDone--> shelf
 *   table --sellUnopened--> shelf
 *
 * THE RIGHT SOCK
 *   `opened` carries right: true and the right sock is the last thing in `items` and in the tray, so a reveal that simply plays
 *   the tray ends on it. `revealDone` (or `settle`, whose sell list is honoured) then goes STRAIGHT to phase 'ending':
 *     - the rest of that box goes on the shelf, best first, and only what has no room is sold at its value;
 *     - an Idea of Dennis in the same box is folded in: its first prize is paid;
 *     - 'rightSock' is the last thing that happens (only bookkeeping such as achievements can follow it).
 *   The HUD can't spoil it: rightFound and the album change only at that moment.
 *
 * Phases make every step safe to press twice: the second press is refused and changes nothing.
 */

/** A shallow draft. Arrays and loot are never edited in place, they are replaced. */
function draftOf(s: GameState): GameState {
  return {
    ...s,
    rng: [...s.rng],
    runs: { socks: { ...s.runs.socks }, gloves: s.runs.gloves && { ...s.runs.gloves } },
    album: { ...s.album },
    season: { ...s.season },
    stats: { ...s.stats, opened: { ...s.stats.opened }, found: { ...s.stats.found } },
  };
}

type Emit = (e: GameEvent) => void;
type Refusal = { reason: RefusalReason; need?: number };
const no = (reason: RefusalReason, need?: number): Refusal => (need === undefined ? { reason } : { reason, need });

function earn(d: GameState, amount: number) {
  run(d).lint += amount;
  d.stats.lintEarned += amount;
}
/** Returns a refusal, with how much is missing, or spends. */
function spend(d: GameState, amount: number): Refusal | void {
  const r = run(d);
  if (r.lint < amount) return no('lint', amount - r.lint);
  r.lint -= amount;
  d.stats.lintSpent += amount;
}

function sell(d: GameState, items: readonly LootItem[], emit: Emit) {
  if (!items.length) return;
  let amount = 0;
  for (const l of items) {
    const v = itemValue(d, l);
    amount += v;
    d.stats.bestSale = Math.max(d.stats.bestSale, v);
  }
  d.stats.soldItems += items.length;
  earn(d, amount);
  emit({ type: 'sold', count: items.length, amount });
}

/** Puts things on the shelf, favourites and valuables first, and sells whatever has no room. */
function stow(d: GameState, items: readonly LootItem[], emit: Emit) {
  const r = run(d);
  const left: LootItem[] = [];
  const order = [...items].sort((a, b) => Number(b.fav ?? 0) - Number(a.fav ?? 0) || itemValue(d, b) - itemValue(d, a));
  for (const l of order) {
    if (l.fav || fits(d, [l])) r.shelf = [...r.shelf, l];
    else left.push(l);
  }
  if (items.length > left.length) emit({ type: 'kept', count: items.length - left.length });
  sell(d, left, emit);
}

/** Album entry. Returns true the first time. */
function discover(d: GameState, id: ItemId): boolean {
  d.album[id] = (d.album[id] ?? 0) + 1;
  return d.album[id] === 1;
}
/** Records items that were found (not gifts or rewards): album, stats. Returns the new ones. */
function find(d: GameState, items: readonly LootItem[]): ItemId[] {
  const fresh: ItemId[] = [];
  for (const { item } of items) {
    if (isRight(item)) continue;
    d.stats.found[rarityOf(item)]++;
    if (discover(d, item)) fresh.push(item);
  }
  return fresh;
}
/** Counts socks towards the odds, and says so when they double. */
function countSocks(d: GameState, socks: number, emit: Emit) {
  if (!socks) return;
  const before = rightOdds(d).p;
  run(d).socksFound += socks;
  const now = rightOdds(d);
  if (now.p > before) emit({ type: 'oddsUp', oneIn: now.oneIn });
}
/** Everything that opening a box does to pity, damp and counts. */
function unbox(d: GameState, items: readonly LootItem[], emit: Emit, counts = true) {
  const r = run(d);
  const limit = pityLimit(d);
  for (const { item } of items) {
    if (isRight(item)) continue;
    if (RARITIES.indexOf(rarityOf(item)) >= 3) { r.pity = 0; continue; }
    r.pity++;
    d.stats.longestDry = Math.max(d.stats.longestDry, r.pity);
    if (r.pity >= limit) { r.pity = 0; r.pityBoxes++; emit({ type: 'pityEarned' }); }
  }
  if (counts) countSocks(d, items.filter((l) => rarityOf(l.item) === 'sock' && !isRight(l.item)).length, emit);
  d.season.damp += items.length + perkSum(d, 'seasonBoost');
}

const newLoot = (d: GameState, item: ItemId, extra: Partial<LootItem> = {}): LootItem => ({ uid: d.nextUid++, item, mult: 1, ...extra });

/** Rewards always land, even if the shelf ends up a little overfull. That never blocks a Soggy box. */
function reward(d: GameState, r: SeasonReward | (typeof POPUPS)[number]['gives']) {
  if (r.kind === 'lint') earn(d, r.amount);
  else if (r.kind === 'sticker') { if (!d.stickers.includes(r.id)) d.stickers = [...d.stickers, r.id]; }
  else if (r.kind === 'sock') {
    const laminated = 'laminated' in r && r.laminated;
    run(d).shelf = [...run(d).shelf, newLoot(d, r.item, laminated ? { laminated } : {})];
    discover(d, r.item);
  }
}

function settle(d: GameState, sellUids: ReadonlySet<number>, emit: Emit) {
  const r = run(d);
  const box = r.tray;
  const right = box.some((l) => isRight(l.item));
  const loot = box.filter((l) => !isRight(l.item));
  const idea = r.ideaNext;
  r.tray = []; r.trayFrom = null; r.revealing = false; r.ideaNext = null;

  sell(d, loot.filter((l) => sellUids.has(l.uid)), emit);
  stow(d, loot.filter((l) => !sellUids.has(l.uid)), emit);
  if (idea) {
    d.stats.ideasFound++;
    d.stats.ideasDeepest = Math.max(d.stats.ideasDeepest, 1);
    const prize = ideaPrize(d, 1);
    if (right) earn(d, prize);
    else r.idea = { depth: 1, survives: idea.survives, status: 'choosing' };
    emit({ type: 'idea', depth: 1, prize, status: right ? 'kept' : 'choosing' });
  }
  if (right) {
    r.rightFound = true;
    discover(d, RIGHT_ID[d.run]);
    emit({ type: 'rightSock' });
  }
  r.phase = right ? 'ending' : idea ? 'idea' : 'shelf';
}

function act(d: GameState, a: Action, emit: Emit): Refusal | void {
  const r = run(d);
  switch (a.type) {
    // -------------------------------------------------------------- boxes
    case 'take': {
      const type = a.box;
      if (!Object.hasOwn(BOXES, type) || (type as string) === 'daily') return no('not-found');
      const refusal = canTake(d, type);
      if (refusal) return no(refusal, refusal === 'lint' ? priceOf(d, type) - r.lint : undefined);
      spend(d, priceOf(d, type));
      if (type === 'pity') r.pityBoxes--;
      r.box = makeBox(d, type);
      r.phase = 'table';
      return emit({ type: 'took', box: r.box });
    }
    case 'clue': {
      if (r.phase !== 'table' || !r.box) return no('phase');
      const { clues } = r.box;
      if (!['shake', 'sniff', 'lick'].includes(a.clue)) return no('not-found');
      if (clues.length >= cluesAllowed(d) || clues.some((c) => c.kind === a.clue)) return no('clues');
      const result = readClue(r.box, a.clue);
      r.box = { ...r.box, clues: [...clues, result] };
      d.stats[`${a.clue}s`]++;
      return emit({ type: 'clued', result });
    }
    case 'sellUnopened': {
      if (r.phase !== 'table' || !r.box) return no('phase');
      const { offer, paid } = r.box;
      if (offer === null) return no('locked');
      r.box = null;
      r.phase = 'shelf';
      earn(d, offer);
      d.stats.soldUnopened++;
      return emit({ type: 'soldUnopened', amount: offer, fraction: offer / paid });
    }
    case 'open': {
      if (r.phase !== 'table' || !r.box) return no('phase');
      const { type, items, right, idea } = r.box;
      Object.assign(r, { box: null, phase: 'loot', tray: items, trayFrom: type, revealing: true, ideaNext: idea });
      d.stats.opened[type]++;
      if (type === 'pity') d.stats.pityBoxes++;
      if (type === 'corporate') d.stats.meetings++;
      emit({ type: 'opened', from: type, items, right, fresh: find(d, items) });
      return unbox(d, items, emit);
    }
    case 'revealDone': {
      if (r.phase !== 'loot' || !r.revealing) return no('phase');
      if (r.tray.some((l) => isRight(l.item))) return settle(d, new Set(), emit);
      r.revealing = false;
      return;
    }
    case 'settle': {
      if (r.phase !== 'loot') return no('phase');
      const uids = new Set(a.sell);
      const sold = r.tray.filter((l) => uids.has(l.uid));
      if (sold.length !== uids.size || sold.some((l) => isRight(l.item))) return no('not-found');
      if (sold.some((l) => l.fav)) return no('favourite');
      const kept = r.tray.filter((l) => !uids.has(l.uid));
      if (!r.tray.some((l) => isRight(l.item)) && !fits(d, kept)) {
        return no('shelf-full', spaceFor(d, [...r.shelf, ...kept]) - shelfCap(d));
      }
      return settle(d, uids, emit);
    }

    // -------------------------------------------------------------- loot
    case 'sell': {
      if (r.phase === 'ending') return no('phase');
      const uids = new Set(a.uids);
      const items = r.shelf.filter((l) => uids.has(l.uid));
      if (!items.length || items.length !== uids.size) return no('not-found');
      if (items.some((l) => l.fav)) return no('favourite');
      r.shelf = r.shelf.filter((l) => !uids.has(l.uid));
      return sell(d, items, emit);
    }
    case 'favourite': {
      if (r.phase === 'ending') return no('phase');
      const all = [...r.shelf, ...r.tray];
      const it = all.find((l) => l.uid === a.uid);
      if (!it || isRight(it.item)) return no('not-found');
      // Half the shelf at most, so there is always room to play.
      if (a.on && !it.fav && all.filter((l) => l.fav).length >= favouriteLimit(d)) return no('favourite');
      const set = (l: LootItem): LootItem => {
        if (l.uid !== a.uid) return l;
        const { fav: _, ...rest } = l;
        return a.on ? { ...rest, fav: true } : rest;
      };
      r.shelf = r.shelf.map(set);
      r.tray = r.tray.map(set);
      return;
    }
    case 'trade': {
      if (r.phase === 'ending') return no('phase');
      const uids = new Set(a.uids);
      const fed = r.shelf.filter((l) => uids.has(l.uid));
      if (fed.length !== uids.size) return no('not-found');
      if (fed.some((l) => l.fav)) return no('favourite');
      if (fed.some((l) => l.gift)) return no('locked');
      const rarity = rarityOf(fed[0]?.item ?? '');
      if (fed.length !== REGRET.feed || fed.some((l) => rarityOf(l.item) !== rarity)) return no('mixed');
      if (rarity === 'mum') return no('top-rarity');
      const rest = r.shelf.filter((l) => !uids.has(l.uid));
      // Socks from a sock drawer free no space, so leave room for the two that might come out.
      const free = shelfCap(d) - spaceFor(d, rest);
      if (free < 2 && shelfUsed(d) - spaceFor(d, rest) < 2) return no('shelf-full', 2 - free);

      const up = RARITIES[RARITIES.indexOf(rarity) + 1]!;
      const double = next(d.rng) < REGRET.doubleChance;
      const mult = Math.min(...fed.map((l) => l.mult));
      const got = Array.from({ length: double ? 2 : 1 }, () => newLoot(d, pick(d.rng, poolOf(up, d.run, glovesOut(d))).id, { mult }));
      r.shelf = [...rest, ...got];
      d.stats.trades++;
      if (double) d.stats.tradeDoubles++;
      return emit({ type: 'traded', rarity: up, got, fresh: find(d, got) });
    }

    // -------------------------------------------------------------- an Idea of Dennis
    case 'ideaDeeper':
    case 'ideaKeep': {
      if (r.phase !== 'idea' || r.idea?.status !== 'choosing') return no('phase');
      let { depth } = r.idea;
      let status: IdeaState['status'] = 'kept';
      if (a.type === 'ideaDeeper') {
        if (!r.idea.survives[depth - 1]) status = 'sock';
        else status = ++depth >= IDEA.maxDepth ? 'bottom' : 'choosing';
      }
      r.idea = { ...r.idea, depth, status };
      d.stats.ideasDeepest = Math.max(d.stats.ideasDeepest, depth);
      if (status === 'sock') {
        // A real left sock. It counts, but it did not come from a box, so it is never the right one.
        const item = newLoot(d, pick(d.rng, poolOf('sock', d.run, glovesOut(d))).id);
        d.stats.ideasLost++;
        find(d, [item]);
        emit({ type: 'idea', depth, prize: 0, status, item });
        stow(d, [item], emit);
        return countSocks(d, 1, emit);
      }
      const prize = ideaPrize(d, depth);
      if (status !== 'choosing') earn(d, prize);
      if (status === 'bottom') d.smallDennis = true;
      return emit({ type: 'idea', depth, prize, status });
    }
    case 'ideaDone': {
      if (r.phase !== 'idea' || r.idea?.status === 'choosing') return no('phase');
      r.idea = null;
      r.phase = 'shelf';
      return;
    }

    // -------------------------------------------------------------- spending
    case 'upgrade': {
      if (r.phase === 'ending') return no('phase');
      const u = UPGRADES.find((x) => x.id === a.id);
      if (!u) return no('not-found');
      if (d.upgrades.includes(u.id)) return no('owned');
      if (u.needs && !d.upgrades.includes(u.needs)) return no('needs');
      const poor = spend(d, u.price);
      if (poor) return poor;
      d.upgrades = [...d.upgrades, u.id];
      return emit({ type: 'upgraded', id: u.id });
    }
    case 'keepsake': {
      if (r.phase === 'ending') return no('phase');
      const k = KEEPSAKES.find((x) => x.id === a.id);
      if (!k) return no('not-found');
      if (d.keepsakes.includes(k.id)) return no('owned');
      if (nextKeepsake(d)?.id !== k.id) return no('needs');
      const poor = spend(d, k.price);
      if (poor) return poor;
      d.keepsakes = [...d.keepsakes, k.id];
      return emit({ type: 'keepsake', id: k.id });
    }
    case 'buyFancy': {
      if (r.phase === 'ending') return no('phase');
      if (d.season.fancy) return no('owned');
      const poor = spend(d, FANCY_PRICE);
      if (poor) return poor;
      d.season.fancy = true;
      for (const l of SEASON) if (l.level <= d.season.level) reward(d, l.fancy);
      return;
    }
    case 'popup': {
      const p = POPUPS.find((x) => x.id === a.id);
      if (!p) return no('not-found');
      if (!popupReady(d)) return no(r.phase === 'shelf' ? 'locked' : 'phase');
      if (a.yes) {
        const poor = spend(d, p.price);
        if (poor) return poor;
        reward(d, p.gives);
      }
      d.stats.popupsSeen++;
      d.stats[a.yes ? 'popupsYes' : 'popupsNo']++;
      d.popupAt = boxesOpened(d);
      return emit({ type: 'popupResult', id: p.id, yes: Boolean(a.yes) });
    }

    // -------------------------------------------------------------- daily and gifts
    case 'dailyOpen': {
      if (r.phase !== 'shelf') return no('phase');
      if (!isDate(a.date) || (d.daily && a.date < d.daily.date)) return no('daily');
      const today = d.daily?.date === a.date ? d.daily : { date: a.date, picked: [], done: false };
      const box = Number.isInteger(a.index) ? dailyBoxes(a.date)[a.index] : undefined;
      if (!box || today.done || today.picked.includes(a.index)) return no('daily');
      const picked = [...today.picked, a.index];
      const done = picked.length >= DAILY_PICKS;
      d.daily = { date: a.date, picked, done };
      if (done) d.stats.dailies++;
      d.stats.opened.daily++;
      const items = box.items.map((id) => newLoot(d, id, { mult: BOXES.daily.mult }));
      find(d, items);
      emit({ type: 'daily', index: a.index, items, done });
      // Straight to the shelf ('kept'), or sold at its value if there is no room ('sold').
      stow(d, items, emit);
      // Daily boxes hold socks, and a sock is no help in finding a glove.
      return unbox(d, items, emit, d.run === 'socks');
    }
    case 'redeem': {
      if (r.phase === 'ending') return no('phase');
      const g = readGift(a.code);
      if (!g.ok) return no('code');
      if (d.redeemed.includes(g.key)) return no('code-used');
      const item = newLoot(d, g.item, { mult: 0, gift: true });
      if (!fits(d, [item])) return no('shelf-full');
      d.redeemed = [...d.redeemed, g.key];
      r.shelf = [...r.shelf, item];
      d.stats.gifts++;
      discover(d, g.item);
      return emit({ type: 'gifted', item });
    }
    case 'giftMade': d.stats.giftsMade++; return;

    // -------------------------------------------------------------- everything else
    case 'poke': d.stats.pokes++; return;
    case 'seen':
      // `name@3` is a marker that moves: only the newest one of each name is kept.
      if (typeof a.key === 'string' && a.key.length <= 60 && !d.seen.includes(a.key)) {
        const mark = a.key.includes('@') ? a.key.slice(0, a.key.indexOf('@') + 1) : null;
        d.seen = [...(mark ? d.seen.filter((k) => !k.startsWith(mark)) : d.seen), a.key].slice(-500);
      }
      return;
    case 'settings': d.settings = cleanSettings({ ...d.settings, ...a.patch }, d.settings); return;
    // A tab left asleep is not play, so one tick counts for a minute at most.
    case 'tick': if (a.ms > 0) d.stats.playMs += Math.round(Math.min(a.ms, 60_000)); return;
    case 'endingDone':
      if (r.phase !== 'ending') return no('phase');
      r.phase = 'shelf';
      r.finished = true;
      return emit({ type: 'finished' });
    case 'startGloves':
      if (d.runs.gloves) return no('owned');
      if (!d.runs.socks.finished) return no('locked');
      if (r.phase !== 'shelf') return no('phase');
      d.runs.gloves = { ...newRun(), lint: GLOVE_GIFT };
      d.run = 'gloves';
      return;
    case 'switchRun':
      if (a.run !== 'socks' && !(a.run === 'gloves' && d.runs.gloves)) return no('locked');
      if (r.phase !== 'shelf') return no('phase');
      d.run = a.run;
      return;
    default: return no('not-found');
  }
}

/** Sets, season levels and achievements, checked after every action. */
function settleProgress(d: GameState, emit: Emit) {
  const sets = () => {
    for (const { id } of SETS) {
      if (d.setsDone.includes(id)) continue;
      const { have, of } = setProgress(d, id);
      if (of && have === of) { d.setsDone = [...d.setsDone, id]; emit({ type: 'setDone', id }); }
    }
  };
  sets();
  // The glove set is a joke with no perk, so it stays out of `setsDone` and its count of twelve.
  const all = setProgress(d, GLOVE_SET.id);
  if (all.have === all.of && !d.seen.includes(GLOVE_SET.id)) {
    d.seen = [...d.seen, GLOVE_SET.id].slice(-500);
    emit({ type: 'setDone', id: GLOVE_SET.id });
  }
  let spent = 0;
  for (let l = 0; l < d.season.level; l++) spent += seasonNeed(l);
  const before = d.season.level;
  while (d.season.level < SEASON_LEVELS && d.season.damp - spent >= seasonNeed(d.season.level)) {
    spent += seasonNeed(d.season.level);
    const level = ++d.season.level;
    const def = SEASON.find((l) => l.level === level);
    if (def) { reward(d, def.free); if (d.season.fancy) reward(d, def.fancy); }
    emit({ type: 'seasonLevel', level });
  }
  if (d.season.level > before) sets(); // a season sock can finish a set
  for (const { id, test } of ACHIEVEMENTS) {
    if (!d.achievements.includes(id) && test(d)) { d.achievements = [...d.achievements, id]; emit({ type: 'achievement', id }); }
  }
}

export const reduce: Reduce = (state, action) => {
  const d = draftOf(state);
  const events: GameEvent[] = [];
  const emit: Emit = (e) => { events.push(e); };
  const refusal = act(d, action, emit);
  if (refusal) return { state, events: [{ type: 'refused', ...refusal }] };
  settleProgress(d, emit);
  return { state: d, events };
};
