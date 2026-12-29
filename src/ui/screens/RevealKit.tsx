/** Shared by the reveal's scenes: one clock, one set of hurry and skip controls, and the words on the buttons. */
import type { RefObject } from 'preact';
import { memo } from 'preact/compat';
import { useEffect, useRef } from 'preact/hooks';
import {
  BOXES, boxesOpened, fits, isRight, nextStep, passedOver, pityLimit, poolNow, priceOf, rarityOf, revealSpeed, run,
  type BoxId, type GameState, type Goal, type ItemId, type LootItem, type Rarity, type ShelfBoxId,
} from '../../core';
import { GLOVE_SET, ITEM, SETS } from '../../content';
import { ConfettiPiece, ItemArt, type DennisSkin } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, go, hush, line, refused, say, speak, story, storyDue, takeBox } from '../../app/store';
import { fmt } from '../kit';
import { FIRST_SAID } from './RevealWords';

// ---------------------------------------------------------------- the clock
type Kf = Keyframe[] | PropertyIndexedKeyframes;
/** Everything in a scene runs on one clock, so hurrying speeds up picture, cues and sound together. */
export class Clock {
  t = 0;
  onFrame: (() => void) | null = null;
  private cues: { at: number; fn: () => void }[] = [];
  private anims = new Set<Animation>();
  private raf = 0;
  private last = 0;
  private dead = false;
  constructor(public rate = 1) {
    const step = (now: number) => {
      if (this.dead) return;
      if (this.last) this.t += (now - this.last) * this.rate;
      this.last = now;
      while (this.cues[0] && this.cues[0].at <= this.t) { this.cues.shift()!.fn(); if (this.dead) return; }
      this.onFrame?.();
      this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }
  /** `ms` from now, in scene time. */
  after(ms: number, fn: () => void) {
    if (this.dead) return;
    const at = this.t + ms;
    const i = this.cues.findIndex((c) => c.at > at);
    this.cues.splice(i < 0 ? this.cues.length : i, 0, { at, fn });
  }
  play(el: Element | null | undefined, frames: Kf, opts: KeyframeAnimationOptions): Animation | null {
    if (!el || this.dead) return null;
    const a = el.animate(frames, { fill: 'both', ...opts });
    a.playbackRate = this.rate;
    this.anims.add(a);
    return a;
  }
  hurry(rate: number) {
    if (rate <= this.rate) return;
    this.rate = rate;
    for (const a of this.anims) if (a.playState === 'running' || a.pending) a.updatePlaybackRate(rate);
  }
  /** Ends the scene. Elements fall back to their stylesheet, which draws the finished picture. */
  stop() {
    this.dead = true; this.cues = []; cancelAnimationFrame(this.raf);
    for (const a of this.anims) a.cancel();
    this.anims.clear();
  }
}
export const speed = () => revealSpeed(game.value);

/** Set once this box has been skipped, so nothing after it makes the player wait or skip again. */
export const skipping = { on: false };

/** Space or a tap hurries. Holding either, or Escape, skips. A tap on a card is the card's, but holding one skips like anywhere else. */
export function useHurry(root: RefObject<HTMLElement | null>, active: boolean, hurry: () => void, skip: () => void) {
  const f = useRef({ hurry, skip }); f.current = { hurry, skip: () => { skipping.on = true; skip(); } };
  useEffect(() => {
    const el = root.current;
    if (!active || !el) return;
    let hold: ReturnType<typeof setTimeout> | undefined; let down = false;
    const start = () => { clearTimeout(hold); hold = setTimeout(() => { down = false; f.current.skip(); }, 420); };
    const end = () => clearTimeout(hold);
    const key = (e: KeyboardEvent) => {
      if (document.querySelector('[role=dialog]') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape') { e.preventDefault(); f.current.skip(); }
      if (e.key !== ' ') return;
      // Space on a control outside the cards belongs to that control.
      const on = (e.target as HTMLElement).closest?.('button,a,input,select,[role=button],[role=switch]');
      if (on && !on.classList.contains('rv-flip')) return;
      e.preventDefault(); e.stopPropagation();
      if (!e.repeat) { f.current.hurry(); start(); }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key !== ' ') return;
      end(); const on = (e.target as HTMLElement).closest?.('button'); if (!on || on.classList.contains('rv-flip')) e.preventDefault();
    };
    const pd = (e: PointerEvent) => { const own = (e.target as HTMLElement).closest('[data-own-press]'); if (e.button || (own && !own.classList.contains('rv-flip'))) return; down = !own; start(); };
    const pu = (e: PointerEvent) => { end(); if (down && !(e.target as HTMLElement).closest('button')) f.current.hurry(); down = false; };
    const menu = (e: Event) => e.preventDefault();
    addEventListener('keydown', key, true); addEventListener('keyup', up, true);
    el.addEventListener('pointerdown', pd); addEventListener('pointerup', pu); addEventListener('pointercancel', end); el.addEventListener('contextmenu', menu);
    return () => {
      end(); removeEventListener('keydown', key, true); removeEventListener('keyup', up, true);
      el.removeEventListener('pointerdown', pd); removeEventListener('pointerup', pu); removeEventListener('pointercancel', end); el.removeEventListener('contextmenu', menu);
    };
  }, [active]);
}

/** Choices ignore the first moment after they appear, and keys still held from the reveal, so hurrying can't sell a pigeon. */
const LOCK = 420;
/** Hammering keeps them shut, but not for ever: after this long it is somebody trying to press the button. */
const LOCK_MAX = 1500;
export function useArrival(root: RefObject<HTMLElement | null>, on: boolean) {
  const from = useRef(0); const born = useRef(0);
  const early = () => { const now = performance.now(); return now - from.current <= LOCK && now - born.current < LOCK_MAX; };
  useEffect(() => {
    if (!on) return;
    from.current = born.current = performance.now();
    const t = setTimeout(() => {
      const el = root.current; if (!el) return;
      if (document.querySelector('[role=dialog]')) return;
      // Somebody who has gone to look at something else is left there. The scene around this one is not something else.
      const at = document.activeElement; if (at && !at.contains(el) && !el.contains(at)) return;
      (el.querySelector<HTMLElement>('[data-main]') ?? el).focus({ preventScroll: true });
    }, LOCK);
    // Somebody still hammering Space or the screen is still hurrying. Wait until they stop.
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const at = e.target as HTMLElement; const el = root.current; if (el && !at.contains(el) && !el.contains(at)) return;
      if (early()) from.current = performance.now(); else if (!e.repeat) return;
      e.preventDefault(); e.stopPropagation();
    };
    const tap = () => { if (early()) from.current = performance.now(); };
    addEventListener('keydown', key, true); addEventListener('pointerdown', tap, true);
    return () => { clearTimeout(t); removeEventListener('keydown', key, true); removeEventListener('pointerdown', tap, true); };
  }, [on]);
  return (fn: () => void) => () => { if (!early()) fn(); };
}

