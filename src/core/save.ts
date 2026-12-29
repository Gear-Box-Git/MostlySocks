import { ACHIEVEMENTS, KEEPSAKES, SETS, STICKERS, UPGRADES } from '../content';
import { giftItem, isItem, isRight } from './items';
import { hash } from './rng';
import { SEASON_LEVELS } from './select';
import { cleanSettings } from './settings';
import { isDate } from './social';
import { newStats, SAVE_VERSION } from './state';
import { BOXES, IDEA } from './tables';
import { RARITIES, type BoxId, type ClueResult, type GameState, type HeldBox, type LootItem, type RunState, type Stats } from './types';

type Obj = Record<string, unknown>;
export type LoadResult = { ok: true; state: GameState } | { ok: false; reason: string };

/** Biggest save we will look at. A real one is well under 300 kB. */
const MAX_TEXT = 4_000_000;
const MAX_SHELF = 5000;
/** Lint and counters are held to this on the way in, so no amount of play can push them past what a number can count exactly. */
const MAX_COUNT = 1e14;
const BIG = Number.MAX_SAFE_INTEGER;
/** Item numbers above this are dealt out again from 1. Real saves never get near it. */
const MAX_UID = 1e12;
/** A clock can be a day out, or on the other side of the world. Further ahead than this is a mistake, and would shut Daily Dennis. */
const DAILY_AHEAD = 2 * 864e5;

// ---------------------------------------------------------------- migrations
/** MIGRATIONS[n] turns a version n save into version n + 1. It works on raw, unvalidated data: be careful, not clever. */
export const MIGRATIONS: Record<number, (raw: Obj) => Obj> = {
  // Version 0 (before release): pop-ups weren't paced and there was one run, kept at the top level as `game`.
  0: ({ game, ...raw }) => ({ ...raw, run: 'socks', runs: { socks: game, gloves: null }, popupAt: 0, redeemed: raw.redeemed ?? [] }),
};

// ---------------------------------------------------------------- small checkers. They throw; parseSave catches.
class Bad extends Error {}
const bad = (where: string): never => { throw new Bad(where); };
const obj = (x: unknown, at: string): Obj => (typeof x === 'object' && x !== null && !Array.isArray(x) ? (x as Obj) : bad(at));
const int = (x: unknown, at: string, max = BIG, min = 0): number =>
  typeof x === 'number' && Number.isSafeInteger(x) && x >= min && x <= max ? x : bad(at);
const count = (x: unknown, at: string): number => Math.min(MAX_COUNT, int(x, at));
const bool = (x: unknown, at: string): boolean => (typeof x === 'boolean' ? x : bad(at));
const list = <T>(x: unknown, at: string, max: number, each: (v: unknown, at: string) => T): T[] =>
  Array.isArray(x) && x.length <= max ? x.map((v, i) => each(v, `${at}[${i}]`)) : bad(at);
const oneOf = <T extends string>(x: unknown, of: readonly T[], at: string): T => (of.includes(x as T) ? (x as T) : bad(at));
/** Known ids once each. Unknown ones are dropped: they only cost a badge, not the save. */
const ids = (x: unknown, at: string, known: readonly { id: string }[]): string[] => {
  const ok = new Set(known.map((k) => k.id));
  return [...new Set(list(x, at, 1000, (v) => v))].filter((v): v is string => typeof v === 'string' && ok.has(v));
};
const strings = (x: unknown, at: string, max: number): string[] =>
  [...new Set(list(x, at, max, (v, w) => (typeof v === 'string' && v.length <= 80 ? v : bad(w))))];

const BOX_IDS = Object.keys(BOXES) as BoxId[];
const MULTS = new Set(Object.values(BOXES).map((b) => b.mult));

