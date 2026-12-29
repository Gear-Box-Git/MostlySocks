/** The bridge between the pure rules and the screens: signals, autosave, talk and toasts. */
import { batch, computed, effect, signal } from '@preact/signals';
import {
  BOXES, boxesOpened, isRight, newGame, parseSave, priceOf, reduce, rightOdds, pityLimit, popupNow, RARITIES, rarityOf, REGRET, run, serialise, SHELF_BOXES, updatesLeft,
  type Action, type DennisMood, type GameEvent, type GameState, type LineTrigger, type SeasonReward, type ShelfBoxId, type ShopPopup,
} from '../core';
import { ACHIEVEMENTS, GLOVE_SET, ITEM, LINES, RACCOON_LINES, SEASON, SETS, STICKERS } from '../content';
import { audio } from '../audio';
import { arm, startBack } from './back';

export type Screen =
  | 'title' | 'play' | 'album' | 'room' | 'machine' | 'season' | 'daily' | 'gifts' | 'stats' | 'odds' | 'settings' | 'credits';
export interface Speech { id: number; who: 'dennis' | 'raccoon'; text: string; mood: DennisMood; /** A piece of the lost-sock (or glove) story: give it room. */ story?: boolean }
export interface Toast { id: number; kind: 'set' | 'achievement' | 'level' | 'pity' | 'odds' | 'info'; title: string; text: string }

const KEY = 'mostlysocks.save';
const BACKUP = 'mostlysocks.backup';

// ---------------------------------------------------------------- saving
/** What went wrong with saving or loading, ready to print. <SaveNotice/> shows it with the ways out. */
export const saveProblem = signal<string | null>(null);
/** The last write failed: nothing since then is kept. Clears itself when a write works again. */
export const notSaving = signal(false);
/** An unreadable save is still in its place because no copy of it would fit. Nothing is written until the player says so. */
export const writesHeld = signal(false);
/** Another tab is playing the same save. This one stops writing so nothing is lost. */
export const otherTab = signal(false);
const NO_WRITE = 'This browser will not let the game save. It may be full, or set to forget. Copy your save code before you leave.';

/** An old save that would not open, kept word for word. `opens` when this version of the game can read it after all. */
export interface KeptSave { key: string; text: string; opens: GameState | null }
const SLOTS = [BACKUP, ...[2, 3, 4].map((n) => `${BACKUP}.${n}`)];
function readKept(): KeptSave[] {
  try {
    return (writesHeld.value ? [KEY, ...SLOTS] : SLOTS).flatMap((key) => {
      const text = localStorage.getItem(key); if (!text) return [];
      const r = parseSave(text); return [{ key, text, opens: r.ok ? r.state : null }];
    });
  } catch { return []; }
}
/** Puts a copy in the first free slot. Never writes over an older one. */
function keepCopy(text: string): boolean {
  try {
    for (const key of SLOTS) {
      const there = localStorage.getItem(key);
      if (there === text) return true;
      if (there === null) { localStorage.setItem(key, text); return true; }
    }
  } catch { /* no room */ }
  return false;
}

let lastWrite = '';
function load(): GameState {
  try {
    const text = localStorage.getItem(KEY);
    if (!text) return newGame();
    const r = parseSave(text);
    lastWrite = text;
    if (r.ok) return r.state;
    writesHeld.value = !keepCopy(text);
    saveProblem.value = r.reason;
  } catch {
    notSaving.value = true; saveProblem.value = NO_WRITE;
  }
  return newGame();
}
function save(s: GameState) {
  if (otherTab.value || writesHeld.value) return;
  try {
    // Someone else wrote since we last did: another tab is in charge now.
    const there = localStorage.getItem(KEY);
    if (there && there !== lastWrite) { otherTab.value = true; return; }
    const text = serialise(s);
    localStorage.setItem(KEY, text);
    lastWrite = text; // only now: a write that failed must not look like another tab's
    if (notSaving.value) { notSaving.value = false; if (saveProblem.value === NO_WRITE) saveProblem.value = null; }
  } catch {
    notSaving.value = true; saveProblem.value ??= NO_WRITE;
  }
}
export const hadSave = (() => { try { return !!localStorage.getItem(KEY); } catch { return false; } })();