// ---------------------------------------------------------------- items
/** Item pictures never change, so a redraw around them should cost nothing. */
export const Pic = memo(ItemArt);
export const rand = (n: number) => Math.floor(Math.random() * n);
export const any = <T,>(list: readonly T[]): T => list[rand(list.length)]!;
export const RANK: Record<Rarity, number> = { sock: 0, junk: 1, slaps: 2, ohno: 3, mum: 4 };
export const rank = (l: LootItem) => RANK[rarityOf(l.item)];
export const nameOf = (id: ItemId) => ITEM[id]?.name ?? 'A mystery';
export const poolFor = (rarity: Rarity) => poolNow(game.value, rarity);
/** A picture for a passing card, drawn from the odds printed on the box. */
export function filler(from: BoxId): ItemId {
  let x = Math.random() * 100;
  const order: Rarity[] = ['sock', 'junk', 'slaps', 'ohno', 'mum'];
  const at = order.find((_, i) => (x -= BOXES[from].odds[i]!) < 0) ?? 'sock';
  return any(poolFor(at)).id;
}
/** The first copy ever found of each item gets a New tag. */
export function freshIn(s: GameState, tray: readonly LootItem[]): Set<number> {
  const n = new Map<ItemId, number>(); const out = new Set<number>(); const seen = new Set<ItemId>();
  for (const l of tray) n.set(l.item, (n.get(l.item) ?? 0) + 1);
  for (const l of tray) if (!isRight(l.item) && !seen.has(l.item) && (s.album[l.item] ?? 0) <= n.get(l.item)!) { out.add(l.uid); seen.add(l.item); }
  return out;
}
export const SKIN: Record<BoxId, DennisSkin> = { soggy: 'soggy', nice: 'nice', gamer: 'gamer', corporate: 'corporate', pity: 'pity', daily: 'soggy' };
/** The chance the item had, as printed on its box. */
export const printed = (from: BoxId, rarity: Rarity) => `${BOXES[from].odds[RANK[rarity]]}%`;

