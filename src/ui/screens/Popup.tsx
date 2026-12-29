import { useEffect, useRef, useState } from 'preact/hooks';
import { run, type ShopPopup } from '../../core';
import { ITEM, STICKERS } from '../../content';
import { Dennis, Icon, ItemArt, LintIcon, Sticker } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, line, popup as current, refused, say as speech } from '../../app/store';
import { Button, Modal, announce, cx, fmt, useReducedMotion } from '../kit';
import './Popup.css';

const DODGES = 2;

/** An offer nobody needs. The price is always on it, and No always works. */
export function ShopPopupDialog({ popup: p }: { popup: ShopPopup }) {
  const s = game.value; const still = useReducedMotion(); const lint = run(s).lint;
  const [ended, setEnded] = useState<string | null>(null); const [at, setAt] = useState({ x: 0, y: 0, n: 0 });
  const no = useRef<HTMLDivElement>(null); const yes = useRef<HTMLDivElement>(null); const card = useRef<HTMLDivElement>(null);
  const keys = useRef(false); const busy = useRef(0);
  const close = () => { current.value = null; }; const short = p.price - lint;
  useEffect(() => {
    audio.sfx('popup'); const t = setTimeout(() => line('shop-popup', { popup: p.id }), 350);
    const k = () => { keys.current = true; }; addEventListener('keydown', k, true);
    return () => { clearTimeout(t); removeEventListener('keydown', k, true); };
  }, []);
  // The result stays for a moment, or until it is dismissed. Keyboard players dismiss it themselves.
  useEffect(() => { if (ended) card.current?.querySelector<HTMLElement>('.pp-done button')?.focus(); }, [ended]);
  useEffect(() => { if (!ended || keys.current) return; const t = setTimeout(() => { if (!keys.current) close(); }, 6000); return () => clearTimeout(t); }, [ended]);

  const answer = (say: boolean) => {
    const bad = refused(dispatch({ type: 'popup', id: p.id, yes: say }));
    if (bad) { if (bad.reason === 'lint') audio.sfx('refuse'); else close(); return; }
    line(say ? 'shop-yes' : 'shop-no');
    if (!say) { audio.sfx('back'); close(); return; }
    audio.sfx(p.price ? 'sell' : 'keep');
    const g = p.gives;
    const got = g.kind === 'lint' ? `You got ${fmt(g.amount)} lint.` : g.kind === 'sticker' ? `Dennis is now wearing “${STICKERS.find((x) => x.id === g.id)?.name ?? 'a sticker'}”.`
      : g.kind === 'sock' ? `You got one ${ITEM[g.item]?.name ?? 'left sock'}. It is on your shelf.` : 'You got nothing, exactly as described.';
    setEnded(got); announce(got);
  };

  /** Twice at most, inside the card, never over Yes. Not for keys, screen readers, reduced motion or large text. */
  const dodge = (e: PointerEvent, touch: boolean) => {
    // Nobody who can't say yes should have to chase the no.
    const clear = short > 0 || keys.current || still || s.settings.textSize === 'large' || at.n >= DODGES;
    if (clear || performance.now() - busy.current < 180) return;
    // Taps made by a screen reader arrive as a point with no size.
    if (touch ? e.pointerType !== 'touch' || e.width <= 1 : e.pointerType !== 'mouse') return;
    const box = no.current!.getBoundingClientRect(), c = card.current!.getBoundingClientRect(), y = yes.current!.getBoundingClientRect();
    const spots: { x: number; y: number; far: number }[] = [];
    const top = Math.max(c.top, 0) + 64, bottom = Math.min(c.bottom, innerHeight) - box.height - 8;
    for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) {
      const l = c.left + 10 + ((c.width - box.width - 20) * i) / 6, t = top + ((bottom - top) * j) / 6;
      if (l < y.right + 14 && l + box.width > y.left - 14 && t < y.bottom + 14 && t + box.height > y.top - 14) continue;
      const far = Math.hypot(l + box.width / 2 - e.clientX, t + box.height / 2 - e.clientY);
      if (far > 110) spots.push({ x: at.x + l - box.left, y: at.y + t - box.top, far });
    }
    // The nearest place that is still away from the pointer: a shuffle, not an escape.
    // The second time it goes home, out of breath, and stays there.
    const home = { x: box.left - at.x + box.width / 2, y: box.top - at.y + box.height / 2 };
    spots.sort((a, b) => a.far - b.far); const to = at.n && Math.hypot(home.x - e.clientX, home.y - e.clientY) > 90 ? { x: 0, y: 0 } : spots[0]; if (!to) return;
    busy.current = performance.now(); if (touch) e.preventDefault();
    audio.sfx('dodge', { pitch: 1 + at.n * 0.15 }); setAt({ x: to.x, y: to.y, n: at.n + 1 });
  };

  const [first, ...rest] = p.lines; const g = p.gives;
  return (
    <Modal title={p.title.replace('*', '')} bare class="pp" about={ended ? undefined : 'pp-what'} onClose={ended ? close : () => answer(false)}>
      <div class="pp-card" ref={card}>
        <h2 class="pp-title">{ended ? 'All done' : p.title}</h2>
        {ended ? (
          <div class="pp-done">
            <div class="pp-pic">{g.kind === 'sock' ? <ItemArt id={g.item} /> : g.kind === 'sticker' ? <Sticker id={g.id} /> : g.kind === 'lint' ? <LintIcon size="100%" /> : <Dennis skin="nice" mood="happy" />}</div>
            <p class="pp-got">{ended}</p>
            <p>{p.price ? `It cost ${fmt(p.price)} lint.` : 'It was free.'}</p>
            {speech.value?.who === 'dennis' && <p class="pp-says">Dennis: “{speech.value.text}”</p>}
            <Button tone="lime" onClick={close}>Righto</Button>
          </div>
        ) : (
          <>
            <div class="pp-pitch">
              <div class="pp-pic"><Dennis skin="nice" mood="happy" /></div>
              <div class="pp-words"><p class="pp-lead">{first}</p>{rest.map((l) => <p key={l}>{l}</p>)}</div>
              {p.was && <p class="pp-was">{p.was}</p>}
            </div>
            <p class="pp-price" id="pp-price">{p.price ? <><LintIcon size={26} /><b>{fmt(p.price)} lint</b><span>You have {fmt(lint)}.</span></> : <><Icon name="tick" size={22} /><b>Free</b><span>No lint needed.</span></>}</p>
            <div class="pp-acts">
              <div ref={yes} class="pp-yes"><Button tone="lime" big sound={null} why={short > 0 ? `You are ${fmt(short)} lint short` : undefined} onClick={() => answer(true)}>{p.yes}<small class="pp-pay">{p.price ? `Pay ${fmt(p.price)} lint` : 'Free'}</small></Button></div>
              <div ref={no} class={cx('pp-no', at.n >= DODGES && 'pp-puffed')} style={{ transform: `translate(${at.x}px,${at.y}px)` }}
                onPointerEnter={(e) => dodge(e, false)} onPointerDown={(e) => dodge(e, true)}>
                <button type="button" class="btn" onClick={() => { if (keys.current || performance.now() - busy.current > 350) answer(false); }}><span class="btn-face">{p.no}</span></button>{at.n >= DODGES && <small aria-hidden="true">out of breath</small>}
              </div>
            </div>
            <p class="pp-small" id="pp-what">{p.small}</p>
          </>
        )}
      </div>
      <div class="pp-peek" aria-hidden="true"><Dennis mood={ended ? 'suspicious' : 'happy'} />{!ended && speech.value?.who === 'dennis' && <p class="pp-bub" key={speech.value.id}>{speech.value.text}</p>}</div>
    </Modal>
  );
}