// ---------------------------------------------------------------- state
export const game = signal<GameState>(load());
export const screen = signal<Screen>('title');
export const lastEvents = signal<GameEvent[]>([]);
export const say = signal<Speech | null>(null);
export const toasts = signal<Toast[]>([]);
export const popup = signal<ShopPopup | null>(null);
/** True while Soggy Dennis shuffles back on to the shelf: hammering the button gains nothing. */
export const shuffling = signal(false);

const readHud = (s: GameState) => {
  const r = run(s);
  return { lint: r.lint, oneIn: rightOdds(s).oneIn, found: r.socksFound, pity: r.pity, pityLimit: pityLimit(s), pityBoxes: r.pityBoxes, rightFound: r.rightFound };
};
let hudHeld = readHud(game.value);
/** The last lid of an Idea hides either a sock or somebody very small. The rules know which one straight away; the HUD waits to be told. */
const lastLid = (r: ReturnType<typeof run>) => r.phase === 'idea' && (r.idea?.status === 'bottom' || r.idea?.status === 'sock');
/** What the HUD shows. It holds still while a reveal is on screen, so it can never spoil one. */
export const hud = computed(() => {
  const r = run(game.value);
  if (!(screen.value === 'play' && ((r.phase === 'loot' && r.revealing) || lastLid(r)))) hudHeld = readHud(game.value);
  return hudHeld;
});

// ---------------------------------------------------------------- talk
let nextId = 1;
export function speak(text: string, mood: DennisMood = 'meh', who: Speech['who'] = 'dennis', story = false) {
  say.value = { id: nextId++, who, text, mood, ...(story && { story }) };
  audio.mumble(text, mood, who);
}
/** While Dennis is saying something that matters, small talk waits. */
let beat = { id: 0, until: 0 };
const markBeat = () => { const s = say.value; if (s) beat = { id: s.id, until: performance.now() + 1200 + s.text.length * 45 }; };
const inBeat = () => say.value?.id === beat.id && performance.now() < beat.until;
const FILLER = /^(pick-|sold|kept|greeting|return|idle|opening|got-(sock|junk|duplicate)$)/;
export const hush = () => { say.value = null; };

/**
 * A shuffled bag for each trigger: nothing comes round again until everything that could be said has been, and then what was said
 * longest ago is preferred, so the end of one round and the start of the next don't meet. Never saved.
 */
const said = new Map<string, { used: Set<string>; recent: string[] }>();
function pick<T extends { text: string }>(bag: string, from: readonly T[]): T | undefined {
  let b = said.get(bag); if (!b) said.set(bag, b = { used: new Set(), recent: [] });
  let pool = from.filter((l) => !b.used.has(l.text));
  // Only what could be said now goes back in. A line waiting for its pop-up or its rug keeps its place.
  if (!pool.length) { for (const l of from) b.used.delete(l.text); pool = [...from]; }
  const fresh = b.recent.filter((t) => from.some((l) => l.text === t)).slice(-Math.floor(from.length / 2));
  const rested = from.length > 1 ? pool.filter((l) => !fresh.includes(l.text)) : pool; if (rested.length) pool = rested;
  const l = pool[Math.floor(Math.random() * pool.length)];
  if (l) { b.used.add(l.text); b.recent = [...b.recent.filter((t) => t !== l.text), l.text]; }
  return l;
}
/**
 * Dennis says something for this moment. Purely talk: nothing here can touch the odds. Returns whether he spoke.
 * `quiet` (0 to 1) is the chance that he lets the moment pass. Use it for filler: pick-*, got-sock, got-junk, sold, kept.
 */