// ---------------------------------------------------------------- settling
/** Dearer boxes that were left alone when this one was chosen. A free or pity box in between changes nothing. */
let passed: ShelfBoxId[] = [];
export type Next = ShelfBoxId | 'pity' | 'shelf' | 'album';
/** Where the bright button goes once this lot is dealt with, in words. The rules decide, see `nextStep`. */
export function another(sell: ReadonlySet<number>): { box: Next; text: string; note?: string; /** It takes this sale to pay for it. */ pays?: boolean } {
  const s = game.value; const { trayFrom } = run(s);
  if (trayFrom && BOXES[trayFrom].price) passed = passedOver(s);
  const n = nextStep(s, sell, passed); const price = `${fmt(priceOf(s, n.box))} lint box`;
  const note = n.full ? `Shelf too full for the ${fmt(n.full.price)} lint box` : n.short ? `${fmt(n.short.lint)} lint short of another ${fmt(n.short.price)} box` : undefined;
  if (n.do === 'pity') return { box: 'pity', text: 'take the pity box' };
  if (n.do === 'unwrap') {
    const pays = run(s).lint < priceOf(s, n.box);
    return { box: 'shelf', text: 'unwrap a new Dennis', pays, note: pays ? 'That buys a better box' : n.box === 'gamer' ? 'His updates are done' : 'There’s a better box waiting' };
  }
  if (n.do === 'tidy') return { box: 'album', text: 'make some room', note };
  if (n.box === 'soggy') return { box: 'soggy', text: trayFrom === 'soggy' ? 'take another free box' : 'take the free box', note };
  return { box: n.box, text: trayFrom === n.box ? `take another ${price}` : `take the ${price}`, note };
}
const setItems = (id: string) => [...SETS, GLOVE_SET].find((x) => x.id === id)?.items ?? [];
/** Is this goal a set that one of these things belongs to? */
export const inSet = (g: Goal, items: readonly ItemId[]) => g.kind === 'set' && items.some((i) => setItems(g.id).includes(i));
/** The next goal in words. A set's bare name under a card reads as "this is one of them", so other sets say what they need. */
export const ahead = (g: Goal, items: readonly ItemId[]) => (g.kind === 'set' && !inSet(g, items) ? `Next: ${g.name} needs ${g.left} more` : g.text);
export const roomFor = (kept: readonly LootItem[]) => fits(game.value, kept);

