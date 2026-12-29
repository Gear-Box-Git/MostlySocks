/** A handful of items: face-down cardboard cards. Flip them, or slam them. The best one glows and goes last. */
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { isRight, rarityOf, type LootItem } from '../../core';
import { Burst } from '../../art';
import { audio } from '../../audio';
import { Button, RarityMark, announce, cx, rarityName, useReducedMotion } from '../kit';
import { SkipButton } from './RevealBig';
import { Pic, Clock, RANK, nameOf, speed, useHurry } from './RevealKit';

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen'];
/** Columns that make the cards biggest. The last card gets a little more room for its glow. */
function columns(n: number, w: number, h: number) {
  let best = 1, size = 0;
  for (let c = 1; c <= n; c++) { const s = Math.min(w / c, h / Math.ceil(n / c) / 1.27); if (s > size + 0.5) { size = s; best = c; } }
  return { cols: best, size: Math.min(260, size) };
}

export function Tens({ items, onDone }: { items: LootItem[]; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null); const grid = useRef<HTMLDivElement>(null); const deck = useRef<HTMLDivElement>(null);
  const clock = useRef<Clock>(undefined); const over = useRef(false); const slamming = useRef(false);
  const reduced = useReducedMotion(); const n = items.length;
  const [up, setUp] = useState<boolean[]>(() => items.map(() => false)); const now = useRef(up);
  const [box, setBox] = useState({ cols: 5, size: 90 }); const [at, setAt] = useState(0); const [slam, setSlam] = useState(false); const [rule, setRule] = useState(0);
  const right = isRight(items[n - 1]!.item);
  const left = up.filter((x) => !x).length;

  useLayoutEffect(() => {
    const el = grid.current!; const fit = () => setBox(columns(n, el.clientWidth, el.clientHeight));
    fit(); const o = new ResizeObserver(fit); o.observe(el); return () => o.disconnect();
  }, []);
  useLayoutEffect(() => {
    const c = (clock.current = new Clock(speed()));
    root.current!.querySelectorAll('.rv-flip').forEach((el, i) => {
      if (reduced) c.play(el, { opacity: [0, 1] }, { duration: 300 });
      else c.play(el, [{ transform: 'translateY(-46px) rotate(-8deg) scale(1.1)', opacity: 0 }, { transform: 'translateY(3px) rotate(1deg)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: i * 38, easing: 'ease-in', fill: 'backwards' });
      if (i % 2) c.after(i * 38 + 190, () => audio.sfx('flip', { pitch: 0.7 }));
    });
    const t = setTimeout(() => card(0)?.focus({ preventScroll: true }), 60);
    return () => { clearTimeout(t); clock.current?.stop(); };
  }, []);
  const card = (i: number) => root.current?.querySelectorAll<HTMLElement>('.rv-flip')[i];
  const finish = () => { if (over.current) return; over.current = true; clock.current?.stop(); onDone(); };

  const flip = (i: number, quick = false) => {
    if (over.current || now.current[i]) return;
    const last = i === n - 1; const c = clock.current!; const el = card(i)!; const loot = items[i]!; const rarity = rarityOf(loot.item);
    if (last && now.current.some((x, j) => !x && j !== i)) {
      // The glowing one keeps its place in the queue.
      audio.sfx('refuse'); announce('Last one. Rules are rules.');
      const mine = rule + 1; setRule(mine); c.after(1900, () => setRule((x) => (x === mine ? 0 : x)));
      if (!reduced) c.play(el, [0, -7, 7, -6, 5, -3, 0].map((r) => ({ transform: `rotate(${r}deg)` })), { duration: 420, fill: 'none' });
      return;
    }
    if (last && right) { c.after(900, finish); return; }
    now.current = now.current.map((x, j) => x || j === i); setUp(now.current);
    const inner = el.querySelector('.rv-flip-in');
    const ms = reduced ? 220 : last ? 760 : quick ? 330 : 420;
    if (reduced) c.play(inner, { opacity: [0, 1] }, { duration: ms, fill: 'none' });
    else {
      const side = i % 2 ? 1 : -1; const lift = last ? 1.5 : 1.22;
      c.play(inner, [
        { transform: 'rotateY(180deg)', easing: 'cubic-bezier(.4,0,.8,.7)' },
        { transform: `translateY(-14%) scale(${lift}) rotateY(${last ? 100 : 80}deg) rotateZ(${side * 5}deg)`, offset: 0.45, easing: 'cubic-bezier(.2,.4,.6,1)' },
        { transform: `translateY(-10%) scale(${lift}) rotateY(-10deg) rotateZ(${side * 2}deg)`, offset: 0.74, easing: 'cubic-bezier(.7,0,1,.6)' },
        { transform: 'scale(.95) rotateY(0deg)', offset: 0.92 }, { transform: 'rotateY(0deg)' },
      ], { duration: ms, fill: 'none' });
      c.after(ms * 0.88, () => {
        el.querySelectorAll('.rv-dust i').forEach((d, k) => { const a = (k / 6) * Math.PI * 2 + i; c.play(d, [{ transform: 'translate(0,0) scale(.5)', opacity: 0.9 }, { transform: `translate(${Math.cos(a) * box.size * 0.72}px,${Math.sin(a) * box.size * 0.8}px) scale(1.2)`, opacity: 0 }], { duration: 360, easing: 'ease-out', fill: 'none' }); });
        c.play(deck.current, [{ transform: 'none' }, { transform: `translateY(${last ? 6 : 2.5}px)` }, { transform: 'none' }], { duration: 110, fill: 'none' });
        audio.sfx('slam', { pitch: last ? 1 : 1.5 });
      });
    }
    audio.sfx(last ? 'flipGlow' : 'flip', { pitch: quick ? 0.9 + i * 0.045 : 1 });
    if (!quick || last) announce(`${nameOf(loot.item)}, ${rarityName(rarity)}.`);
    c.after(ms * 0.9, () => {
      if (last) { if (RANK[rarity] < 3) audio.fanfare(rarity); return; }
      if (!quick && RANK[rarity] >= 2) audio.fanfare(rarity === 'mum' ? 'slaps' : rarity);
    });
    if (last) { c.after(ms + (RANK[rarity] >= 3 ? 420 : 1000), finish); return; }
    if (!quick) { const to = now.current.findIndex((x) => !x); if (to >= 0) { setAt(to); setTimeout(() => card(to)?.focus({ preventScroll: true }), 0); } }
  };
  const slamAll = () => {
    if (slamming.current || over.current) return;
    slamming.current = true; setSlam(true); root.current?.focus({ preventScroll: true });
    const c = clock.current!; const todo = now.current.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0 && i < n - 1);
    todo.forEach((i, k) => c.after(80 + k * 105, () => flip(i, true)));
    const wait = todo.length ? todo.length * 105 + 520 : 80;
    c.after(wait - 60, () => { const el = card(n - 1); if (!reduced && el) c.play(el, [0, -4, 5, -6, 6, -4, 0].map((r) => ({ transform: `rotate(${r}deg) scale(${1 + Math.abs(r) / 90})` })), { duration: 520, fill: 'none' }); });
    c.after(wait + 480, () => flip(n - 1, true));
  };
  useHurry(root, true, () => { if (!slamming.current && now.current.some((x) => !x)) slamAll(); else clock.current?.hurry(speed() * 3); }, finish);

  const move = (e: KeyboardEvent, i: number) => {
    const d = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: box.cols, ArrowUp: -box.cols } as Record<string, number>)[e.key];
    if (!d) return;
    e.preventDefault(); const to = Math.max(0, Math.min(n - 1, i + d)); setAt(to); card(to)?.focus();
  };
  return (
    <div class="rv rv-tens" ref={root} tabIndex={-1}>
      <h1>{WORDS[n] ?? n} boxes, no regrets</h1>
      <div class="rv-grid" ref={grid} role="group" aria-label="Face-down cards. Arrows move, Enter flips.">
        <div class="rv-deck" ref={deck} style={{ '--size': `${box.size}px`, '--cols': box.cols }}>
        {items.map((l, i) => {
          const last = i === n - 1; const rarity = rarityOf(l.item);
          return (
            <button type="button" key={l.uid} data-own-press class={cx('rv-flip', up[i] && 'is-up', last && 'is-glow', left === 1 && last && 'is-next')} tabIndex={i === at ? 0 : -1}
              aria-label={up[i] ? `${nameOf(l.item)}, ${rarityName(rarity)}` : `Card ${i + 1} of ${n}, face down${last ? ', glowing, goes last' : ''}`}
              onClick={() => { if (!slamming.current) flip(i); }} onKeyDown={(e) => move(e, i)} onFocus={() => setAt(i)}>
              {last && <span class="rv-glow"><Burst colour="#ffdd1f" spin={!reduced} /></span>}
              <span class="rv-dust">{Array.from({ length: 6 }, (_, k) => <i key={k} />)}</span>
              <span class="rv-flip-in">
                <span class="rv-back"><b>?</b></span>
                {!(last && right) && <span class={cx('rv-front', `r-${rarity}`)}><span class="rv-card-art"><Pic id={l.item} laminated={l.laminated} /></span><span class="rv-card-foot">{up[i] && <RarityMark rarity={rarity} name={false} />}</span></span>}
              </span>
              {last && rule > 0 && <span key={rule} class="rv-rule" aria-hidden="true">Last one. Rules are rules.</span>}
            </button>
          );
        })}
        </div>
      </div>
      <div class="rv-bar">
        <span class="rv-count" aria-hidden="true">{left ? `${left} to go` : 'That’s the lot'}</span>
        <Button tone="lime" big data-own-press sound={null} onClick={slamAll} why={slam ? ' ' : undefined} class={cx('rv-slam', slam && 'is-off')}>{slam && right && left === 1 ? 'One more…' : left > 1 ? 'Slam them all' : 'Slam it'}</Button>
        <SkipButton onSkip={finish} />
      </div>
    </div>
  );
}
