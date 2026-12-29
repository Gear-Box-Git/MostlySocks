/** The bridge between the pure rules and the screens: signals, autosave, talk and toasts. */
import { batch, computed, signal } from '@preact/signals';
import {
  newGame, parseSave, reduce, rightOdds, pityLimit, popupNow, run, serialise,
  type Action, type DennisMood, type GameEvent, type GameState, type LineTrigger, type RunState, type ShelfBoxId, type ShopPopup,
} from '../core';
import { ACHIEVEMENTS, LINES, RACCOON_LINES, SETS } from '../content';
import { audio } from '../audio';

export type Screen =
  | 'title' | 'play' | 'album' | 'room' | 'machine' | 'season' | 'daily' | 'gifts' | 'stats' | 'odds' | 'settings' | 'credits';
export interface Speech { id: number; who: 'dennis' | 'raccoon'; text: string; mood: DennisMood }
export interface Toast { id: number; kind: 'set' | 'achievement' | 'level' | 'pity' | 'odds' | 'info'; title: string; text: string }

const KEY = 'mostlysocks.save';
const BACKUP = 'mostlysocks.backup';

// ---------------------------------------------------------------- saving
export const saveProblem = signal<string | null>(null);
/** Another tab is playing the same save. This one stops writing so nothing is lost. */
export const otherTab = signal(false);