export function line(on: LineTrigger, { quiet = 0, popup: about }: { quiet?: number; popup?: string } = {}): boolean {
  if (on === 'lost-sock') return story();
  if ((quiet && Math.random() < quiet) || (FILLER.test(on) && inBeat())) return false;
  const s = game.value;
  const found = run(s).socksFound;
  const l = pick(`dennis ${on} ${s.run}`, LINES.filter((x) => x.on === on && (!x.run || x.run === s.run) && (!x.needs || s.upgrades.includes(x.needs)) && (!x.popup || x.popup === about) && (on === 'gloves' ? x.after === undefined : (x.after ?? 0) <= found)));
  if (l) speak(l.text, l.mood);
  return !!l;
}
export function raccoonLine(on: string, { quiet = 0 }: { quiet?: number } = {}): boolean {
  if (quiet && Math.random() < quiet) return false;
  const l = pick(`raccoon ${on}`, RACCOON_LINES.filter((x) => x.on === on));
  if (l) speak(l.text, 'meh', 'raccoon');
  return !!l;
}

/** Boxes between two pieces of the story. */
export const STORY_GAP = 5;
/** The next piece of Dennis's story, or null when none is due yet. `skip` holds the older ones it steps over. */
export function storyDue(s: GameState = game.value) {
  const r = run(s);
  if (r.rightFound || r.phase === 'ending') return null;
  const last = s.seen.find((k) => k.startsWith('story@'));
  if (last && boxesOpened(s) - Number(last.slice(6)) < (s.run === 'gloves' ? 3 : STORY_GAP)) return null;
  const due = LINES
    .filter((l) => (s.run === 'gloves' ? l.on === 'gloves' && l.after !== undefined : l.on === 'lost-sock') && (!l.run || l.run === s.run))
    .filter((l) => (l.after ?? 0) <= r.socksFound && !s.seen.includes(l.id)).sort((a, b) => (a.after ?? 0) - (b.after ?? 0));
  if (!due.length) return null;
  return due.length > 2 ? { line: due.at(-1)!, skip: due.slice(0, -1) } : { line: due[0]!, skip: [] };
}
/**
 * Tells the next piece of the story, as its own beat, and says whether it did. Safe to call at any quiet moment (shelf, table,
 * result, room): it keeps its own pace of one per STORY_GAP boxes. Call it before any filler line.
 */
export function story(): boolean {
  const d = storyDue(); if (!d) return false;
  for (const l of [...d.skip, d.line]) dispatch({ type: 'seen', key: l.id });
  dispatch({ type: 'seen', key: `story@${boxesOpened(game.value)}` });
  speak(d.line.text, d.line.mood ?? 'tender', 'dennis', true); markBeat();
  return true;
}

/** What has happened since the last quiet moment and deserves a word from Dennis. */
const waiting = new Set<LineTrigger>();
/** On the way to a shelf or table: he says the one thing that matters most. The odds first, then his story, then the rest. */
function sayBeat() {
  const due = new Set(waiting); waiting.clear();
  const first = (on: LineTrigger, chance = 1) => due.has(on) && Math.random() < chance && line(on);
  if (first('odds-up')) markBeat();
  else if (story()) return;
  else if (first('pity-ready') || first('set-done') || first('season-level', 0.5) || first('achievement', 0.5)) markBeat();
}

// ---------------------------------------------------------------- toasts
let held: Toast[] = [];
/** Biggest news first. A pile of it is cut short: the Album, Season and Stats pages remember the rest. */
const WEIGHT: Record<Toast['kind'], number> = { odds: 0, pity: 1, set: 2, info: 3, level: 4, achievement: 5 };
let holdUntil = 0; let holdTimer: ReturnType<typeof setTimeout> | undefined;
/** Moments that a toast would spoil: loot that isn't settled, an idea, the ending, and anything that asked with `holdToasts`. */
const busy = () => run(game.value).phase === 'loot' || run(game.value).phase === 'idea' || run(game.value).phase === 'ending' || screen.value === 'title' || performance.now() < holdUntil;
export function toast(kind: Toast['kind'], title: string, text: string) { held.push({ id: nextId++, kind, title, text }); release(); }
/** An answer to something the player just pressed: it shows at once, in front of anything waiting. */
export function tell(title: string, text: string) { toasts.value = [{ id: nextId++, kind: 'info', title, text }, ...toasts.value.filter((t) => t.kind !== 'info')]; }
function release() { if (held.length && !busy()) { toasts.value = [...toasts.value, ...held].sort((a, b) => WEIGHT[a.kind] - WEIGHT[b.kind]).slice(0, 5); held = []; } }
/** Keeps the strip quiet for `ms`, such as while the machine chews. 0 lets go. */
export function holdToasts(ms: number) {
  holdUntil = ms ? performance.now() + ms : 0; clearTimeout(holdTimer);
  if (ms) holdTimer = setTimeout(release, ms + 20); else release();
}
export const dropToast = (id: number) => { toasts.value = toasts.value.filter((t) => t.id !== id); };

