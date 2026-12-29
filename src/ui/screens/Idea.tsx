/** The Idea of Dennis: a box in the box in the box. Every step was settled when the outer box was packed. */
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { IDEA, ideaPrize, priceOf, run, type IdeaState, type ItemId } from '../../core';
import { ITEM, VERY_SMALL_DENNIS } from '../../content';
import { Burst, ConfettiPiece, Dennis, ItemArt, LintIcon, Rays, type DennisSkin } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, line, say, speak } from '../../app/store';
import { Bubble, Button, Tag, announce, cx, fmt, thing as thingNow, useArrival, useKeys, useLayout, useReducedMotion } from '../kit';
import { oncePerPress } from './ShelfTalk';
import './Idea.css';

const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
/** 0 is the box it all came out of. */
const SKINS: DennisSkin[] = ['soggy', 'idea', 'nice', 'gamer', 'corporate', 'tiny', 'pity', 'nice', 'gamer', 'corporate', 'tiny'];
const SHRINK = 0.7, STEP = 0.72, BASE = 400;

type Shown = Pick<IdeaState, 'depth' | 'status'> & { item?: ItemId; sold?: boolean };
const deep = (n: number) => `${COUNT[n]} ${n === 1 ? 'box' : 'boxes'} deep`;

export function IdeaScreen() {
  const s = game.value;
  const layout = useLayout(); const still = useReducedMotion();
  const quick = still || s.settings.quickReveals;
  const now = run(s).idea ?? { depth: 1, status: 'choosing' as const, survives: [] };
  const [shown, setShown] = useState<Shown>({ depth: now.depth, status: now.status });
  /** wait: the smallest box is shut. shake, then pop, before the next one is shown. */
  const [act, setAct] = useState<'wait' | 'shake' | 'pop'>('wait');
  const root = useRef<HTMLDivElement>(null); const main = useRef<HTMLDivElement>(null);
  const finish = useRef<(() => void) | null>(null); const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (f: () => void, ms: number) => { timers.current.push(setTimeout(f, ms)); };
  const { depth, status } = shown;
  const prize = ideaPrize(s, depth);
  const thing = thingNow();
  /** Losing a prize to a held key or a second tap would be cruel, so every new choice ignores its first moment. */
  const once = useArrival(650, `${depth} ${status}`);

  useEffect(() => {
    if (status === 'choosing') {
      // Late on, the first prize is small change, and he knows it.
      if (depth === 1 && s.stats.opened.corporate > 0 && prize * 2 < priceOf(s, 'corporate')) speak(`${fmt(prize)} lint. I know what you paid for me. It’s only a small idea. They get bigger.`, 'tender');
      else line(depth === 1 ? 'idea-found' : 'idea-deeper');
      audio.sfx('nestOpen');
    }
    return () => timers.current.forEach(clearTimeout);
  }, []);
  useEffect(() => { audio.music('idea', { depth }); }, [depth]);
  // The old button is gone after each step, so hand focus to the next sensible one.
  useEffect(() => { if (act === 'wait') main.current?.querySelector<HTMLElement>('[data-main]')?.focus({ preventScroll: true }); }, [act, depth, status]);

  function settle(next: Shown) {
    timers.current.forEach(clearTimeout); timers.current = []; finish.current = null;
    setShown(next); setAct('wait');
    if (next.status === 'sock') {
      audio.sfx('nestSock');
      announce(`It was a ${thing}. ${ITEM[next.item ?? '']?.name ?? ''}. No prize.`);
      later(() => line('idea-sock'), quick ? 200 : 1400); // let it sit there for a moment
    } else if (next.status === 'bottom') {
      audio.fanfare('mum'); line('idea-bottom');
      announce(`Ten boxes deep. ${VERY_SMALL_DENNIS.name}. ${fmt(ideaPrize(s, IDEA.maxDepth))} lint.`);
    } else {
      audio.sfx('tongueOut', { pitch: next.depth });
      line('idea-deeper');
      announce(`${deep(next.depth)}. Keep ${fmt(ideaPrize(s, next.depth))} lint, or go one deeper.`);
    }
  }
  function deeper() {
    if (finish.current) { finish.current(); return; } // a second press hurries, it never goes two deep
    if (act !== 'wait' || status !== 'choosing') return;
    const events = dispatch({ type: 'ideaDeeper' });
    const e = events.find((x) => x.type === 'idea');
    if (e?.type !== 'idea') return;
    const next: Shown = { depth: e.depth, status: e.status, item: e.item?.item, sold: events.some((x) => x.type === 'sold') };
    finish.current = () => settle(next);
    say.value = null; // whatever he was saying was about the last box
    setAct('shake'); audio.sfx('shake', { pitch: depth });
    later(() => { setAct('pop'); audio.sfx('nestOpen', { pitch: depth }); }, quick ? 80 : 620);
    later(() => finish.current?.(), quick ? 200 : 1150);
  }
  function keep() {
    if (act !== 'wait' || status !== 'choosing') return;
    if (!dispatch({ type: 'ideaKeep' }).some((x) => x.type === 'idea')) return;
    audio.sfx('sellLots'); line('idea-kept'); setShown({ depth, status: 'kept' });
    announce(`Kept. ${fmt(prize)} lint.`);
  }
  const done = () => { dispatch({ type: 'ideaDone' }); };
  const swap = () => {
    const all = [...(main.current?.querySelectorAll<HTMLElement>('button') ?? [])];
    all[(all.indexOf(document.activeElement as HTMLElement) + 1) % all.length]?.focus();
  };
  useKeys({ ' ': () => finish.current?.(), Escape: () => finish.current?.(), ArrowLeft: swap, ArrowRight: swap });

  const title = status === 'sock' ? `It was a ${thing}` : status === 'kept' ? 'Kept it' : status === 'bottom' ? 'Ten boxes deep' : deep(depth);
  const talk = say.value;
  return (
    <div ref={root} onKeyDownCapture={oncePerPress} class={cx('idea', `idea-${layout}`, `idea-is-${status}`)} onClick={() => finish.current?.()}>
      {status === 'bottom' ? <Rays colour="#ffdd1f" colour2="#ffc400" spin cy={52} /> : <Rays colour="#2c1b5e" colour2="#372470" spin={status === 'choosing'} cy={62} />}
      <header class="idea-head">
        <h1>{title}</h1>
        {status === 'sock' && <p>{shown.item ? `${ITEM[shown.item]?.name}. ` : ''}{shown.sold ? 'The shelf is full, so it went for lint.' : 'It’s on your shelf.'} There is no prize.</p>}
      </header>

      {status === 'bottom' ? <Bottom prize={prize} /> : <Nest shown={shown} act={act} slots={layout === 'desktop' ? 6 : 5} phone={layout === 'phone'} still={still} />}
      {status !== 'bottom' && <div class="idea-floor" />}
      <div class="idea-say">{talk && act === 'wait' && <Bubble key={talk.id} side="down">{talk.text}</Bubble>}</div>

      <div class="idea-act" ref={main} aria-busy={act !== 'wait'}>
        {status === 'choosing' ? (
          <>
            <div class="idea-pair">
              <Button big data-main class="idea-keep" sound={null} onClick={once(keep)}>Keep it: {fmt(prize)}</Button>
              <Button big tone="lime" class="idea-deeper" sound={null} aria-describedby="idea-odds" onClick={(e: MouseEvent) => { e.stopPropagation(); if (finish.current) deeper(); else once(deeper)(); }}>One deeper</Button>
            </div>
            <p id="idea-odds" class="idea-odds">50% better, 50% {thing}
              <small>{depth === IDEA.maxDepth - 1 ? `Next: ${fmt(ideaPrize(s, depth + 1))}, and whoever is at the bottom` : `Next prize: ${fmt(ideaPrize(s, depth + 1))} lint`}</small>
            </p>
            <Ladder depth={depth} met={s.smallDennis} />
          </>
        ) : (
          <>
            {status !== 'sock' && <p class="idea-won"><LintIcon size={34} /> {fmt(prize)} lint</p>}
            <Button big tone="lime" data-main onClick={once(done)}>{status === 'bottom' ? 'Take him home' : status === 'sock' ? 'Fair enough' : 'Back to the shelf'}</Button>
          </>
        )}
        {status !== 'bottom' && <p class="idea-small">All of this was decided when the box was packed. You are only finding out.</p>}
      </div>
    </div>
  );
}