function run(x: unknown, at: string, uids: Set<number>): RunState {
  const o = obj(x, at);
  const uid = (v: unknown, w: string) => {
    const n = int(v, w, BIG - 1, 1);
    if (uids.has(n)) bad(w);
    uids.add(n);
    return n;
  };
  const loot = (v: unknown, w: string): LootItem => {
    const l = obj(v, w);
    if (!isItem(l.item)) return bad(`${w}.item`);
    const gift = l.gift === true;
    if (gift ? l.mult !== 0 || !giftItem(l.item) : !MULTS.has(l.mult as number)) bad(`${w}.mult`);
    return {
      uid: uid(l.uid, w), item: l.item, mult: l.mult as number,
      ...(l.fav === true && { fav: true }), ...(l.laminated === true && { laminated: true }), ...(gift && { gift: true }),
    };
  };
  const survives = (v: unknown, w: string) => {
    const s = list(v, w, IDEA.maxDepth - 1, bool);
    return s.length === IDEA.maxDepth - 1 ? s : bad(w);
  };
  const ideaIn = (v: unknown, w: string) => (v === null ? null : { survives: survives(obj(v, w).survives, w) });
  /** Contents of one box, sealed or open: the right number of things, with a right sock last or not there. */
  const contents = (v: unknown, w: string, type: BoxId) => {
    const items = list(v, w, 40, loot);
    if (items.length !== BOXES[type].count) bad(w);
    if (items.some((l, i) => l.gift || (isRight(l.item) && (i < items.length - 1 || type === 'pity')))) bad(w);
    return items;
  };
  const held = (v: unknown, w: string): HeldBox => {
    const b = obj(v, w);
    const type = oneOf(b.type, BOX_IDS.filter((t) => t !== 'daily'), `${w}.type`);
    const items = contents(b.items, `${w}.items`, type);
    const right = isRight(items.at(-1)!.item);
    const paid = int(b.paid, `${w}.paid`, BOXES[type].price);
    if (b.right !== right) bad(`${w}.right`);
    const clue = (c: unknown, cw: string): ClueResult => {
      const k = obj(c, cw);
      return k.kind === 'lick'
        ? { kind: 'lick', rarity: oneOf(k.rarity, RARITIES, cw) }
        : { kind: oneOf(k.kind, ['shake', 'sniff'], cw), yes: bool(k.yes, cw) };
    };
    return {
      uid: uid(b.uid, w), type, paid, items, right,
      lickIndex: int(b.lickIndex, `${w}.lickIndex`, items.length - 1),
      offer: b.offer === null || right || !paid ? null : int(b.offer, `${w}.offer`, Math.round(paid * 1.3)),
      idea: ideaIn(b.idea, `${w}.idea`),
      clues: list(b.clues, `${w}.clues`, 3, clue),
    };
  };

  const phase = oneOf(o.phase, ['shelf', 'table', 'loot', 'idea', 'ending'], `${at}.phase`);
  // Each phase owns exactly one of these. Leftovers from another phase would be loot from nowhere.
  const box = phase === 'table' ? held(o.box, `${at}.box`) : o.box === null ? null : bad(`${at}.box`);
  const trayFrom = phase === 'loot' ? oneOf(o.trayFrom, BOX_IDS, `${at}.trayFrom`) : null;
  const tray = trayFrom ? contents(o.tray, `${at}.tray`, trayFrom) : list(o.tray, `${at}.tray`, 0, loot);
  let idea: RunState['idea'] = null;
  if (phase === 'idea') {
    const i = obj(o.idea, `${at}.idea`);
    idea = {
      depth: int(i.depth, `${at}.idea.depth`, IDEA.maxDepth, 1), survives: survives(i.survives, `${at}.idea.survives`),
      status: oneOf(i.status, ['choosing', 'sock', 'kept', 'bottom'], `${at}.idea.status`),
    };
    if (idea.depth === IDEA.maxDepth && idea.status !== 'bottom') bad(`${at}.idea.status`);
  }
  const rightFound = bool(o.rightFound, `${at}.rightFound`);
  if ((phase === 'ending' && !rightFound) || (rightFound && isRight((box?.items ?? tray).at(-1)?.item ?? ''))) bad(`${at}.rightFound`);
  return {
    phase, lint: count(o.lint, `${at}.lint`), box, tray, trayFrom, idea,
    revealing: phase === 'loot' && bool(o.revealing, `${at}.revealing`),
    ideaNext: phase === 'loot' ? ideaIn(o.ideaNext, `${at}.ideaNext`) : null,
    shelf: list(o.shelf, `${at}.shelf`, MAX_SHELF, (v, w) => { const l = loot(v, w); return isRight(l.item) ? bad(w) : l; }),
    pity: int(o.pity, `${at}.pity`, 1000), pityBoxes: int(o.pityBoxes, `${at}.pityBoxes`, 1e6),
    socksFound: int(o.socksFound, `${at}.socksFound`, 1e9), rightFound, finished: rightFound && bool(o.finished, `${at}.finished`),
  };
}

