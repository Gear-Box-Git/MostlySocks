/**
 * The end. Reel, a left sock, silence, and then it turns around.
 * reel > still > turn > talk > pair > credits > ask. The far points are remembered in `seen`, so a reload carries on from there.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { boxesOpened, run, type GameState, type RunId } from '../../core';
import { CREDITS, GLOVES, ITEMS, ITEMS_BY_RARITY, LINES } from '../../content';
import { ConfettiPiece, Dennis, Glove, ItemArt, Raccoon, Rays, Sock, Tongue, type DennisSkin } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, hush, line, say, speak } from '../../app/store';
import { Bubble, Button, Tag, announce, cx, fmt, useArrival, useKeys, useLayout, useReducedMotion } from '../kit';
import { oncePerPress } from './ShelfTalk';
import { SHARE_SAID, shareImage } from '../share';
import './Ending.css';

type Act = 'reel' | 'still' | 'turn' | 'talk' | 'pair' | 'credits' | 'ask';
const LOOK = { base: '#18b7e8', accent: '#fff3dc', pattern: 'stripes' as const };
const mark = (which: RunId, at: string) => `ending-${which}-${at}`;
const startAt = (s: GameState): Act =>
  s.seen.includes(mark(s.run, 'ask')) ? 'ask' : s.seen.includes(mark(s.run, 'pair')) ? 'pair' : s.seen.includes(mark(s.run, 'turned')) ? 'talk' : 'reel';

export function EndingScreen() {
  const which = game.value.run;
  const [act, setAct] = useState<Act>(() => startAt(game.value));
  const root = useRef<HTMLDivElement>(null);
  const to = (next: Act) => {
    if (next === 'talk') dispatch({ type: 'seen', key: mark(which, 'turned') });
    if (next === 'pair' || next === 'ask') dispatch({ type: 'seen', key: mark(which, next) });
    hush(); setAct(next);
  };
  // Every new scene takes the focus with it: its heading first, and its button once there is one to press.
  useEffect(() => { root.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true }); }, [act === 'pair' || act === 'credits' || act === 'ask' ? act : 'reel']);
  return (
    <div class={cx('end', `end-${useLayout()}`)} ref={root} onKeyDownCapture={oncePerPress}>
      {act === 'pair' ? <Pair which={which} next={() => to('credits')} />
        : act === 'credits' ? <Roll which={which} next={() => to('ask')} />
          : act === 'ask' ? <Ask which={which} again={() => to('credits')} />
            : <Tongues which={which} act={act} to={to} />}
    </div>
  );
}

const Half = ({ which, right, size }: { which: RunId; right?: boolean; size?: string }) =>
  which === 'gloves' ? <Glove {...LOOK} mirrored={right} size={size} /> : <Sock {...LOOK} mirrored={right} size={size} />;

/** Skipping takes two presses, so nobody loses the ending to a stray thumb. */
function Skip({ label, onSkip }: { label: string; onSkip: () => void }) {
  const [armed, arm] = useState(false);
  useEffect(() => { if (!armed) return; const t = setTimeout(() => arm(false), 4000); return () => clearTimeout(t); }, [armed]);
  const press = () => { if (armed) onSkip(); else { arm(true); announce('Press again to skip.'); } };
  useKeys({ Escape: press });
  return <Button tone="ink" class="end-skip" sound={null} onClick={press}>{armed ? 'Sure? Press again' : label}</Button>;
}

// ---------------------------------------------------------------- the reel, and what it stopped on
const COUNT = 34, STOP = 29;
const REEL_MS = 6400, STILL_MS = 3700, TURN_MS = 2700;