/** When he will have finished being read. */
let readBy = -1e9;
export function settle(sell: number[], next?: Next) {
  const events = dispatch({ type: 'settle', sell });
  if (refused(events)) { audio.sfx('refuse'); return; }
  const sold = events.find((e) => e.type === 'sold');
  const n = sold?.type === 'sold' ? sold.count : 0;
  audio.sfx(n > 1 ? 'sellLots' : n ? 'sell' : 'keep');
  // A piece of his story that nobody can have finished reading goes along to the next screen. Any other remark stays behind.
  const told = say.value?.story && performance.now() < readBy ? say.value : null;
  if (!told) hush();
  if (run(game.value).phase !== 'shelf') return; // an Idea of Dennis was in there too
  if (next === 'album') { go('album'); return; }
  if (next === 'shelf') { if (told) say.value = told; }
  else if (next) { takeBox(next); if (told) say.value = told; }
  else if (!told && !storyDue()) line(n > 1 ? 'sold-lots' : n ? 'sold' : 'kept', { quiet: 0.6 });
}

/** One remark after a reveal, about whatever is most worth remarking on. His own story comes before filler, and often he lets it pass. */
export function remark(tray: readonly LootItem[], fresh: Set<number>, near = false): boolean {
  const s = game.value; const r = run(s);
  if (s.run === 'socks' && boxesOpened(s) <= 1) { speak(FIRST_SAID); return true; }
  const best = tray.reduce((a, b) => (rank(b) > rank(a) ? b : a));
  const k = rarityOf(best.item); const x = Math.random();
  if (k === 'mum' || (k === 'ohno' && (tray.length < 16 || fresh.has(best.uid)))) return line(`got-${k}`);
  if (story()) { readBy = performance.now() + 1800 + (say.value?.text.length ?? 0) * 60; return true; }
  // The exact mirror of the one he lost.
  if (s.run === 'socks' && r.socksFound > 40 && !r.rightFound && tray.length < 16 && tray.some((l) => l.item === 'plain-left') && Math.random() < 0.35 && line('near-match')) return true;
  if (near && x < 0.5) return line('near-miss');
  if (r.pity >= pityLimit(s) - 15 && !r.pityBoxes && x < 0.4) return line('pity-near');
  if (r.pity >= 40 && RANK[k] < 2 && x < 0.12) return line('bad-streak');
  if (fresh.size && x < 0.32) return line('got-new');
  if (!fresh.size && tray.length === 1 && x > 0.88) return line('got-duplicate');
  return line(`got-${k}`, { quiet: k === 'slaps' ? 0.15 : 0.65 });
}

// ---------------------------------------------------------------- confetti
/** Socks, mostly. Thrown by `throwConfetti`, invisible until then. */
export const Confetti = ({ n, el }: { n: number; el: RefObject<HTMLDivElement | null> }) => (
  <div class="rv-confetti" ref={el} aria-hidden="true">
    {Array.from({ length: n }, (_, i) => <i key={i}><ConfettiPiece i={i} gloves={game.value.run === 'gloves'} /></i>)}
  </div>
);
export function throwConfetti(clock: Clock, box: HTMLElement | null, ms = 3200) {
  if (!box) return;
  const w = box.clientWidth, h = box.clientHeight;
  [...box.children].forEach((el, i) => {
    const side = i % 2 ? 1 : -1; const dx = side * (0.08 + Math.random() * 0.46) * w; const up = -(0.35 + Math.random() * 0.45) * h;
    const turn = side * (200 + Math.random() * 500);
    clock.play(el, [
      { transform: 'translate(0,0) scale(.3) rotate(0deg)', opacity: 1, easing: 'cubic-bezier(.1,.7,.4,1)' },
      { transform: `translate(${dx * 0.75}px,${up}px) scale(1) rotate(${turn * 0.5}deg)`, opacity: 1, offset: 0.3, easing: 'cubic-bezier(.5,0,.8,.6)' },
      { transform: `translate(${dx}px,${h * 0.75}px) scale(1) rotate(${turn}deg)`, opacity: 1 },
    ], { duration: ms * (0.75 + Math.random() * 0.4), delay: Math.random() * 260 });
  });
}