let lastWrite = '';
function load(): GameState {
  try {
    const text = localStorage.getItem(KEY);
    if (!text) return newGame();
    const r = parseSave(text);
    lastWrite = text;
    if (r.ok) return r.state;
    localStorage.setItem(BACKUP, text);
    saveProblem.value = r.reason;
  } catch {
    saveProblem.value = 'This browser will not let the game save. Export your save from Settings before you leave.';
  }
  return newGame();
}
function save(s: GameState) {
  if (otherTab.value) return;
  try {
    // Someone else wrote since we last did: another tab is in charge now.
    const there = localStorage.getItem(KEY);
    if (there && there !== lastWrite) { otherTab.value = true; return; }
    lastWrite = serialise(s);
    localStorage.setItem(KEY, lastWrite);
  } catch {
    saveProblem.value ??= 'This browser will not let the game save. Export your save from Settings before you leave.';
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
/** What the HUD shows. It holds still during a reveal, so it can never spoil one. */
export const hud = computed(() => {
  const r = run(game.value);
  if (!(r.phase === 'loot' && r.revealing)) hudHeld = readHud(game.value);
  return hudHeld;
});

// ---------------------------------------------------------------- talk
let nextId = 1;
const recent: string[] = [];
export function speak(text: string, mood: DennisMood = 'meh', who: Speech['who'] = 'dennis') {
  say.value = { id: nextId++, who, text, mood };
  audio.mumble(text, mood, who);
}
export const hush = () => { say.value = null; };
const pick = <T extends { text: string }>(from: T[]): T | undefined => {
  const fresh = from.filter((l) => !recent.includes(l.text));
  const pool = fresh.length ? fresh : from;
  const l = pool[Math.floor(Math.random() * pool.length)];
  if (l) { recent.push(l.text); if (recent.length > 150) recent.shift(); }
  return l;
};
/** Dennis says something for this moment. Purely talk: nothing here can touch the odds. */
export function line(on: LineTrigger) {
  const s = game.value;
  const found = run(s).socksFound;
  const ok = LINES.filter((l) => l.on === on && (!l.run || l.run === s.run) && (l.after ?? 0) <= found);
  if (on === 'lost-sock') {
    const next = ok.sort((a, b) => (a.after ?? 0) - (b.after ?? 0)).find((l) => !s.seen.includes(l.id));
    if (next) { dispatch({ type: 'seen', key: next.id }); speak(next.text, next.mood ?? 'tender'); }
    return !!next;
  }
  const l = pick(ok);
  if (l) speak(l.text, l.mood);
  return !!l;
}
export function raccoonLine(on: string) {
  const l = pick(RACCOON_LINES.filter((x) => x.on === on));
  if (l) speak(l.text, 'meh', 'raccoon');
}

// ---------------------------------------------------------------- toasts
let held: Toast[] = [];
/** Moments that a toast would spoil: a reveal, and the whole of the ending. */
const busy = (r: RunState) => r.phase === 'loot' || r.phase === 'ending';
export function toast(kind: Toast['kind'], title: string, text: string) {
  const t = { id: nextId++, kind, title, text };
  const r = run(game.value);
  if (busy(r)) held.push(t);
  else toasts.value = [...toasts.value, t].slice(-6);
}
export const dropToast = (id: number) => { toasts.value = toasts.value.filter((t) => t.id !== id); };
function toastsFor(events: GameEvent[]) {
  for (const e of events) {
    if (e.type === 'setDone') { const d = SETS.find((x) => x.id === e.id); if (d) toast('set', `Set finished: ${d.name}`, d.perkText); }
    if (e.type === 'achievement') { const a = ACHIEVEMENTS.find((x) => x.id === e.id); if (a) toast('achievement', a.name, a.blurb); }
    if (e.type === 'seasonLevel') toast('level', `Season of Damp: level ${e.level}`, 'Something soggy has been added to your things.');
    if (e.type === 'pityEarned') toast('pity', 'Pity box earned', 'Dennis has seen enough. It is waiting on the shelf.');
    if (e.type === 'oddsUp') toast('odds', 'The odds just doubled', `Each one is now 1 in ${e.oneIn.toLocaleString('en-AU')} to be the right one.`);
  }
}

// ---------------------------------------------------------------- doing things
export function dispatch(action: Action): GameEvent[] {
  const { state, events } = reduce(game.value, action);
  if (state === game.value) { if (events.length) lastEvents.value = events; return events; }
  batch(() => {
    game.value = state;
    if (events.length) lastEvents.value = events;
    toastsFor(events);
    const r = run(state);
    if (held.length && !busy(r)) { toasts.value = [...toasts.value, ...held].slice(-6); held = []; }
    if (action.type === 'settings') audio.setVolumes(state.settings);
  });
  if (action.type !== 'tick') save(state);
  return events;
}
export const refused = (events: GameEvent[]) => {
  const e = events.find((x) => x.type === 'refused');
  return e?.type === 'refused' ? e : null;
};

export function go(to: Screen) {
  if (screen.value === to) return;
  batch(() => { screen.value = to; say.value = null; });
}

const SOGGY_GAP = 3000;
let lastSoggy = -SOGGY_GAP;
/** Take a box from the shelf. Soggy has a short shuffle between goes, so fast tapping never pays. */
export function takeBox(box: ShelfBoxId | 'pity'): GameEvent[] {
  if (shuffling.value) return [];
  const wait = box === 'soggy' ? lastSoggy + SOGGY_GAP - performance.now() : 0;
  if (wait > 0) {
    shuffling.value = true;
    setTimeout(() => { shuffling.value = false; if (run(game.value).phase === 'shelf') takeBox('soggy'); }, wait);
    return [];
  }
  const events = dispatch({ type: 'take', box });
  const no = refused(events);
  if (no) { audio.sfx('refuse'); line(no.reason === 'lint' ? 'cant-afford' : 'shelf-full'); return events; }
  if (box === 'soggy') lastSoggy = performance.now();
  audio.sfx('take');
  line(`pick-${box}`);
  return events;
}
/** Shop pop-ups turn up between boxes, counted in boxes and never by a clock. */
export function maybePopup() {
  const s = game.value;
  if (!popup.value && s.settings.popups && run(s).phase === 'shelf') popup.value = popupNow(s);
}

export function replaceGame(s: GameState) {
  batch(() => { game.value = s; toasts.value = []; held = []; popup.value = null; say.value = null; });
  save(s);
  audio.setVolumes(s.settings);
}
export const eraseGame = () => replaceGame({ ...newGame(), settings: game.value.settings });

// ---------------------------------------------------------------- lifecycle
export function start() {
  audio.setVolumes(game.value.settings);
  const unlock = () => audio.unlock();
  addEventListener('pointerdown', unlock, { capture: true });
  addEventListener('keydown', unlock, { capture: true });
  addEventListener('storage', (e) => { if (e.key === KEY && e.newValue && e.newValue !== lastWrite) otherTab.value = true; });
  addEventListener('pagehide', () => save(game.value));
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(game.value); });
  setInterval(() => { if (!document.hidden && screen.value !== 'title') dispatch({ type: 'tick', ms: 5000 }); }, 5000);
}