/** Counters are for show, so a missing one starts at 0. A nonsense one is still refused. */
function stats(x: unknown): Stats {
  const o = obj(x, 'stats');
  const fill = (from: Obj, to: Obj, at: string) => {
    for (const k of Object.keys(to)) if (typeof to[k] === 'number' && Object.hasOwn(from, k)) to[k] = count(from[k], `${at}.${k}`);
  };
  const out = newStats();
  fill(o, out as unknown as Obj, 'stats');
  fill(obj(o.opened, 'stats.opened'), out.opened, 'stats.opened');
  fill(obj(o.found, 'stats.found'), out.found, 'stats.found');
  return out;
}

/** Fresh numbers for everything, in the same order. */
function renumber(s: GameState): GameState {
  let n = 1; const deal = <T extends { uid: number }>(x: T): T => ({ ...x, uid: n++ });
  const each = (r: RunState): RunState => ({ ...r, shelf: r.shelf.map(deal), tray: r.tray.map(deal), box: r.box && deal({ ...r.box, items: r.box.items.map(deal) }) });
  const runs = { socks: each(s.runs.socks), gloves: s.runs.gloves && each(s.runs.gloves) };
  return { ...s, runs, nextUid: n };
}

function validate(o: Obj, now: number): GameState {
  const uids = new Set<number>();
  const rng = list(o.rng, 'rng', 4, (v, w) => int(v, w, 0xffffffff));
  if (rng.length !== 4) bad('rng');
  const runs = obj(o.runs, 'runs');
  const socks = run(runs.socks, 'runs.socks', uids);
  const gloves = runs.gloves === null || runs.gloves === undefined ? null : run(runs.gloves, 'runs.gloves', uids);
  const album: Record<string, number> = {};
  const entries = Object.entries(obj(o.album, 'album'));
  if (entries.length > 1000) bad('album');
  for (const [id, n] of entries) album[isItem(id) ? id : bad('album')] = count(n, `album.${id}`);
  for (const l of [socks, gloves].flatMap((r) => (r ? [...r.shelf, ...r.tray] : []))) {
    if (!isRight(l.item) && !album[l.item]) album[l.item] = 1; // owning it is proof
  }
  const season = obj(o.season, 'season');
  const st = stats(o.stats);
  const opened = Object.values(st.opened).reduce((a, b) => a + b, 0);
  let daily: GameState['daily'] = null;
  if (o.daily !== null && o.daily !== undefined) {
    const d = obj(o.daily, 'daily');
    const picked = [...new Set(list(d.picked, 'daily.picked', 5, (v, w) => int(v, w, 9)))];
    const date = isDate(d.date) ? d.date : bad('daily.date');
    if (Date.parse(date) <= now + DAILY_AHEAD) daily = { date, picked, done: picked.length >= 5 };
  }
  const s: GameState = {
    version: SAVE_VERSION,
    createdAt: int(o.createdAt, 'createdAt', 8.64e15),
    rng: rng as GameState['rng'],
    nextUid: Math.max(int(o.nextUid, 'nextUid', BIG, 1), [...uids].reduce((a, b) => Math.max(a, b), 0) + 1),
    run: gloves ? oneOf(o.run, ['socks', 'gloves'], 'run') : oneOf(o.run, ['socks'], 'run'),
    runs: { socks, gloves },
    album,
    setsDone: ids(o.setsDone, 'setsDone', SETS), upgrades: ids(o.upgrades, 'upgrades', UPGRADES),
    keepsakes: ids(o.keepsakes ?? [], 'keepsakes', KEEPSAKES), // saves from before there were any have no list
    achievements: ids(o.achievements, 'achievements', ACHIEVEMENTS), stickers: ids(o.stickers, 'stickers', STICKERS),
    season: { damp: count(season.damp, 'season.damp'), level: int(season.level, 'season.level', SEASON_LEVELS), fancy: bool(season.fancy, 'season.fancy') },
    smallDennis: bool(o.smallDennis, 'smallDennis'), daily,
    redeemed: strings(o.redeemed, 'redeemed', 20_000), stats: st, settings: cleanSettings(o.settings),
    popupAt: Math.min(int(o.popupAt ?? 0, 'popupAt'), opened), seen: strings(o.seen, 'seen', 500),
  };
  return s.nextUid > MAX_UID ? renumber(s) : s;
}

