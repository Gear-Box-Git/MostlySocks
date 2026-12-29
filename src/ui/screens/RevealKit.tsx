/** Shared by the reveal's scenes: one clock, one set of hurry and skip controls, and the words on the buttons. */
import type { RefObject } from 'preact';
import { memo } from 'preact/compat';
import { useEffect, useRef } from 'preact/hooks';
import {
  BOXES, fits, isRight, itemValue, pityLimit, priceOf, rarityOf, revealSpeed, run, SHELF_BOXES, shelfCap, shelfUsed,
  type BoxId, type GameState, type ItemId, type LootItem, type Rarity, type ShelfBoxId,
} from '../../core';
import { GLOVES, ITEM, ITEMS_BY_RARITY } from '../../content';
import { ConfettiPiece, ItemArt, type DennisSkin } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, line, refused, takeBox } from '../../app/store';
import { fmt } from '../kit';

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

/** Space or a tap hurries. Holding either, or Escape, skips. */
export function useHurry(root: RefObject<HTMLElement | null>, active: boolean, hurry: () => void, skip: () => void) {
  const f = useRef({ hurry, skip }); f.current = { hurry, skip };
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
      e.preventDefault(); e.stopPropagation();
      if (!e.repeat) { f.current.hurry(); start(); }
    };
    const up = (e: KeyboardEvent) => { if (e.key === ' ') { e.preventDefault(); end(); } };
    const pd = (e: PointerEvent) => { if (e.button || (e.target as HTMLElement).closest('[data-own-press]')) return; down = true; start(); };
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
export function useArrival(root: RefObject<HTMLElement | null>, on: boolean) {
  const from = useRef(0);
  useEffect(() => {
    if (!on) return;
    from.current = performance.now();
    const t = setTimeout(() => {
      const el = root.current; if (!el) return;
      if (document.querySelector('[role=dialog]')) return;
      (el.querySelector<HTMLElement>('[data-main]') ?? el).focus({ preventScroll: true });
    }, LOCK);
    // Somebody still hammering Space or the screen is still hurrying. Wait until they stop.
    const early = () => performance.now() - from.current < LOCK;
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (early()) from.current = performance.now(); else if (!e.repeat) return;
      e.preventDefault(); e.stopPropagation();
    };
    const tap = () => { if (early()) from.current = performance.now(); };
    addEventListener('keydown', key, true); addEventListener('pointerdown', tap, true);
    return () => { clearTimeout(t); removeEventListener('keydown', key, true); removeEventListener('pointerdown', tap, true); };
  }, [on]);
  return (fn: () => void) => () => { if (performance.now() - from.current > LOCK) fn(); };
}

// ---------------------------------------------------------------- items
/** Item pictures never change, so a redraw around them should cost nothing. */
export const Pic = memo(ItemArt);
export const rand = (n: number) => Math.floor(Math.random() * n);
export const any = <T,>(list: readonly T[]): T => list[rand(list.length)]!;
export const RANK: Record<Rarity, number> = { sock: 0, junk: 1, slaps: 2, ohno: 3, mum: 4 };
export const rank = (l: LootItem) => RANK[rarityOf(l.item)];
export const nameOf = (id: ItemId) => ITEM[id]?.name ?? 'A mystery';
export const poolFor = (rarity: Rarity) => (rarity === 'sock' && game.value.run === 'gloves' ? GLOVES : ITEMS_BY_RARITY[rarity]);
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
/** The same box again, after this lot is dealt with: what it costs, or why not. */
export function another(from: BoxId | null, sold: readonly LootItem[], kept: readonly LootItem[]) {
  const s = game.value; const r = run(s);
  const box: ShelfBoxId = SHELF_BOXES.includes(from as ShelfBoxId) ? (from as ShelfBoxId) : 'soggy';
  const price = priceOf(s, box);
  const short = price - r.lint - sold.reduce((n, l) => n + itemValue(s, l), 0);
  const then = { ...r, shelf: [...r.shelf, ...kept] };
  const after = { ...s, runs: s.run === 'gloves' ? { ...s.runs, gloves: then } : { ...s.runs, socks: then } };
  const why = short > 0 ? `${fmt(short)} lint short`
    : box !== 'soggy' && shelfUsed(after) > shelfCap(s) * 0.9 ? 'The shelf is too full for another' : undefined;
  return { box, text: price ? `another ${fmt(price)} lint box` : 'another free box', why };
}
export const roomFor = (kept: readonly LootItem[]) => fits(game.value, kept);

export function settle(sell: number[], next?: ShelfBoxId) {
  const events = dispatch({ type: 'settle', sell });
  if (refused(events)) { audio.sfx('refuse'); return; }
  const sold = events.find((e) => e.type === 'sold');
  const n = sold?.type === 'sold' ? sold.count : 0;
  audio.sfx(n > 1 ? 'sellLots' : n ? 'sell' : 'keep');
  if (run(game.value).phase !== 'shelf') return; // an Idea of Dennis was in there too
  if (next) takeBox(next);
  else if (Math.random() < 0.4) line(n > 1 ? 'sold-lots' : n ? 'sold' : 'kept');
}

/** One remark after a reveal, about whatever is most worth remarking on. Often he lets it pass. */
export function remark(tray: readonly LootItem[], fresh: Set<number>, near = false) {
  const s = game.value; const r = run(s);
  const best = tray.reduce((a, b) => (rank(b) > rank(a) ? b : a));
  const k = rarityOf(best.item); const x = Math.random();
  const limit = pityLimit(s);
  if (k === 'mum' || k === 'ohno') return line(`got-${k}`);
  if (near && x < 0.4) return line('near-miss');
  if (r.pity >= limit - 15 && x < 0.55) return line('pity-near');
  if (r.pity >= 40 && k !== 'slaps' && x < 0.12) return line('bad-streak');
  if (fresh.size && x < 0.5) return line('got-new');
  if (!fresh.size && tray.length === 1 && x > 0.8) return line('got-duplicate');
  return x < 0.9 ? line(`got-${k}`) : false;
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