function script(which: RunId): { says: string; reply: string }[] {
  const own = LINES.filter((l) => l.on === 'ending' && (which === 'gloves' ? l.run === 'gloves' : l.run !== 'gloves')).map((l) => l.text);
  if (which === 'gloves') {
    return [
      { says: own[0]!, reply: 'It’s a right glove' },
      { says: own[1]!, reply: 'Take your time' },
      { says: 'I know it’s only a glove. Put it next to its friend for me. I haven’t got the arms.', reply: 'Put them together' },
    ];
  }
  return [
    { says: own[0]!, reply: 'It’s a right sock' },
    { says: own[1]!, reply: 'Yours?' },
    { says: 'Moving day. It was raining. I’d left a flap open, and it got out on the steps. I’ve looked in every box since. They were all me.', reply: 'And they were all left socks' },
    { says: own[2]!, reply: 'I see it' },
    { says: own[3]!, reply: 'You did' },
    { says: own[4]!, reply: 'Take your time' },
    { says: 'I kept the other one. It’s at the bottom, under the good tissue paper. There’s room for two.', reply: 'Put them together' },
  ];
}

function Tongues({ which, act, to }: { which: RunId; act: 'reel' | 'still' | 'turn' | 'talk' | Act; to: (a: Act) => void }) {
  const still = useReducedMotion();
  const thing = which === 'gloves' ? 'glove' : 'sock';
  const strip = useRef<HTMLDivElement>(null); const turner = useRef<HTMLDivElement>(null); const cap = useRef<HTMLParagraphElement>(null);
  const [turned, setTurned] = useState(act === 'talk');
  const [step, setStep] = useState(0);
  const words = useMemo(() => script(which), [which]);
  const cards = useMemo(() => {
    const lefts = which === 'gloves' ? GLOVES : ITEMS_BY_RARITY.sock;
    const rest = [...ITEMS_BY_RARITY.junk, ...ITEMS_BY_RARITY.slaps];
    return Array.from({ length: COUNT }, (_, i) => (i % 4 === 2 && i !== STOP ? rest[(i * 7) % rest.length]! : lefts[(i * 5 + 3) % lefts.length]!));
  }, [which]);
  const put = (at: number) => { if (strip.current) strip.current.style.transform = `translateX(calc(var(--pitch) * ${-(at + 0.5)}))`; };

  useEffect(() => {
    if (act !== 'reel') { put(STOP); return; }
    audio.music('reel');
    announce('The last thing out of the box. The tongue is slowing down.');
    if (still) { put(STOP); const t = setTimeout(() => to('still'), 1600); return () => clearTimeout(t); }
    let id = 0, was = -1; const t0 = performance.now(); const from = 2;
    const frame = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - t0) / REEL_MS));
      const at = from + (STOP - from) * (1 - (1 - t) ** 3.4);
      put(at);
      const card = Math.round(at);
      if (card !== was) { was = card; audio.sfx(t > 0.72 ? 'reelCreep' : 'reelTick', { pitch: t > 0.72 ? card - STOP : 0 }); }
      if (t < 1) id = requestAnimationFrame(frame); else { audio.sfx('reelStop'); to('still'); }
    };
    put(from); id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [act === 'reel']);

  useEffect(() => {
    if (act !== 'still') return;
    audio.cutMusic(3500);
    announce(`Left ${thing}. Again. The music has stopped.`);
    const t = setTimeout(() => to('turn'), STILL_MS); return () => clearTimeout(t);
  }, [act]);

  useEffect(() => {
    if (act !== 'turn') return;
    const timers = [
      setTimeout(() => audio.sfx('turnAround'), TURN_MS - 1250),
      setTimeout(() => setTurned(true), TURN_MS - 700),
      setTimeout(() => announce(`The ${thing} is turning around. It was a right ${thing} the whole time. Blue, with cream stripes.`), TURN_MS - 600),
      setTimeout(() => to('talk'), TURN_MS + 1300),
    ];
    // Flat paper, slowly turned over: a first hesitant look, then all the way.
    const a = still ? null : turner.current?.animate(
      [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.82) rotate(-2deg)', offset: 0.3 }, { transform: 'scaleX(.9) rotate(1deg)', offset: 0.45 }, { transform: 'scaleX(-1.06)', offset: 0.93 }, { transform: 'scaleX(-1)' }],
      { duration: TURN_MS, easing: 'ease-in-out', fill: 'forwards' });
    return () => { timers.forEach(clearTimeout); a?.cancel(); };
  }, [act]);

  useEffect(() => {
    if (act !== 'talk') return;
    if (step === 0) audio.cutMusic(100);
    speak(words[step]!.says, 'tender');
    const t = setTimeout(() => cap.current?.parentElement?.querySelector<HTMLElement>('.end-reply')?.focus({ preventScroll: true }), step ? 0 : 700);
    return () => clearTimeout(t);
  }, [act, step]);

  const talking = act === 'talk'; const once = useArrival(step ? 450 : 1100, `${talking} ${step}`);
  // "I had my flaps shut this time." So they are, for as long as it takes to say.
  const flapsLine = talking && /flaps shut/i.test(words[step]!.says); const [peek, setPeek] = useState(false);
  useEffect(() => { if (!flapsLine) return; const t = setTimeout(() => setPeek(true), 3400); return () => clearTimeout(t); }, [flapsLine]);
  const flipped = act === 'talk' || (still && turned);
  return (
    <div class={cx('end-reel', `end-is-${act}`)}>
      <Rays colour="#7a4be0" colour2="#8b5cf0" cy={34} />
      <div class="end-hush" />
      <h1 class="sr" tabIndex={-1}>{talking ? `It’s a right ${thing}` : 'The last one in the box'}</h1>
      <div class="end-dennis"><Dennis mood={talking || turned ? 'tender' : act === 'reel' ? 'burp' : 'meh'} tongue={act === 'reel'} open={turned && (!flapsLine || peek)} look={0} stickers={game.value.stickers} /></div>
      <div class="end-tongue">
        <Tongue />
        <div class="end-strip" ref={strip} aria-hidden="true">
          {cards.map((d, i) => (
            <div key={i} class={cx('end-card', i === STOP && 'end-one')}>
              {i === STOP
                ? <div class="end-turner" ref={turner} style={flipped ? { transform: 'scaleX(-1)' } : undefined}><Half which={which} /></div>
                : <ItemArt id={d.id} />}
              <i />
            </div>
          ))}
        </div>
        <span class="end-mark" aria-hidden="true"><svg viewBox="0 0 60 40"><path d="M4 4H56L30 36Z" fill="#c6f135" stroke="#2a1608" stroke-width="6" stroke-linejoin="round" /></svg></span>
      </div>
      <div class="end-low">
        <p class="end-cap" ref={cap}>{act === 'still' || (act === 'turn' && !turned) ? `Left ${thing}. Again.` : act === 'turn' ? `Right ${thing}.` : ''}</p>
        {talking && (
          <div class="end-talk">
            <Bubble key={step} side="up">{words[step]!.says}</Bubble>
            <Button big tone={step === words.length - 1 ? 'lime' : 'cream'} class="end-reply" key={`r${step}`} onClick={once(() => (step < words.length - 1 ? setStep(step + 1) : to('pair')))}>{words[step]!.reply}</Button>
          </div>
        )}
      </div>
      <Skip label="Skip" key={talking ? 'b' : 'a'} onSkip={() => to(talking ? 'pair' : 'talk')} />
    </div>
  );
}