const oneIn = (n: number) => `1 in ${Math.max(1, Math.round(n)).toLocaleString('en-AU')}`;
const prize = (r: SeasonReward) => r.kind === 'lint' ? `${r.amount} lint` : r.kind === 'sticker' ? `a sticker, “${STICKERS.find((x) => x.id === r.id)?.name}”`
  : `${r.laminated ? 'a laminated ' : 'one '}${ITEM[r.item]?.name ?? 'left sock'}`;
function toastsFor(events: GameEvent[], before: GameState) {
  const was = rightOdds(before).oneIn;
  // Several levels at once are one piece of news.
  const levels = events.flatMap((e) => (e.type === 'seasonLevel' ? SEASON.filter((x) => x.level === e.level) : []));
  if (levels.length) {
    const got = levels.flatMap((l) => {
      if (!game.value.season.fancy) return [prize(l.free)];
      // The joke of the fancy row is the same sock again. Its long name is only worth printing once.
      if (l.free.kind === 'sock' && l.fancy.kind === 'sock' && l.free.item === l.fancy.item) return [`${ITEM[l.free.item]?.name ?? 'a left sock'} twice${l.fancy.laminated ? ', once laminated' : ''}`];
      return [prize(l.free), prize(l.fancy)];
    });
    toast('level', `Season of Damp, level ${levels.at(-1)!.level}`, `You got ${got.length > 4 ? `${got.length} things, all damp` : got.join(got.length === 2 ? ' and ' : ', ')}.`);
    waiting.add('season-level');
  }
  for (const e of events) {
    if (e.type === 'setDone') { const d = [...SETS, GLOVE_SET].find((x) => x.id === e.id); if (d) toast('set', `Set finished: ${d.name}`, d.perkText); waiting.add('set-done'); }
    if (e.type === 'achievement') { const a = ACHIEVEMENTS.find((x) => x.id === e.id); if (a) toast('achievement', a.name, a.blurb); waiting.add('achievement'); }
    if (e.type === 'pityEarned') { toast('pity', 'Pity box earned', 'It’s free, and it’s on the shelf.'); waiting.add('pity-ready'); }
    if (e.type === 'oddsUp') { toast('odds', 'The odds just doubled', `${oneIn(was)} → ${oneIn(e.oneIn)}`); waiting.add('odds-up'); }
  }
}

// ---------------------------------------------------------------- places
/** Places open one at a time, as the player has a use for them. The others are always there. */
/** Ten the machine would take, so it is never empty the first time. */
const tenOfAKind = (s: GameState) => RARITIES.some((r) => r !== 'mum' && run(s).shelf.filter((l) => !l.fav && !l.gift && rarityOf(l.item) === r).length >= REGRET.feed);
const GATES: Partial<Record<Screen, { open: (s: GameState) => boolean; name: string; needs: string; hello: string }>> = {
  album: { open: (s) => boxesOpened(s) >= 2, name: 'The Album', needs: 'Opens after your second box.', hello: 'Everything you find is in here, kept or sold.' },
  room: { open: (s) => boxesOpened(s) >= 4, name: 'The Room', needs: 'Opens after four boxes.', hello: 'Spend lint on things for Dennis to sit near.' },
  machine: { open: (s) => s.stats.trades > 0 || tenOfAKind(s), name: 'The Regret Machine', needs: 'Opens when you’ve kept ten of one kind.', hello: 'You have ten of a kind. It would like them.' },
  season: { open: (s) => boxesOpened(s) >= 10, name: 'The Season of Damp', needs: 'Opens after ten boxes.', hello: 'Rewards for getting damp. Nothing runs out.' },
  daily: { open: (s) => boxesOpened(s) >= 15, name: 'Daily Dennis', needs: 'Opens after 15 boxes.', hello: 'Ten boxes, the same for everybody. Open five.' },
  gifts: { open: (s) => boxesOpened(s) >= 15, name: 'Gifts', needs: 'Opens after 15 boxes.', hello: 'Send somebody a thing from your shelf.' },
};
const gated = Object.keys(GATES) as Screen[];
export const unlocked = (p: Screen) => game.value.seen.includes(`open-${p}`) || (GATES[p]?.open(game.value) ?? true);
/** For a dimmed place: its name and what opens it. */
export const lockedBy = (p: Screen) => { const g = GATES[p]; return g && !unlocked(p) ? { name: g.name, needs: g.needs } : null; };
/** Open, but never visited. */
export const isNew = (p: Screen) => game.value.seen.includes(`open-${p}`) && !game.value.seen.includes(`been-${p}`);
/** Marks places that have just opened. A save from before (`quietly`) has met them all already. */
function openPlaces(quietly = false) {
  for (const p of gated) {
    const g = GATES[p]!; if (game.value.seen.includes(`open-${p}`) || !g.open(game.value)) continue;
    game.value = reduce(game.value, { type: 'seen', key: `open-${p}` }).state;
    if (quietly) game.value = reduce(game.value, { type: 'seen', key: `been-${p}` }).state;
    else toast('info', `${g.name} is open`, g.hello);
  }
}