/** How far down it goes, and a shape at the end of it. Somebody lives there. */
function Ladder({ depth, met }: { depth: number; met: boolean }) {
  return (
    <div class="idea-ladder">
      <span aria-hidden="true">{Array.from({ length: IDEA.maxDepth - 1 }, (_, i) => <i key={i} class={cx(i < depth && 'is-past')} style={{ width: `${20 - i * 1.4}px` }} />)}</span>
      <span class="idea-who" aria-hidden="true">{met ? <Dennis skin="tiny" mood="happy" open shadow={false} /> : (
        <svg viewBox="0 0 100 84"><path d="M12 26L2 6L38 14L50 20L62 14L98 6L88 26L85 80H15Z" fill="#7a63d6" /><g fill="#fff3dc"><ellipse cx="37" cy="46" rx="9" ry="12" /><ellipse cx="63" cy="46" rx="9" ry="12" /></g><g fill="#2a1608"><circle cx="34" cy="48" r="4.500" /><circle cx="60" cy="48" r="4.500" /></g></svg>)}</span>
      <p><span class="sr">Box {depth} of {IDEA.maxDepth}. </span>{met ? 'Number ten. You’ve met.' : 'Somebody lives in number ten.'}</p>
    </div>
  );
}

/** The row. Each box keeps its own element, so going deeper is one long zoom made of transforms. */
function Nest({ shown, act, slots: most, phone, still }: { shown: Shown; act: 'wait' | 'shake' | 'pop'; slots: number; phone: boolean; still: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current!; const read = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    read(); const o = new ResizeObserver(read); o.observe(el); return () => o.disconnect();
  }, []);
  const { depth, status } = shown;
  const plain = game.value.run === 'gloves' ? 'glove-plain' : 'plain-left';
  // A phone has height to spare, so there they stand inside each other. On its side there is only room for a row of four.
  const tower = phone && box.h > box.w * 0.62; const slots = phone && !tower ? 4 : most;
  // The box it all came in leaves once there are enough others: five deep is five boxes.
  const n = Math.min(Math.max(2, depth), slots);
  let across = 0;
  for (let j = 0; j < n - 1; j++) across += SHRINK ** j * STEP;
  const last = SHRINK ** (n - 1);
  across += last * 0.86 + 0.14;
  // On a phone the biggest one stands half out of the picture, which leaves the small ones big enough to read.
  const cut = phone && !tower && n >= slots ? 0.34 : 0;
  const big = Math.min(box.w / (across - cut), box.h * (status === 'sock' ? 0.92 : 1.24), 820);
  const left = Math.max(0, (box.w - big * (across - cut)) / 2) - big * cut;
  const place = (i: number) => {
    const j = i - (depth + 1 - n);
    const at = j >= 0 ? (1 - SHRINK ** j) / (1 - SHRINK) : -Array.from({ length: -j }, (_, k) => SHRINK ** (-k - 1)).reduce((a, b) => a + b, 0);
    return { x: left - big * 0.06 + big * STEP * at, k: (big * SHRINK ** j) / BASE };
  };
  // Feet to lid is 0.53 of a box's width. Each one stands a little way down inside the last.
  const RISE = 0.475;
  const tall = Array.from({ length: n - 1 }, (_, j) => SHRINK ** j * RISE).reduce((a, b) => a + b, 0);
  // The sock stands on top of the lot, and is never drawn smaller than 120.
  const wide = Math.min(box.w * 1.06, status === 'sock' ? Math.min(box.h / (tall + last * 1.5), (box.h - 122) / (tall + last * 0.5)) : box.h / (tall + last * 0.76));
  const stack = (i: number) => {
    const j = i - (depth + 1 - n), w = wide * SHRINK ** j;
    const up = j >= 0 ? RISE * (1 - SHRINK ** j) / (1 - SHRINK) : -RISE * 1.6 * -j;
    return { x: (box.w - w) / 2 + (j ? (j % 2 ? 1 : -1) * w * 0.07 : 0), y: -wide * up, k: w / BASE };
  };
  const size = tower ? wide * last : big * last;
  return (
    <div class="idea-nest" data-tower={tower || undefined} ref={ref} role="img" aria-label={`${n} boxes, each inside the last. The smallest one is ${status === 'sock' ? `open. It holds a ${thingNow()}` : 'shut and glowing'}.`}>
      {box.w > 0 && Array.from({ length: depth + 1 }, (_, i) => {
        const { x, y, k } = tower ? stack(i) : { ...place(i), y: 0 }; const end = i === depth;
        const open = !end || act === 'pop' || status === 'sock';
        const mood = status === 'sock' ? (i % 2 ? 'suspicious' : 'meh') : status === 'kept' ? 'happy' : end ? (act === 'shake' ? 'burp' : 'happy') : 'wow';
        return (
          <div key={i} class={cx('idea-box', end && 'idea-end', i < depth + 1 - n && 'idea-gone', tower && i > depth + 1 - n && 'idea-within')} style={{ transform: `translate(${x}px,${y}px) scale(${k})` }}>
            <div class={cx('idea-in', i > 0 && end && !still && 'idea-born')}>
              {end && status !== 'sock' && <div class="idea-glow"><Burst spin /></div>}
              <div class={cx(end && act === 'shake' && 'idea-shake', end && act === 'pop' && 'idea-pop')}><Dennis skin={SKINS[i]} mood={mood} open={open} look={end ? 0 : 0.8} /></div>
              {end && status === 'sock' && <div class="idea-sock" style={{ width: `${Math.max(120, size) / k}px` }}><ItemArt id={shown.item ?? plain} /></div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Bottom({ prize }: { prize: number }) {
  return (
    <div class="idea-bottom">
      <div class="idea-rain" aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <span key={i} style={{ left: `${(i * 41) % 100}%`, animationDelay: `${(i * 0.17) % 2.4}s` }}><ConfettiPiece i={i} size={28} /></span>)}</div>
      <div class="idea-disc"><div class="idea-tiny"><Dennis skin="tiny" mood="happy" open title={VERY_SMALL_DENNIS.alt} /></div></div>
      <Tag tilt={-3} class="idea-name">{VERY_SMALL_DENNIS.name}</Tag>
      <p>{VERY_SMALL_DENNIS.blurb}</p>
      <p class="sr">Prize: {fmt(prize)} lint</p>
      <p>He lives with you now. He does nothing. He is very good at it.</p>
    </div>
  );
}