// ---------------------------------------------------------------- a matching pair
function Pair({ which, next }: { which: RunId; next: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [said, setSaid] = useState(''); const layout = useLayout();
  const boxes = boxesOpened(game.value); const gloves = which === 'gloves';
  /** Boxes are counted over both runs, so the gloves go by what is only theirs. */
  const tally = gloves ? `${fmt(run(game.value).socksFound)} left ${run(game.value).socksFound === 1 ? 'glove' : 'gloves'} first` : `${fmt(boxes)} boxes opened`;
  useEffect(() => {
    audio.music('ending'); audio.fanfare('mum');
    announce(`A matching pair${gloves ? ' of gloves' : ''}. You did it. Was it worth it? ${tally}.`);
    const t = setTimeout(() => ref.current?.querySelector<HTMLElement>('.btn-lime')?.focus({ preventScroll: true }), 2300);
    return () => clearTimeout(t);
  }, []);
  return (
    <div class="end-pair" ref={ref}>
      <Rays colour="#ff4f9a" colour2="#ff79b1" spin cy={46} />
      <div class="end-rain" aria-hidden="true">{Array.from({ length: 26 }, (_, i) => <span key={i} style={{ left: `${(i * 39) % 100}%`, animationDelay: `${0.8 + ((i * 0.23) % 3)}s` }}><ConfettiPiece i={i} gloves={gloves} size={30} /></span>)}</div>
      <h1 tabIndex={-1}>A MATCHING {layout === 'phone' && <br />}PAIR{gloves && <small> OF GLOVES</small>}</h1>
      <div class="end-stagey">
        <div class="end-disc" role="img" aria-label={gloves ? 'Two blue gloves with cream stripes, a right and a left, side by side' : 'Two blue socks with cream stripes, a right and a left, side by side'}>
          <div class="end-half end-half-r"><Half which={which} right /></div>
          <div class="end-half end-half-l"><Half which={which} /></div>
        </div>
        <div class="end-mate"><Dennis mood="happy" open look={-0.8} stickers={game.value.stickers} /></div>
        {gloves && <div class="end-coon"><Raccoon mood="smug" /></div>}
      </div>
      <div class="end-words">
        <p class="end-worth">You did it. Was it worth it?</p>
        <Tag tilt={0} colour="var(--ink)" ink="var(--cream)">{tally}</Tag>
        <div class="end-row">
          <Button big tone="lime" onClick={next}>Roll the credits</Button>
          <Button onClick={async () => { setSaid('Drawing it…'); setSaid(SHARE_SAID[await shareImage({ kind: 'pair', run: which, boxes })]); }}>Share the picture</Button>
        </div>
        <p class="end-said" role="status">{said}</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- credits
function tally(s: GameState, which: RunId): string[][] {
  const t = s.stats; const n = (x: number, one: string, many: string) => `${fmt(x)} ${x === 1 ? one : many}`;
  const h = Math.floor(t.playMs / 3.6e6), m = Math.round((t.playMs % 3.6e6) / 6e4);
  return [
    [`You opened ${n(boxesOpened(s), 'box', 'boxes')}.`, which === 'gloves' ? `${n(run(s).socksFound, 'left glove', 'left gloves')} came out. None of them could clap.` : `${n(run(s).socksFound, 'left sock', 'left socks')} came out. Dennis asked every one if it had seen the other.`],
    [`You licked ${n(t.licks, 'parcel', 'parcels')}.`, t.pokes ? `You poked Dennis ${n(t.pokes, 'time', 'times')}. He kept a tally on the inside.` : 'You never once poked Dennis. He’d been bracing for it.', t.popupsNo ? `You told the shop no ${n(t.popupsNo, 'time', 'times')}. It respects you now.` : 'You never told the shop no. It thinks you’re friends.'],
    [`You earned ${fmt(t.lintEarned)} lint.`, 'It was lint.', `${n(t.soldUnopened, 'box', 'boxes')} went to the raccoon unopened. He opened none of them either.`],
    [`${n(t.meetings, 'meeting', 'meetings')} attended.`, `${n(t.trades, 'regret', 'regrets')}, by machine.`, `Longest run without anything good: ${n(t.longestDry, 'item', 'items')}. Sorry about that.`],
    [h || m ? `You were here for ${h ? `${n(h, 'hour', 'hours')} and ` : ''}${n(m, 'minute', 'minutes')}.` : 'You were here for no time at all.', 'He noticed.'],
  ];
}
/** The second time round it is one short page, and every number on it belongs to the gloves. */
function gloveCredits(s: GameState): { title: string; lines: string[] }[] {
  const n = run(s).socksFound;
  return [
    { title: 'Mostly Gloves', lines: ['The same people, with colder hands.'] },
    { title: 'Starring', lines: ['Dennis, who had done this before', 'A raccoon, wearing one of ours'] },
    { title: 'By hand', lines: [`${fmt(n)} left gloves came out.`, `That’s ${fmt(n * 5)} fingers, if you count the thumbs. Mittens disagree.`, 'None of them could clap. Now two of them can.'] },
  ];
}
const CAST: DennisSkin[] = ['soggy', 'nice', 'gamer', 'corporate', 'idea', 'pity', 'tiny'];
/** Pixels a second. Slow enough to see who everyone is, quick enough that they all get past. */
const WALK = 200;

/** Everything in the game walks past. Things you never found go by in shadow. */
function Parade({ paused }: { paused: boolean }) {
  const all = useMemo<ComponentChildren[]>(() => {
    const album = game.value.album;
    const things = [...ITEMS, ...(game.value.run === 'gloves' ? GLOVES : [])].map((d) => <span class={cx('end-thing', !album[d.id] && 'end-shadow')}><ItemArt id={d.id} /></span>);
    const cast = [...CAST.map((k) => <span class="end-box"><Dennis skin={k} mood="happy" open stickers={k === 'soggy' ? game.value.stickers : undefined} /></span>), <span class="end-box"><Raccoon mood="smug" /></span>];
    // 47 shares no factor with either length, so this visits everything once, well mixed.
    return things.map((_, i) => things[(i * 47) % things.length]!).flatMap((x, i) => (i % 16 === 3 && cast[(i - 3) / 16] ? [cast[(i - 3) / 16], x] : [x]));
  }, []);
  const [n, setN] = useState(1); const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: innerWidth, h: 100 });
  useEffect(() => { const f = () => ref.current && setSize({ w: ref.current.clientWidth, h: ref.current.clientHeight }); f(); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []);
  const gap = (size.h / WALK) * 1000, takes = (size.w + 160) / WALK;
  useEffect(() => { if (paused) return; const t = setInterval(() => { if (!document.hidden) setN((x) => x + 1); }, gap); return () => clearInterval(t); }, [paused, gap]);
  const from = Math.max(0, n - Math.ceil((takes * 1000) / gap) - 1);
  return <div ref={ref} class={cx('end-parade', paused && 'end-paused')} aria-hidden="true">{Array.from({ length: n - from }, (_, k) => { const i = from + k; return <div class="end-walk" key={i} style={{ animationDuration: `${takes}s`, '--far': `${size.w}px` }}><div class="end-bob" style={{ animationDelay: `${-(i % 5) * 0.13}s` }}>{all[i % all.length]}</div></div>; })}</div>;
}

function Roll({ which, next }: { which: RunId; next: () => void }) {
  const still = useReducedMotion(); const view = useRef<HTMLDivElement>(null); const page = useRef<HTMLDivElement>(null);
  const anim = useRef<Animation | null>(null); const [paused, setPaused] = useState(false);
  const gloves = which === 'gloves'; const facts = useMemo(() => (gloves ? [] : tally(game.value, which)), []);
  const pages = useMemo(() => (gloves ? gloveCredits(game.value) : CREDITS), []); const last = useRef<HTMLElement>(null);
  useEffect(() => {
    audio.music('credits');
    announce('Credits.');
    if (still) return;
    // Up it goes, until "The end" is in the middle, and there it stays for a while.
    const v = view.current!.clientHeight, end = last.current!; const from = v * (gloves ? 0.6 : 0.86), to = v / 2 - end.offsetTop - end.offsetHeight / 2;
    const up = ((from - to) / 62) * 1000, stay = 3600;
    const a = page.current!.animate([{ transform: `translateY(${from}px)` }, { transform: `translateY(${to}px)`, offset: up / (up + stay) }, { transform: `translateY(${to}px)` }], { duration: up + stay, fill: 'both' });
    a.onfinish = next; anim.current = a;
    return () => { a.onfinish = null; a.cancel(); };
  }, [still]);
  const toggle = () => { setPaused(!paused); if (paused) anim.current?.play(); else anim.current?.pause(); };
  return (
    <div class={cx('end-roll', still && 'end-roll-still')}>
      <h1 class="sr" tabIndex={-1}>Credits</h1>
      <div class="end-view" ref={view} tabIndex={still ? 0 : undefined}>
        <div class="end-page" ref={page}>
          {pages.map((c, i) => (
            <>
              <section key={c.title}><h2>{c.title}</h2>{c.lines.map((l) => <p key={l}>{l}</p>)}</section>
              {facts[i - 1] && <section class="end-fact">{facts[i - 1]!.map((l) => <p key={l}>{l}</p>)}</section>}
            </>
          ))}
          {still && <div class="end-everyone" aria-hidden="true">{ITEMS.map((d) => <span key={d.id} class={cx(!game.value.album[d.id] && 'end-shadow')}><ItemArt id={d.id} /></span>)}</div>}
          <section ref={last}><h2>The end</h2><p>{which === 'gloves' ? 'Of the hands.' : 'Of the socks.'}</p></section>
        </div>
      </div>
      {!still && <Parade paused={paused} />}
      <div class="end-bar">
        {still ? <Button tone="lime" class="end-first" onClick={next}>On we go</Button> : (
          <>
            <Button class="end-first" onClick={toggle}>{paused ? 'Carry on' : 'Pause'}</Button>
            <Skip label="Skip credits" onSkip={next} />
          </>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- one more thing
function Ask({ which, again }: { which: RunId; again: () => void }) {
  const once = useArrival(900);
  const [talk, setTalk] = useState(true);
  const gloves = which === 'gloves';
  const text = gloves ? 'I looked into hats. They come one at a time. Nobody has ever lost half a hat. I think we’re finished, mate.' : 'Do you own any gloves?';
  useEffect(() => {
    speak(text, gloves ? 'happy' : 'suspicious');
    const t = setTimeout(() => setTalk(false), 1600); return () => clearTimeout(t);
  }, []);
  const stay = () => { dispatch({ type: 'endingDone' }); line('after-ending'); };
  const go = () => { dispatch({ type: 'endingDone' }); dispatch({ type: 'startGloves' });
    // He has just asked, so he doesn't ask again.
    const hello = LINES.filter((l) => l.on === 'gloves' && !l.after && !/own any gloves/i.test(l.text)); const l = hello[Math.floor(Math.random() * hello.length)];
    if (l) speak(l.text, l.mood); else line('gloves');
  };
  return (
    <div class="end-ask">
      <Rays colour="#ffdd1f" colour2="#ffc400" cy={56} />
      <div class="end-ground" />
      <h1 class="sr" tabIndex={-1}>One more thing. {text}</h1>
      <Bubble side="down">{gloves ? <>{text}</> : <b>{say.value?.text ?? text}</b>}</Bubble>
      <div class="end-asker"><Dennis mood={gloves ? 'happy' : 'suspicious'} talking={talk} stickers={game.value.stickers} /></div>
      <div class="end-choice">
        {gloves ? <Button big tone="lime" onClick={once(stay)}>Finished</Button> : (
          <>
            <Button big tone="lime" onClick={once(go)}>Yes</Button>
            <Button big onClick={once(stay)}>Not today</Button>
          </>
        )}
        <p>{gloves ? 'You can keep opening boxes. He’ll be here either way.' : 'Yes starts Mostly Gloves: a shorter run with fresh lint and an empty shelf. Your socks stay exactly where they are, and you can swap in Settings.'}</p>
        <Button tone="ghost" onClick={once(again)}>Watch the credits again</Button>
      </div>
    </div>
  );
}