// ---------------------------------------------------------------- doing things
export function dispatch(action: Action): GameEvent[] {
  const before = game.value;
  const { state, events } = reduce(before, action);
  if (state === before) { if (events.length) lastEvents.value = events; return events; }
  batch(() => {
    game.value = state;
    if (events.length) lastEvents.value = events;
    if (action.type === 'trade') holdToasts(2600);
    toastsFor(events, before);
    if (action.type !== 'tick') openPlaces();
    release();
    if (action.type === 'settings') audio.setVolumes(state.settings);
    // The remark was about the loot, and the loot is dealt with. Whatever matters gets said on the way to the next box.
    if (action.type === 'settle' || action.type === 'ideaDone') {
      say.value = null;
      if (run(state).phase === 'shelf' && screen.value === 'play') sayBeat();
    }
    const box = run(before).box;
    if (action.type === 'open' && box?.offer && box.clues.length && box.items.length <= 10) line('offer-refused', { quiet: 0.75 });
  });
  if (action.type !== 'tick') save(game.value);
  return events;
}
export const refused = (events: GameEvent[]) => {
  const e = events.find((x) => x.type === 'refused');
  return e?.type === 'refused' ? e : null;
};

/** Where Back and "close" lead from a side screen. */
let home: 'title' | 'play' = 'title';
export function go(to: Screen) {
  if (screen.value === to) return;
  cancelShuffle();
  const r = run(game.value);
  // Walking out on a reveal finishes it, so every page agrees about what happened. Except for the one thing that must not be spoiled.
  if (screen.value === 'play' && r.phase === 'loot' && r.revealing && !r.tray.some((l) => isRight(l.item))) dispatch({ type: 'revealDone' });
  batch(() => { screen.value = to; say.value = null; });
  if (isNew(to)) dispatch({ type: 'seen', key: `been-${to}` });
  release();
}

const SOGGY_GAP = 3000;
let lastSoggy = -SOGGY_GAP;
let shuffle: ReturnType<typeof setTimeout> | undefined;
/** The player chose something else while Soggy was shuffling back. */
export function cancelShuffle() { clearTimeout(shuffle); shuffling.value = false; }
/** Take a box from the shelf. Soggy has a short shuffle between goes, so fast tapping never pays. */
/** The last box asked for this visit, from the shelf or from the green button after a reveal. */
export let lastBox: ShelfBoxId | null = null;
export function takeBox(box: ShelfBoxId | 'pity'): GameEvent[] {
  if (box !== 'pity') lastBox = box;
  if (shuffling.value) { if (box === 'soggy') return []; cancelShuffle(); }
  const wait = box === 'soggy' ? lastSoggy + SOGGY_GAP - performance.now() : 0;
  if (wait > 0) {
    shuffling.value = true;
    shuffle = setTimeout(() => { shuffling.value = false; if (screen.value === 'play' && run(game.value).phase === 'shelf') takeBox('soggy'); }, wait);
    return [];
  }
  const events = dispatch({ type: 'take', box });
  const no = refused(events);
  if (no) { audio.sfx('refuse'); line(no.reason === 'lint' ? 'cant-afford' : 'shelf-full'); return events; }
  if (box === 'soggy') lastSoggy = performance.now();
  audio.sfx('take');
  line(`pick-${box}`, { quiet: game.value.stats.opened[box] > 3 ? 0.4 : 0 });
  return events;
}

