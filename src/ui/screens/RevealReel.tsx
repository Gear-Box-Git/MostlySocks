/** One item: Dennis's tongue, then keep or sell, all in the one picture so nothing has to be waited for twice. */
import type { RefObject } from 'preact';
import { memo } from 'preact/compat';
import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { boxesOpened, isRight, itemValue, nextGoal, rarityOf, run, settled, usualSell, type BoxId, type DennisMood, type ItemId, type LootItem, type Rarity } from '../../core';
import { ITEM, RIGHT_GLOVE_ITEM, RIGHT_SOCK_ITEM, SETS } from '../../content';
import { Burst, Dennis, Glove, Hand, Icon, ItemArt, Rays, Sock } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, go, line, say } from '../../app/store';
import { Bubble, Button, RarityMark, announce, cx, fmt, rarityName, useReducedMotion } from '../kit';
import { Big, SkipButton } from './RevealBig';
import { Clock, RANK, SKIN, ahead, another, any, filler, inSet, nameOf, poolFor, rank, remark, roomFor, settle, speed, useArrival, useHurry } from './RevealKit';
import { pickVariant, plan, type Cue } from './RevealMotion';
import { FIRST, headline, nearStamp } from './RevealWords';

const FACE: Record<Rarity, DennisMood> = { sock: 'meh', junk: 'suspicious', slaps: 'happy', ohno: 'wow', mum: 'wow' };

/** The right one, seen from the outside, is a left one until the ending says otherwise. */
function Innocent() {
  const d = (game.value.run === 'gloves' ? RIGHT_GLOVE_ITEM : RIGHT_SOCK_ITEM).sock ?? { base: '#18b7e8', accent: '#fff3dc', pattern: 'stripes' as const };
  return game.value.run === 'gloves' ? <Glove {...d} /> : <Sock {...d} />;
}
const Cards = memo(({ ids, target, loot }: { ids: ItemId[]; target: number; loot: LootItem }) => (
  <>{ids.map((id, i) => {
    const it = i === target; const rarity = rarityOf(id);
    return (
      <div key={i} class={cx('rv-slot', it && 'is-it')} style={{ '--i': i }}>
        <div class={cx('rv-card', `r-${rarity}`)}>
          <div class="rv-card-art">{it && isRight(loot.item) ? <Innocent /> : <ItemArt id={id} laminated={it && loot.laminated} />}</div>
          <div class="rv-card-foot" />
        </div>
      </div>
    );
  })}</>
), () => true);

