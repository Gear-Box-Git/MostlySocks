import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { has, nextKeepsake, restingMood, run, setProgress, type KeepsakeDef, type UpgradeDef } from '../../core';
import { GLOVE_SET, GLOVES, KEEPSAKES, UPGRADES } from '../../content';
import { Dennis, Icon, ItemArt, LintIcon, Room, SpeechTail } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, hush, line, refused, say, speak } from '../../app/store';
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
  // Once a run is finished, about half of what he says is about that.
  useEffect(() => { const t = setTimeout(() => { if (!line('lost-sock') && !(run(game.value).finished && Math.random() < 0.6 && line('after-ending'))) line('idle'); }, 700); return () => clearTimeout(t); }, []);
  // A bubble goes away by itself, once there has been time to read it.
  const speech = say.value?.who === 'dennis' ? say.value : null;
  // When he is given something he has two or three things to say. The next one follows by itself, or straight away if he is tapped.
  const beats = useRef<KeepsakeDef['moment']>([]);
  const more = () => { const b = beats.current.shift(); if (b) speak(b.text, b.mood); else hush(); };
  useEffect(() => { if (!speech) return; const t = setTimeout(more, (beats.current.length ? 2400 : 3500) + speech.text.length * 60); return () => clearTimeout(t); }, [speech?.id]);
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
    if (beats.current.length) { audio.sfx('tap'); more(); return; }
    dispatch({ type: 'poke' }); audio.sfx('poke', { pitch: 0.94 + (pokes.current++ % 5) * 0.05 });
    wobble(body.current); line('poked');
  };
  /** Buys something, then drops it into the picture from above. `after` is what Dennis does about it once it has landed. */
  const buy = (action: Parameters<typeof dispatch>[0], words: string, after: () => void) => {
    const svg = view.current?.querySelector('.rm-room svg'); const before = new Set(svg?.children);
    if (refused(dispatch(action))) { audio.sfx('refuse'); return; }
    announce(words); beats.current = []; hush();
    if (phone) { setOpen(false); grip.current?.focus(); } else document.getElementById('rm-title')?.focus();
    // The new objects are the groups that were not in the picture before.
    requestAnimationFrame(() => {
      const its = still ? [] : [...(svg?.children ?? [])].filter((c) => c.tagName === 'g' && c.hasAttribute('transform') && !before.has(c));
      const wait = phone && !still ? 160 : 0, fall = its.length ? 420 : 0;
      its.forEach((it) => it.animate([{ transform: 'translateY(-1100px) rotate(-8deg)', easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'none', offset: 0.6 }, { transform: 'scale(1.1,.86)', offset: 0.7 }, { transform: 'scale(.97,1.05)', offset: 0.84 }, { transform: 'none' }],
        { duration: fall / 0.6, delay: wait, fill: 'backwards', composite: 'add' }));
      later(() => {
        audio.sfx('upgrade');
        later(after, still ? 0 : 900); // time to look at it before the bubble covers the wall
        if (still) return;
        setHop(true); later(() => setHop(false), 900);
        view.current?.querySelector('.rm-room')?.animate([{ transform: 'none' }, { transform: 'translateY(9px)' }, { transform: 'translateY(-4px)' }, { transform: 'none' }], { duration: 260 });
        for (const [el, n] of [[body.current, 38], [small.current, 60]] as const) el?.animate([{ transform: 'none' }, { transform: `translateY(-${n}px) scale(.97,1.05)`, easing: 'ease-in' }, { transform: 'scale(1.08,.9)' }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
      }, wait + fall);
    });
  };
  const furnish = (u: UpgradeDef) => buy({ type: 'upgrade', id: u.id }, `Bought: ${u.name}. ${u.effectText}`, () => line('upgrade'));
  const give = (k: KeepsakeDef) => buy({ type: 'keepsake', id: k.id }, `Given to Dennis: ${k.name}.`, () => { beats.current = [...((home && k.later) || k.moment)]; more(); });

  const lint = run(s).lint; const own = new Set(s.upgrades); const left = LINE_UP.filter((u) => !own.has(u.id));
  const home = s.runs.socks.finished; const present = nextKeepsake(s); const given = KEEPSAKES.filter((k) => s.keepsakes.includes(k.id));
  const buyable = left.filter((u) => !u.needs || own.has(u.needs)); const wants = [...buyable, ...(present ? [present] : [])].sort((a, b) => a.price - b.price);
  const next = wants[0]; const ready = buyable.filter((u) => lint >= u.price).length, gift = !!present && lint >= present.price;
  const gloves = s.run === 'gloves' ? s.runs.gloves : null; const hands = setProgress(s, GLOVE_SET.id);
  const showing = !phone || open;
  const list = (
    <>
      {gloves && <section class="rm-hands"><h3>{GLOVE_SET.name}, {hands.have} of {hands.of}</h3>
        <ul>{GLOVES.map((d) => { const got = !!s.album[d.id]; return <li key={d.id} class={cx(!got && 'rm-shadow')}><ItemArt id={d.id} /><span class="sr">{got ? d.name : 'Not found yet'}</span></li>; })}</ul>
        <p>{hands.have === hands.of ? GLOVE_SET.perkText : GLOVE_SET.blurb}</p></section>}
      <ul class="rm-list">{left.map((u) => {
        const needs = u.needs && !own.has(u.needs) ? u.needs : ''; const short = u.price - lint;
        return (
          <li key={u.id} class={cx('rm-item', !needs && short <= 0 && 'rm-can')}>
            <div class="rm-words"><h3>{u.name}</h3><p class="rm-effect">{u.effectText}</p><p class="rm-blurb">{(home && u.blurbAfter) || u.blurb}</p></div>
            <Button tone={!needs && short <= 0 ? 'lime' : 'cream'} sound={null} onClick={() => furnish(u)} aria-label={`Buy ${u.name} for ${fmt(u.price)} lint`}
              why={needs ? `Needs ${nameOf(needs)}` : short > 0 ? `${fmt(short)} short` : undefined}><LintIcon size={20} />{fmt(u.price)}</Button>
          </li>
        );
      })}</ul>
      {(present || given.length > 0) && <><h3 class="rm-sub">Things for Dennis</h3><p class="rm-note">{present ? 'They do nothing. He’d never ask.' : 'He’s got all eight. He’s counted.'}</p></>}
      {present && <ul class="rm-list"><li class={cx('rm-item', lint >= present.price && 'rm-can')}>
        <div class="rm-words"><h3>{present.name}</h3><p class="rm-blurb">{present.blurb}</p></div>
        <Button tone={lint >= present.price ? 'pink' : 'cream'} sound={null} onClick={() => give(present)} aria-label={`Give Dennis ${present.name} for ${fmt(present.price)} lint`}
          why={lint < present.price ? `${fmt(present.price - lint)} short` : undefined}><LintIcon size={20} />{fmt(present.price)}</Button></li></ul>}
      {given.length > 0 && <ul class="rm-owned rm-given">{given.map((k) => <li key={k.id}><Icon name="tick" size={18} /><span><b>{k.name}</b></span></li>)}</ul>}
      {!left.length && !present && <p class="rm-all">That’s everything. The room is full, in a good way.</p>}
      {own.size > 0 && <><h3 class="rm-sub">In the room already</h3><ul class="rm-owned">{LINE_UP.filter((u) => own.has(u.id)).map((u) => <li key={u.id}><Icon name="tick" size={18} /><span><b>{u.name}</b>{(home && u.blurbAfter) || u.effectText}</span></li>)}</ul></>}
    </>
  );
  const h = phone ? box.h : Math.min(box.h, box.w / MIN_WIDE), aspect = h ? Math.round((box.w / h) * 50) / 50 : 0;
  const socks = s.runs.socks.socksFound;
  return (
    <div class={cx('rm', gloves && 'rm-gloves', phone ? 'rm-tall' : 'rm-wide', open && phone && 'rm-up')}>
      <h1 class="sr">Dennis’s room</h1>
      <div class="rm-view" ref={view}>
        <div class="rm-stand" style={{ height: `${h}px` }}>
        <div class="rm-room">{aspect > 0 && <Room upgrades={s.upgrades} keepsakes={s.keepsakes} pair={home} gloves={gloves ? { found: gloves.socksFound, done: gloves.finished } : undefined} socks={socks} stickers={s.stickers} aspect={aspect} layout={phone ? 'phone' : 'desktop'} />}</div>
        <div class="rm-pair">
          <button type="button" class="rm-dennis" onClick={poke} aria-label="Poke Dennis"><div ref={body}><Dennis mood={hop ? 'wow' : speech?.mood ?? restingMood(s)} open={hop} talking={!!speech} stickers={s.stickers} look={s.smallDennis && !speech ? 0.5 : 0} /></div></button>
          {s.smallDennis && <button type="button" class="rm-small" aria-label="Poke A Very Small Dennis" onClick={() => { dispatch({ type: 'poke' }); audio.sfx('poke', { pitch: 2 }); wobble(small.current); announce('A Very Small Dennis says something very small.'); }}><div ref={small}><Dennis skin="tiny" mood="happy" look={-0.6} open={has(s, 'cosmetic')} /></div></button>}
          {speech && <div class="rm-bubble" key={speech.id}>{speech.text}{beats.current.length > 0 && <i aria-hidden="true">Tap him for more</i>}<span><SpeechTail /></span></div>}
        </div>
        </div>
      </div>
      <section class="rm-panel" aria-labelledby="rm-title">
        {phone
          ? <button type="button" class="rm-grip" ref={grip} aria-expanded={open} aria-controls="rm-body" onClick={() => { audio.sfx(open ? 'back' : 'tap'); setOpen(!open); }}>
              <span class="rm-handle" aria-hidden="true" />
              <b id="rm-title">Things for the room</b><span class="rm-line">{left.length ? `${own.size} of ${UPGRADES.length} owned.` : `All ${UPGRADES.length} owned.`} {ready ? `You can afford ${ready === 1 ? 'one' : ready}.` : gift ? 'You can afford a present for Dennis.' : next ? `Next: ${fmt(next.price - lint)} to go.` : 'All done.'}</span>
              <span class="rm-more">{open ? 'Close' : 'Look'}</span></button>
          : <header class="rm-head"><h2 id="rm-title" tabIndex={-1}>Things for the room</h2><p>{own.size} of {UPGRADES.length} owned{given.length ? `, ${given.length} of ${KEEPSAKES.length} presents given` : ''}.{ready ? ` You can afford ${ready === 1 ? 'one' : ready} more.` : ''}{gift ? ` ${ready ? 'And' : 'You can afford'} a present for Dennis.` : ''}</p><Meter value={own.size} max={UPGRADES.length} label="Upgrades owned" colour="var(--lime)" /></header>}
        <div class="rm-body" id="rm-body" hidden={!showing}>{showing && list}</div>
      </section>
    </div>
  );
}
