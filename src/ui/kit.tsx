/** Shared interface parts. Screens build from these so that everything feels like one game. */
import type { ComponentChildren, JSX } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { RARITY, itemValue, rarityOf, type ItemId, type LootItem, type Rarity } from '../core';
import { ITEM } from '../content';
import { ItemArt, SpeechTail } from '../art';
import { audio } from '../audio';
import type { SfxName } from '../audio/names';
import { game, lettersOn } from '../app/store';
import { openDialog } from '../app/back';

type Kids = { children?: ComponentChildren };
const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ');
export { cx };

export const fmt = (n: number) => Math.round(n).toLocaleString('en-AU');
/** 12,300,000 becomes 12.3M where space is tight. */
export const short = (n: number) =>
  n >= 999_500 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e5 ? `${Math.round(n / 1e3)}k` : fmt(n);
export const Fmt = ({ n }: { n: number }) => <>{fmt(n)}</>;

// ---------------------------------------------------------------- words that know which run this is
/** "sock" or "glove", for the run being played. */
export const thing = () => (game.value.run === 'gloves' ? 'glove' : 'sock');
export const things = () => `${thing()}s`;
/**
 * The name to print for a rarity. In Mostly Gloves the common one is a left glove. Pass the item when there is one: a sock from
 * Daily Dennis or the season is still a sock in the second run.
 */
export const rarityName = (rarity: Rarity, item?: ItemId) =>
  (rarity === 'sock' && (item ? /^(glove-|right-glove$)/.test(item) : game.value.run === 'gloves') ? 'Left glove' : RARITY[rarity].name);

// ---------------------------------------------------------------- hooks
/**
 * New controls ignore the first moment after they appear, so a double tap can't press what has just slid under the finger.
 * `const once = useArrival(); <Button onClick={once(sell)}>`. Pass `key` to start the wait again when the controls change.
 */
export function useArrival(ms = 420, key?: unknown) {
  const from = useRef(0); const was = useRef<unknown>(useArrival);
  if (was.current !== key || !from.current) { was.current = key; from.current = performance.now(); }
  return <A extends unknown[]>(fn: (...a: A) => void) => (...a: A) => { if (performance.now() - from.current >= ms) fn(...a); };
}
function useMedia(q: string) {
  const [on, set] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q); const f = () => set(m.matches);
    f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f);
  }, [q]);
  return on;
}
export function useReducedMotion() {
  const sys = useMedia('(prefers-reduced-motion: reduce)');
  const m = game.value.settings.motion;
  return m === 'reduced' || (m === 'system' && sys);
}
/** Phone and desktop are separate designs. Short landscape phones use the phone design. */
export const useLayout = (): 'phone' | 'desktop' => (useMedia('(min-width: 860px) and (min-height: 520px)') ? 'desktop' : 'phone');

/** Keyboard for the current screen. Ignored while typing or while a dialog is open (unless `inDialog`). Letters and digits can be turned off in Settings. Keys are KeyboardEvent.key. */
export function useKeys(map: Record<string, (e: KeyboardEvent) => void>, inDialog = false) {
  const ref = useRef(map); ref.current = map;
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (!inDialog && document.querySelector('[role=dialog]')) return;
      // Enter and Space on a focused control belong to that control.
      if ((e.key === 'Enter' || e.key === ' ') && t.closest('button,a,[role=button],[role=switch]')) return;
      const fn = ref.current[e.key]; if (!fn || (/^[a-z0-9]$/i.test(e.key) && !lettersOn())) return;
      e.preventDefault();
      // Held arrows keep browsing. Anything else is one press, one go.
      if (!e.repeat || e.key.startsWith('Arrow')) fn(e);
    };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, [inDialog]);
}