export function Single({ loot, from, fresh, theatre, onShown }: { loot: LootItem; from: BoxId; fresh: Set<number>; theatre: boolean; onShown: () => void }) {
  const root = useRef<HTMLDivElement>(null); const track = useRef<HTMLDivElement>(null);
  const clock = useRef<Clock>(undefined); const landed = useRef(false);
  const reduced = useReducedMotion(); const right = isRight(loot.item); const rarity = rarityOf(loot.item);
  const [stage, setStage] = useState<'reel' | 'land' | 'big' | 'choose'>(theatre ? 'reel' : 'choose');
  const [face, setFace] = useState<{ mood: DennisMood; look: number; out: boolean }>(theatre ? { mood: 'meh', look: 0, out: false } : { mood: FACE[rarity], look: 0, out: true });
  const [text, setText] = useState<string | null>(null);

  const [show] = useState(() => {
    const w = root.current?.clientWidth ?? innerWidth;
    const half = Math.min(6, Math.max(2, w / 210 + 0.6));
    const p = plan(theatre && !reduced ? pickVariant() : 'normal', half);
    const ids = Array.from({ length: p.cards }, () => filler(from));
    ids[p.target] = right ? poolFor('sock')[0]!.id : loot.item;
    const rare: Rarity = from === 'pity' ? 'mum' : any(['slaps', 'slaps', 'ohno', 'ohno', 'mum'] as const);
    const near = p.near >= 0 && theatre && !reduced;
    if (near) ids[p.near] = any(poolFor(rare)).id;
    // The first box ever has no "again" and no "so close".
    const first = !right && rarity === 'sock' && game.value.run === 'socks' && boxesOpened(game.value) <= 1;
    // A near miss is only one if what came out was nothing much, and it wears thin, so most of them go unremarked.
    const close = near && !first && RANK[rarity] < 2 && RANK[rare] > rank(loot) && Math.random() < 0.37 ? nearStamp() : null;
    return { p, ids, close, words: first ? FIRST : headline(rarity, fresh.has(loot.uid), game.value.run === 'gloves') };
  });
  const { p } = show;
  /** Either a remark, with the name on the card below, or the thing's own name up here. */
  const result = right ? 'One more…' : show.words ?? nameOf(loot.item);
  const stamp = right ? null : show.close ?? (rarity === 'slaps' ? 'KINDA SLAPS' : null);

  /** The card is under the arrow. */
  const land = (quick = false) => {
    if (landed.current) return;
    landed.current = true; clock.current?.stop(); setText(null); say.value = null;
    setFace({ mood: right ? 'suspicious' : FACE[rarity], look: 0, out: true });
    setStage('land');
    const c = (clock.current = new Clock(speed()));
    if (right) { if (quick) onShown(); else c.after(700, onShown); return; }
    const el = root.current!;
    {
      if (!reduced) {
        c.play(el.querySelector('.is-it .rv-card'), [{ transform: 'none' }, { transform: 'scale(1.13) rotate(-3deg)', offset: 0.3 }, { transform: 'scale(1) rotate(2deg)', offset: 0.65 }, { transform: 'none' }], { duration: 380 });
        c.play(el.querySelector('.rv-arrow'), [{ transform: 'none' }, { transform: 'translateY(-26%)', offset: 0.35 }, { transform: 'none' }], { duration: 300 });
      }
    }
    const next = () => { if (RANK[rarity] >= 3) setStage('big'); else choose(); };
    if (rarity === 'slaps' && !quick && !reduced) {
      // A hand arrives and does what it says.
      c.play(el.querySelector('.rv-slap'), [{ transform: 'translateX(90vw) rotate(18deg)', opacity: 1 }, { transform: 'translateX(0) rotate(-6deg)', opacity: 1, offset: 0.4, easing: 'ease-out' }, { transform: 'translateX(9%) rotate(4deg)', opacity: 1, offset: 0.62 }, { transform: 'translateX(95vw) rotate(20deg)', opacity: 1 }], { duration: 900, easing: 'ease-in' });
      c.play(el.querySelector('.rv-hit'), [{ transform: 'none' }, { transform: 'translateX(-9px) rotate(-3deg)', offset: 0.25 }, { transform: 'translateX(4px) rotate(1.5deg)', offset: 0.6 }, { transform: 'none' }], { duration: 340, delay: 350 });
      c.after(300, () => audio.sfx('slam', { pitch: 1.35 }));
      c.after(420, () => audio.fanfare('slaps'));
      c.after(750, next);
    } else {
      if (RANK[rarity] < 3) audio.fanfare(rarity);
      if (RANK[rarity] >= 3) c.after(quick ? 0 : 420, next); else next();
    }
  };
  const choose = () => {
    setStage('choose'); onShown();
    announce(`${show.words ?? ''} ${nameOf(loot.item)}, ${rarityName(rarity)}. Worth ${fmt(itemValue(game.value, loot))} lint.${fresh.has(loot.uid) ? ' New.' : ''}`);
    setTimeout(() => { if (root.current) remark([loot], fresh, !!show.close); }, RANK[rarity] >= 3 ? 250 : 800);
  };

  useLayoutEffect(() => {
    if (!theatre) { if (right) return; audio.fanfare(rarity); announce(`${nameOf(loot.item)}, ${rarityName(rarity)}. Worth ${fmt(itemValue(game.value, loot))} lint.${fresh.has(loot.uid) ? ' New.' : ''}`); return () => clock.current?.stop(); }
    root.current!.focus({ preventScroll: true });
    const c = (clock.current = new Clock(speed())); const el = root.current!; const q = (s: string) => el.querySelector(s);
    if (reduced) {
      setFace({ mood: 'wow', look: 0, out: true });
      c.play(q('.rv-band'), { opacity: [0, 1] }, { duration: 400 });
      c.play(q('.is-it .rv-card'), { opacity: [0, 0, 1] }, { duration: 1300 });
      c.after(1350, () => land());
      return () => clock.current?.stop();
    }
    const who = q('.rv-dennis')!; const LEAD = 520;
    say.value = null;
    // A breath, then out it comes.
    c.play(who, [{ transform: 'none' }, { transform: 'scale(1.05,.9)', offset: 0.45 }, { transform: 'scale(.96,1.06)', offset: 0.75 }, { transform: 'none' }], { duration: 440 });
    c.after(200, () => { setFace({ mood: 'wow', look: 0, out: true }); audio.sfx('tongueOut'); });
    c.play(q('.rv-tongue'), [{ transform: 'scale(0,.5)' }, { transform: 'scale(1.04,1)', offset: 0.8 }, { transform: 'none' }], { duration: 340, delay: 210, easing: 'cubic-bezier(.3,0,.3,1)' });
    c.play(q('.rv-frame'), [{ transform: 'scale(1.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, delay: 480, easing: 'ease-in' });
    if (p.variant !== 'sneeze' && p.variant !== 'hiccup' && Math.random() < 0.25) c.after(700, () => line('opening'));

    const step = 1000 / 40; const frames: Keyframe[] = [];
    for (let t = 0; t <= p.ms; t += step) frames.push({ transform: `translateX(calc(var(--pitch) * ${(-p.at(t)).toFixed(4)}))`, offset: t / p.ms });
    frames.push({ transform: `translateX(calc(var(--pitch) * ${-p.target}))`, offset: 1 });
    const roll = c.play(track.current, frames, { duration: p.ms, delay: LEAD });
    if (p.variant === 'tired') c.play(q('.is-it .rv-card'), { opacity: [0, 0] }, { duration: 9999 });

    let before = p.at(0);
    c.onFrame = () => {
      const t = Number(roll?.currentTime ?? 0) - LEAD; if (t < 0) return;
      const u = p.at(t); const v = Math.abs(p.at(t + 16) - u) * 62;
      // One tick as each card's edge passes the arrow. Lower and further apart as it slows.
      if (Math.floor(u + 0.5) !== Math.floor(before + 0.5) && u > -1 && u < p.cards) {
        if (v < 1.6) audio.sfx('reelCreep'); else audio.sfx('reelTick', { pitch: 0.72 + Math.min(1, v / 16) * 0.75 });
      }
      before = u;
    };
    const jolt = (y: number) => c.play(who, [{ transform: 'none' }, { transform: `translateY(${y}%) scale(1.03,.95)`, offset: 0.35 }, { transform: 'none' }], { duration: 230 });
    const act = (cue: Cue) => {
      if (cue.mood) setFace((f) => ({ ...f, mood: cue.mood!, look: cue.look ?? 0 }));
      switch (cue.do) {
        case 'jolt': jolt(3); audio.sfx('reelStop', { pitch: 1.25 }); break;
        case 'hop':
          jolt(-9); audio.sfx('poke');
          c.play(q('.rv-lift'), [{ transform: 'none' }, { transform: 'translateY(-9%)', offset: 0.4 }, { transform: 'none' }], { duration: 230 }); break;
        case 'say': setText(cue.text ?? null); if (cue.text !== 'Hic') audio.sfx(cue.text === 'CHOO' ? 'slam' : 'sniff'); if (cue.text === 'Hic' || cue.text === 'CHOO') c.after(520, () => setText(null)); break;
        case 'puff':
          c.play(who, [{ transform: 'scale(1.06,.88)' }, { transform: 'translateY(-7%) scale(.95,1.1)', offset: 0.2 }, { transform: 'none' }], { duration: 460 });
          el.querySelectorAll('.rv-puff i').forEach((d, i) => c.play(d, [{ transform: 'translate(0,0) scale(.2)', opacity: 1 }, { transform: `translate(${(i - 3.5) * 34}px,${-20 - ((i * 37) % 60)}px) scale(1)`, opacity: 0 }], { duration: 620, easing: 'ease-out' })); break;
        case 'knot': c.play(q('.rv-knot'), [{ transform: 'scale(0) rotate(-90deg)', opacity: 1 }, { transform: 'scale(1.2) rotate(10deg)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 260 }); audio.sfx('refuse'); break;
        case 'unknot': c.play(q('.rv-knot'), [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.5) rotate(200deg)', opacity: 0 }], { duration: 260 }); audio.sfx('flap'); break;
        case 'sag': c.play(q('.rv-lift'), [{ transform: 'none' }, { transform: 'translateY(6%) rotate(-.8deg)' }], { duration: 420, easing: 'ease-in-out' }); break;
        case 'drop':
          c.play(q('.is-it .rv-card'), [{ transform: 'translateY(-95%) scale(.35) rotate(-30deg)', opacity: 1 }, { transform: 'none', opacity: 1, offset: 0.6, easing: 'ease-out' }, { transform: 'translateY(-9%) rotate(4deg)', opacity: 1, offset: 0.8, easing: 'ease-in' }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'ease-in' });
          c.after(250, () => audio.sfx('slam', { pitch: 1.2 })); break;
      }
    };
    for (const cue of p.cues) c.after(LEAD + cue.at, () => act(cue));
    c.after(LEAD + p.ms - 440, () => audio.sfx('reelStop'));
    c.after(LEAD + p.ms + 40, () => land());
    return () => clock.current?.stop();
  }, []);

  const reeling = stage === 'reel';
  useHurry(root, reeling, () => clock.current?.hurry(speed() * 3), () => land(true));
  const choosing = stage === 'choose';
  const talk = say.value; const bubble = text ? null : talk?.who === 'dennis' ? talk : null;
  return (
    <div class={cx('rv rv-one', `is-${stage}`, `r-${right ? 'sock' : rarity}`)} ref={root} tabIndex={-1}>
      <h1 class="sr">{from === 'pity' ? 'The pity box' : 'What’s in the box'}</h1>
      <Rays colour="#7a4be0" colour2="#6a3fd0" cy={38} spin={!reduced} />
      <div class="rv-top">
        {rarity === 'slaps' && !reeling && <div class="rv-burst"><Burst colour="#ffdd1f" spin={!reduced} /></div>}
        <div class="rv-dennis"><Dennis skin={SKIN[from]} mood={choosing && bubble?.story ? bubble.mood : face.mood} look={face.look} tongue={face.out} shadow={false} stickers={from === 'soggy' ? game.value.stickers : undefined} /></div>
        <div class="rv-puff" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div>
        {text && <span key={text} class="rv-shout">{text}</span>}
        {bubble && <div key={bubble.id} class={cx('rv-talk', bubble.story && 'is-story')}><Bubble side="down">{bubble.text}</Bubble></div>}
      </div>
      <div class="rv-hit">
        <div class="rv-lift">
          <div class="rv-band">
            <div class="rv-tongue" />
            <div class="rv-track" ref={track} style={{ transform: `translateX(calc(var(--pitch) * ${-p.target}))` }}><Cards ids={show.ids} target={p.target} loot={loot} /></div>
            <div class="rv-knot" aria-hidden="true"><svg viewBox="0 0 120 120"><path d="M14 60C14 20 74 16 80 52C86 90 34 98 34 62C34 30 106 28 106 62" fill="none" stroke="#d93a80" stroke-width="25" stroke-linecap="round" /><path d="M14 56C14 16 74 12 80 48C86 86 34 94 34 58C34 26 106 24 106 58" fill="none" stroke="#ff4f9a" stroke-width="16" stroke-linecap="round" /></svg></div>
          </div>
          <div class="rv-frame"><svg class="rv-arrow" viewBox="0 0 60 44" aria-hidden="true"><path d="M6 5H54L30 39Z" fill="#c6f135" stroke="#2a1608" stroke-width="6" stroke-linejoin="round" /></svg></div>
          {rarity === 'slaps' && <div class="rv-slap" aria-hidden="true"><Hand style={{ transform: 'scaleX(-1)' }} /></div>}
          {stamp && !reeling && stage !== 'big' && <span class={cx('rv-sticker', !show.close && 'is-slaps')}>{stamp}</span>}
        </div>
      </div>
      <div class="rv-below">
        <h2 class={cx('rv-line', show.words === FIRST && 'is-first')} style={{ '--fit': Math.min(1, 21 / result.length) }} aria-hidden={reeling}>{reeling || (RANK[rarity] >= 3 && !choosing && !right) ? '' : result}</h2>
        <Choice loot={right ? { ...loot, item: poolFor('sock')[0]!.id } : loot} fresh={fresh.has(loot.uid)} named={!show.words} on={choosing} root={root} />
        <div class="rv-foot" aria-hidden={!reeling}>
          <p class="rv-small">The tongue is theatre. The box was packed when you took it.</p>
          {reeling && <SkipButton onSkip={() => land(true)} />}
        </div>
      </div>
      {stage === 'big' && <Big loot={loot} from={from} onDone={choose} />}
    </div>
  );
}

/** One line about what comes next: a set this just moved, what the usual box is short of, or the nearest goal. */
function Ahead({ item, sell, fresh, note, paper }: { item: ItemId; /** What the button beside it sells: the goal is worked out from there. */ sell: ReadonlySet<number>; fresh: boolean; note?: string; /** The sale unwraps a box, which is bigger news than a set. */ paper: boolean }) {
  const s = game.value;
  const done = fresh && SETS.find((d) => d.items.includes(item) && s.setsDone.includes(d.id));
  const goal = nextGoal(settled(s, sell), fresh ? [item] : [])[0]; const moved = fresh && !!goal && inSet(goal, [item]);
  return <>{done ? `${done.name}, all ${done.items.length} of them` : moved && !paper ? goal.text : note ?? (goal && ahead(goal, [item])) ?? ''}</>;
}

/** `named` means the headline already says what it is, so the card doesn't say it again. */
function Choice({ loot: first, fresh, named, on, root }: { loot: LootItem; fresh: boolean; named: boolean; on: boolean; root: RefObject<HTMLElement | null> }) {
  const s = game.value; const loot = run(s).tray.find((l) => l.uid === first.uid && l.item === first.item) ?? first;
  const press = useArrival(root, on);
  const rarity = rarityOf(loot.item); const value = itemValue(s, loot); const def = ITEM[loot.item];
  const room = useMemo(() => roomFor([loot]), [s]);
  // Selling is safe for everything the album remembers, so it is the usual way on. Rare things and favourites are kept.
  // The exception is a sale that moves them up to a dearer box.
  const dear = loot.fav || rarity === 'mum'; const sells = run(s).phase === 'loot' && usualSell(s, fresh ? new Set([loot.uid]) : new Set()).length > 0;
  const keep = dear || !sells; const going = new Set(keep ? [] : [loot.uid]); const next = another(going);
  /** It can't be kept until something else goes, and it waits here in the meantime. */
  const stuck = keep && !room;
  const count = s.album[loot.item] ?? 0;
  const sellIt = () => settle([loot.uid]); const keepIt = () => settle([]);
  const fav = () => { const e = dispatch({ type: 'favourite', uid: loot.uid, on: !loot.fav }); const no = e.some((x) => x.type === 'refused'); audio.sfx(no ? 'refuse' : 'favourite'); announce(no ? 'Too many favourites already.' : loot.fav ? 'Not a favourite any more.' : 'Favourite. It can’t be sold.'); };
  const chips = <p class={cx('rv-chips', value >= 1000 && 'is-long')}><span class="rv-chip"><RarityMark rarity={rarity} /></span><span>{fmt(value)} lint</span>{!fresh && !named && <span>Found {fmt(count)}</span>}</p>;
  const safe = <p class="rv-safe"><Icon name="album" />{fresh ? `The album has it. ${keep ? 'Yours either way.' : 'Safe to sell.'}` : `You’ve found ${fmt(count)} of these.`}</p>;
  return (
    <div class="rv-choice" inert={!on} aria-hidden={!on}>
      <div class={cx('panel rv-info', `r-${rarity}`)}>
        <div class="rv-info-top">
          {named ? chips : <h3>{def?.name}</h3>}{fresh && <span class="rv-new">New</span>}
          <button type="button" class={cx('rv-heart', loot.fav && 'is-on')} aria-pressed={!!loot.fav} aria-label="Favourite" onClick={fav}><Icon name="heart" /></button>
        </div>
        {!named && chips}
        <p class="rv-blurb">{def?.blurb}</p>
        {(fresh || named) && safe}
        {!(fresh && !named) && <p class="rv-goal">{on && <Ahead item={loot.item} sell={going} fresh={fresh} note={stuck ? 'No room. This will wait here' : next.note} paper={stuck || next.box === 'shelf'} />}</p>}
      </div>
      <div class="rv-acts">
        <Button sound={null} class="rv-keep" onClick={press(keepIt)} why={room ? undefined : 'No room'}>Keep</Button>
        <Button sound={null} class="rv-sell" onClick={press(sellIt)} why={loot.fav ? 'Favourite' : undefined}>{value ? `Sell for ${fmt(value)} lint` : 'Let it go'}</Button>
        <Button tone="lime" sound={null} class="rv-next" data-main onClick={press(() => { if (stuck) { audio.sfx('tap'); go('album'); } else settle([...going], next.box); })}>{stuck ? 'Make some room first' : <>{keep ? 'Keep' : !value ? 'Let it go' : next.pays ? `Sell for ${fmt(value)}` : 'Sell'} and {next.text}</>}</Button>
      </div>
    </div>
  );
}