export const serialise = (s: GameState): string => JSON.stringify(s);

export function parseSave(text: string, now: number = Date.now()): LoadResult {
  const no = (reason: string): LoadResult => ({ ok: false, reason });
  try {
    if (typeof text !== 'string' || !text.trim()) return no('There is nothing in that save.');
    if (text.length > MAX_TEXT) return no('That save is far too big to be one of ours.');
    let raw: Obj;
    try { raw = obj(JSON.parse(text), 'save'); } catch { return no('That is not a Mostly Socks save.'); }
    const { version } = raw;
    if (typeof version !== 'number' || !Number.isInteger(version) || version < 0) return no('That is not a Mostly Socks save.');
    if (version > SAVE_VERSION) return no('That save is from a newer version of the game. Update this one first.');
    for (let v = version; v < SAVE_VERSION; v++) raw = MIGRATIONS[v]!(raw);
    return { ok: true, state: validate(raw, now) };
  } catch (e) {
    return no(e instanceof Bad ? `That save is damaged (${e.message.slice(0, 60)}).` : 'That save is damaged.');
  }
}

// ---------------------------------------------------------------- save codes: MOSTLYSOCKS.<base64>.<check>
const PREFIX = 'MOSTLYSOCKS';
const checksum = (body: string) => hash(body).toString(36).padStart(7, '0');

export function exportCode(s: GameState): string {
  let bytes = '';
  for (const b of new TextEncoder().encode(serialise(s))) bytes += String.fromCharCode(b);
  const body = btoa(bytes);
  return `${PREFIX}.${body}.${checksum(body)}`;
}

/** Reads a save code, or the plain JSON of a save file. */
export function importCode(text: string): LoadResult {
  if (typeof text !== 'string' || text.length > MAX_TEXT * 2) return parseSave('');
  const flat = text.replace(/[\s\u200b\ufeff]+/g, '');
  if (flat.startsWith('{')) return parseSave(text);
  const m = /MOSTLYSOCKS\.([A-Za-z0-9+/=]+)\.([a-z0-9]{7})/.exec(flat);
  if (!m) return { ok: false, reason: 'That is not a save code. They start with MOSTLYSOCKS.' };
  if (checksum(m[1]!) !== m[2]) return { ok: false, reason: 'Part of that save code is missing. Copy all of it.' };
  try {
    return parseSave(new TextDecoder().decode(Uint8Array.from(atob(m[1]!), (c) => c.charCodeAt(0))));
  } catch {
    return { ok: false, reason: 'That save code is damaged.' };
  }
}