/** Boxes that come out of their wrapping on this visit to the shelf. */
export const unwrapping = (s: GameState = game.value): ShelfBoxId[] =>
  SHELF_BOXES.filter((b) => BOXES[b].price > 0 && !s.seen.includes(`box-${b}`) && !s.stats.opened[b] && run(s).lint >= priceOf(s, b) && !(b === 'gamer' && updatesLeft(s)));
let quietAt = -1;
/** No pop-up on this visit: something better is happening. Closes one that has just opened. */
export function quietVisit() { quietAt = boxesOpened(game.value); popup.value = null; }
/** Shop pop-ups turn up between boxes, counted in boxes and never by a clock, and never on top of real news. */
export function maybePopup({ quiet = false } = {}) {
  const s = game.value;
  if (quiet || quietAt === boxesOpened(s) || unwrapping(s).length || toasts.value.length || inBeat()) return;
  if (!popup.value && s.settings.popups && run(s).phase === 'shelf') popup.value = popupNow(s);
}
/** Are single-letter and number shortcuts on? Print key hints only when they are. */
export const lettersOn = () => game.value.settings.letterKeys;

/** Puts another game in place of this one. False when it is being played but could not be saved. */
export function replaceGame(s: GameState): boolean {
  cancelShuffle(); waiting.clear();
  batch(() => { game.value = s; toasts.value = []; held = []; popup.value = null; say.value = null; openPlaces(true); });
  save(game.value);
  audio.setVolumes(s.settings);
  return !(writesHeld.value || notSaving.value || otherTab.value);
}
export const eraseGame = () => replaceGame({ ...newGame(), settings: game.value.settings });

// ---------------------------------------------------------------- old saves
/** Old saves that would not open. Nothing here is ever thrown away without the player asking. */
export const backup = {
  list: signal<KeptSave[]>(readKept()),
  /** Plays a kept save. What was being played takes its place in the slot, unless it was an empty game. False: no room for both, nothing changed. */
  use(k: KeptSave): boolean {
    if (!k.opens) return false;
    const now = boxesOpened(game.value) ? serialise(game.value) : null;
    try {
      if (k.key === KEY || !now) localStorage.removeItem(k.key); else localStorage.setItem(k.key, now);
      if (k.key === KEY) lastWrite = '';
    } catch { return false; }
    writesHeld.value = false; saveProblem.value = null;
    const ok = replaceGame(k.opens); backup.list.value = readKept();
    return ok;
  },
  /** Only for a button that says so. For the save still in its place, this is "start saving here". */
  drop(k: KeptSave): boolean {
    try { localStorage.removeItem(k.key); } catch { return false; }
    if (k.key === KEY) { lastWrite = ''; writesHeld.value = false; }
    saveProblem.value = null; save(game.value); backup.list.value = readKept();
    return true;
  },
  retry: () => save(game.value),
};

// ---------------------------------------------------------------- lifecycle
export function start() {
  openPlaces(true);
  effect(() => { const at = screen.value; if (at === 'title' || at === 'play') home = at; else arm(); });
  startBack(() => screen.value !== 'title' && screen.value !== 'play', () => go(home));
  audio.setVolumes(game.value.settings);
  const unlock = () => audio.unlock();
  addEventListener('pointerdown', unlock, { capture: true });
  addEventListener('keydown', unlock, { capture: true });
  addEventListener('storage', (e) => { if (e.key === KEY && e.newValue && e.newValue !== lastWrite) otherTab.value = true; });
  addEventListener('pagehide', () => save(game.value));
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(game.value); });
  setInterval(() => { if (!document.hidden && screen.value !== 'title') dispatch({ type: 'tick', ms: 5000 }); }, 5000);
}
