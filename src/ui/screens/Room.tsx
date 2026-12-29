import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { has, run, type UpgradeDef } from '../../core';
import { UPGRADES } from '../../content';
import { Dennis, Icon, LintIcon, Room, SpeechTail } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, hush, line, refused, say } from '../../app/store';
import { Button, Meter, announce, cx, fmt, useKeys, useLayout, useReducedMotion } from '../kit';
import './Room.css';

const LINE_UP = [...UPGRADES].sort((a, b) => a.price - b.price);
const nameOf = (id?: string) => UPGRADES.find((u) => u.id === id)?.name ?? '';

/** A phone on its side has no height for a sheet, so the list sits beside the room there too. */
const LOW = '(max-height: 519px)';
function useLow() {
  const [low, set] = useState(() => matchMedia(LOW).matches);
  useEffect(() => { const m = matchMedia(LOW), f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  return low;
}
/** Narrower than this and the desktop furniture would be cut off, so the wall gets taller instead. */
const MIN_WIDE = 1.32;

export function RoomScreen() {
  const s = game.value; const low = useLow(); const phone = useLayout() === 'phone' && !low; const still = useReducedMotion();
  const [open, setOpen] = useState(false); const [hop, setHop] = useState(false); const [box, setBox] = useState({ w: 0, h: 0 });
  const view = useRef<HTMLDivElement>(null); const body = useRef<HTMLDivElement>(null); const small = useRef<HTMLDivElement>(null);
  const grip = useRef<HTMLButtonElement>(null); const pokes = useRef(0); const waits = useRef<number[]>([]);
  const later = (f: () => void, ms: number) => { waits.current.push(window.setTimeout(f, ms)); };
  useEffect(() => () => waits.current.forEach(clearTimeout), []);
  // The room is where he tells the old stories, one at a time. Otherwise he just says hello.
  useEffect(() => { const t = setTimeout(() => { if (!line('lost-sock')) line('idle'); }, 700); return () => clearTimeout(t); }, []);
  // A bubble goes away by itself, once there has been time to read it.
  const speech = say.value?.who === 'dennis' ? say.value : null;
  useEffect(() => { if (!speech) return; const t = setTimeout(hush, 3500 + speech.text.length * 60); return () => clearTimeout(t); }, [speech?.id]);
  useLayoutEffect(() => {
    const el = view.current!; const read = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    read(); const o = new ResizeObserver(read); o.observe(el); return () => o.disconnect();
  }, []);
  useKeys({ Escape: () => { if (phone && open) shut(); } });
  const shut = () => { setOpen(false); grip.current?.focus(); };

  const wobble = (el: HTMLElement | null) => {
    if (!still) el?.animate([{ transform: 'none' }, { transform: 'scale(1.1,.86)', offset: 0.25 }, { transform: 'scale(.95,1.08)', offset: 0.55 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
  };
  const poke = () => {
    dispatch({ type: 'poke' }); audio.sfx('poke', { pitch: 0.94 + (pokes.current++ % 5) * 0.05 });
    wobble(body.current); line('poked');
  };
  const buy = (u: UpgradeDef) => {
    const svg = view.current?.querySelector('.rm-room svg'); const before = new Set(svg?.children);
    if (refused(dispatch({ type: 'upgrade', id: u.id }))) { audio.sfx('refuse'); return; }
    announce(`Bought: ${u.name}. ${u.effectText}`);
    if (phone) { setOpen(false); grip.current?.focus(); } else document.getElementById('rm-title')?.focus();
    // The new object is the one group that was not in the picture before. It falls in from above.
    requestAnimationFrame(() => {
      const it = still ? undefined : [...(svg?.children ?? [])].find((c) => c.tagName === 'g' && c.hasAttribute('transform') && !before.has(c));
      const wait = phone && !still ? 160 : 0, fall = it ? 420 : 0;
      it?.animate([{ transform: 'translateY(-1100px) rotate(-8deg)', easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'none', offset: 0.6 }, { transform: 'scale(1.1,.86)', offset: 0.7 }, { transform: 'scale(.97,1.05)', offset: 0.84 }, { transform: 'none' }],
        { duration: fall / 0.6, delay: wait, fill: 'backwards', composite: 'add' });
      later(() => {
        audio.sfx('upgrade'); line('upgrade');
        if (still) return;
        setHop(true); later(() => setHop(false), 900);
        view.current?.querySelector('.rm-room')?.animate([{ transform: 'none' }, { transform: 'translateY(9px)' }, { transform: 'translateY(-4px)' }, { transform: 'none' }], { duration: 260 });
        for (const [el, n] of [[body.current, 38], [small.current, 60]] as const) el?.animate([{ transform: 'none' }, { transform: `translateY(-${n}px) scale(.97,1.05)`, easing: 'ease-in' }, { transform: 'scale(1.08,.9)' }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
      }, wait + fall);
    });
  };

  const lint = run(s).lint; const own = new Set(s.upgrades); const left = LINE_UP.filter((u) => !own.has(u.id));
  const next = left.find((u) => !u.needs || own.has(u.needs));
  const ready = left.filter((u) => lint >= u.price && (!u.needs || own.has(u.needs))).length;
  const showing = !phone || open;
  const list = (
    <>
      <ul class="rm-list">{left.map((u) => {
        const needs = u.needs && !own.has(u.needs) ? u.needs : ''; const short = u.price - lint;
        return (
          <li key={u.id} class={cx('rm-item', !needs && short <= 0 && 'rm-can')}>
            <div class="rm-words"><h3>{u.name}</h3><p class="rm-effect">{u.effectText}</p><p class="rm-blurb">{u.blurb}</p></div>
            <Button tone={!needs && short <= 0 ? 'lime' : 'cream'} sound={null} onClick={() => buy(u)} aria-label={`Buy ${u.name} for ${fmt(u.price)} lint`}
              why={needs ? `Needs ${nameOf(needs)}` : short > 0 ? `${fmt(short)} short` : undefined}><LintIcon size={20} />{fmt(u.price)}</Button>
          </li>
        );
      })}</ul>
      {!left.length && <p class="rm-all">That’s everything. The room is full, in a good way.</p>}
      {own.size > 0 && <><h3 class="rm-sub">In the room already</h3><ul class="rm-owned">{LINE_UP.filter((u) => own.has(u.id)).map((u) => <li key={u.id}><Icon name="tick" size={18} /><span><b>{u.name}</b>{u.effectText}</span></li>)}</ul></>}
    </>
  );
  const h = phone ? box.h : Math.min(box.h, box.w / MIN_WIDE), aspect = h ? Math.round((box.w / h) * 50) / 50 : 0;
  const socks = s.runs.socks.socksFound;
  return (
    <div class={cx('rm', phone ? 'rm-tall' : 'rm-wide', open && phone && 'rm-up')}>
      <h1 class="sr">Dennis’s room</h1>
      <div class="rm-view" ref={view}>
        <div class="rm-stand" style={{ height: `${h}px` }}>
        <div class="rm-room">{aspect > 0 && <Room upgrades={s.upgrades} socks={socks} stickers={s.stickers} aspect={aspect} layout={phone ? 'phone' : 'desktop'} />}</div>
        <div class="rm-pair">
          <button type="button" class="rm-dennis" onClick={poke} aria-label="Poke Dennis"><div ref={body}><Dennis mood={hop ? 'wow' : speech?.mood ?? (own.size > 9 ? 'happy' : 'meh')} open={hop} talking={!!speech} stickers={s.stickers} look={s.smallDennis && !speech ? 0.5 : 0} /></div></button>
          {s.smallDennis && <button type="button" class="rm-small" aria-label="Poke A Very Small Dennis" onClick={() => { dispatch({ type: 'poke' }); audio.sfx('poke', { pitch: 2 }); wobble(small.current); announce('A Very Small Dennis says something very small.'); }}><div ref={small}><Dennis skin="tiny" mood="happy" look={-0.6} open={has(s, 'cosmetic')} /></div></button>}
          {speech && <div class="rm-bubble" key={speech.id}>{speech.text}<span><SpeechTail /></span></div>}
        </div>
        </div>
      </div>
      <section class="rm-panel" aria-labelledby="rm-title">
        {phone
          ? <button type="button" class="rm-grip" ref={grip} aria-expanded={open} aria-controls="rm-body" onClick={() => { audio.sfx(open ? 'back' : 'tap'); setOpen(!open); }}>
              <span class="rm-handle" aria-hidden="true" />
              <b id="rm-title">Things for the room</b><span class="rm-line">{own.size} of {UPGRADES.length} owned. {ready ? `You can afford ${ready === 1 ? 'one' : ready}.` : next ? `Next: ${fmt(next.price - lint)} lint short.` : 'All done.'}</span>
              <span class="rm-more">{open ? 'Close' : 'Look'}</span></button>
          : <header class="rm-head"><h2 id="rm-title" tabIndex={-1}>Things for the room</h2><p>{own.size} of {UPGRADES.length} owned{ready ? `, and you can afford ${ready === 1 ? 'one' : ready} more` : ''}</p><Meter value={own.size} max={UPGRADES.length} label="Upgrades owned" colour="var(--lime)" /></header>}
        <div class="rm-body" id="rm-body" hidden={!showing}>{showing && list}</div>
      </section>
    </div>
  );
}