// ---------------------------------------------------------------- parts
export interface ButtonProps extends Omit<JSX.IntrinsicElements['button'], 'size'> {
  /** lime = the main action, one per view. */
  tone?: 'lime' | 'cream' | 'pink' | 'ink' | 'red' | 'ghost';
  big?: boolean; tilt?: number; sound?: SfxName | null; why?: string;
}
/** A held key is one press: on a button, repeats of Enter and Space do nothing. */
export const noRepeat = (e: KeyboardEvent) => {
  if (e.repeat && (e.key === 'Enter' || e.key === ' ') && (e.target as HTMLElement).closest?.('button,summary,a')) e.preventDefault();
};
/** `why` keeps a button focusable but inert, and says the reason, rather than leaving a dead control. */
export function Button({ tone = 'cream', big, tilt, sound = 'tap', why, class: cl, onClick, children, style, ...rest }: ButtonProps) {
  return (
    <button type="button" {...rest} class={cx('btn', `btn-${tone}`, big && 'btn-big', cl as string)} aria-disabled={why ? true : undefined}
      style={{ ...(style as object), ...(tilt ? { rotate: `${tilt}deg` } : {}) }}
      onClick={(e) => { if (why) { audio.sfx('refuse'); return; } if (sound) audio.sfx(sound); (onClick as ((e: unknown) => void) | undefined)?.(e); }}>
      <span class="btn-face">{children}{why && <small class="btn-why">{why}</small>}</span>
    </button>
  );
}
export const Tag = ({ children, colour = 'var(--cream)', ink = 'var(--ink)', tilt = -2, class: cl }: Kids & { colour?: string; ink?: string; tilt?: number; class?: string }) => (
  <span class={cx('tag', cl)} style={{ background: colour, color: ink, rotate: `${tilt}deg` }}>{children}</span>
);
export const Panel = ({ children, class: cl, ...rest }: JSX.IntrinsicElements['div']) => <div {...rest} class={cx('panel', cl as string)}>{children}</div>;
export const Bubble = ({ children, side = 'left', class: cl }: Kids & { side?: 'left' | 'right' | 'down' | 'up'; class?: string }) => (
  <div class={cx('bubble', `bubble-${side}`, cl)}>{children}<span class="bubble-tail"><SpeechTail /></span></div>
);
export function Meter({ value, max, label, colour = 'var(--pink)' }: { value: number; max: number; label: string; colour?: string }) {
  const v = Math.min(1, max ? value / max : 1);
  return (
    <div class="meter" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(value, max)}>
      <div class="meter-fill" style={{ transform: `scaleX(${v})`, background: colour }} />
    </div>
  );
}
/** Shape plus name, never colour alone. */
export const RarityMark = ({ rarity, name = true, item }: { rarity: Rarity; name?: boolean; item?: ItemId }) => (
  <span class={cx('rarity', `r-${rarity}`)}><span aria-hidden="true">{RARITY[rarity].symbol}</span>{name ? <b>{rarityName(rarity, item)}</b> : <span class="sr">{rarityName(rarity, item)}</span>}</span>
);
export function ItemCard({ loot, size = 'm', name = true, value, fresh, class: cl }: { loot: LootItem; size?: 's' | 'm' | 'l'; name?: boolean; value?: boolean; fresh?: boolean; class?: string }) {
  const def = ITEM[loot.item]; const rarity = rarityOf(loot.item);
  return (
    <div class={cx('card', `card-${size}`, `r-${rarity}`, cl)}>
      <div class="card-art"><ItemArt id={loot.item} laminated={loot.laminated} /></div>
      {name && <div class="card-name">{def?.name ?? 'A mystery'}</div>}
      <div class="card-foot"><RarityMark rarity={rarity} item={loot.item} name={false} />{value && <span>{fmt(itemValue(game.value, loot))}</span>}</div>
      {fresh && <span class="card-new">New</span>}
      {loot.fav && <span class="card-fav" role="img" aria-label="Favourite">♥</span>}
    </div>
  );
}
/** Real dialog semantics: focus moves in, stays in, and goes back. Escape and the browser's Back close it when `onClose` is given. `about` is the id of the words that describe it. */
export function Modal({ title, children, onClose, class: cl, bare, about }: Kids & { title: string; onClose?: () => void; class?: string; bare?: boolean; about?: string }) {
  const ref = useRef<HTMLDivElement>(null); const close = useRef(onClose); close.current = onClose;
  // Before paint, so Back, Escape and focus already belong to the dialog when it is first seen.
  useLayoutEffect(() => {
    const before = document.activeElement as HTMLElement | null; const el = ref.current!;
    const gone = openDialog({ close: () => close.current?.() });
    (el.querySelector<HTMLElement>('[data-autofocus]') ?? el).focus();
    const f = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && close.current) { e.preventDefault(); close.current(); }
      if (e.key !== 'Tab') return;
      const all = [...el.querySelectorAll<HTMLElement>('button,a[href],input,select,textarea,[tabindex="0"]')].filter((x) => !x.hasAttribute('disabled'));
      const first = all[0], last = all.at(-1); if (!first || !last) return;
      if (e.shiftKey && (document.activeElement === first || document.activeElement === el)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    el.addEventListener('keydown', f);
    return () => { gone(); el.removeEventListener('keydown', f); before?.isConnected && before.focus(); };
  }, []);
  return (
    <div class="scrim" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div ref={ref} class={cx('modal', cl)} role="dialog" aria-modal="true" aria-label={title} aria-describedby={about} tabIndex={-1}>
        {!bare && <h2 class="modal-title">{title}</h2>}{children}
      </div>
    </div>
  );
}
/** Say a result to screen reader users straight away. */
export function announce(text: string) { const el = document.getElementById('announce'); if (el) el.textContent = text; }
