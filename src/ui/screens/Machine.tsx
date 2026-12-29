import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  favouriteLimit, feedPick, has, itemValue, RARITIES, RARITY, rarityOf, REGRET, run, type GameEvent, type LootItem, type Rarity,
} from '../../core';
import { ITEM, ITEMS_BY_RARITY, UPGRADES } from '../../content';
import { Dennis, Icon, ItemArt, Raccoon, Rays, SpeechTail } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, go, line, raccoonLine, refused, say, toasts } from '../../app/store';
import { Button, Modal, RarityMark, announce, cx, fmt, rarityName, useKeys, useLayout, useReducedMotion } from '../kit';
import { stackUp, useCells, type Stack } from './AlbumParts';
import { MachineRig, type Rig } from './MachineRig';
import './Machine.css';

const FEED = REGRET.feed;
const FEEDABLE = RARITIES.slice(0, -1) as Rarity[];
const next = (r: Rarity) => RARITIES[RARITIES.indexOf(r) + 1]!;
const funnelName = UPGRADES.find((u) => u.effect.kind === 'bulkFeed')?.name ?? 'an upgrade';
const NOISES = ['HMM', 'CHEW', 'HMMM', 'UH OH', 'PARDON', 'NEARLY'];
type Traded = Extract<GameEvent, { type: 'traded' }>;
/** 1,224 becomes 1.2k: a badge has room for four characters. */
const few = (n: number) => (n < 1000 ? fmt(n) : `${+(n / 1000).toFixed(1)}k`);
const chance = `${REGRET.doubleChance * 100}%`;

export function MachineScreen() {
  const s = game.value; const shelf = run(s).shelf; const still = useReducedMotion(); const desktop = useLayout() === 'desktop';
  const [phase, setPhase] = useState<'load' | 'run' | 'result'>('load');
  const free = useMemo(() => shelf.filter((l) => !l.fav && !l.gift), [shelf]);
  const count = (r: Rarity) => free.reduce((n, l) => n + (rarityOf(l.item) === r ? 1 : 0), 0);
  const [rarity, setRarity] = useState<Rarity>(() => FEEDABLE.find((r) => count(r) >= FEED) ?? 'sock');
  const [fed, setFed] = useState<LootItem[]>([]); const [got, setGot] = useState<Traded | null>(null);
  const [note, setNote] = useState(''); const [noise, setNoise] = useState('???'); const [peek, setPeek] = useState<LootItem | null>(null); const [rules, setRules] = useState(false);
  const rig = useRef<Rig>(null); const cells = useCells(); const root = useRef<HTMLDivElement>(null); const lift = useRef<HTMLDivElement>(null);
  const waits = useRef<number[]>([]); const held = useRef<typeof toasts.value>([]); const last = useRef<Traded | null>(null); const fedNow = useRef(fed); fedNow.current = fed;
  const later = (f: () => void, ms: number) => { waits.current.push(window.setTimeout(f, ms)); };
  const hush = () => { waits.current.forEach(clearTimeout); waits.current = []; };
  const letToasts = () => { if (held.current.length) { toasts.value = [...toasts.value, ...held.current].slice(-4); held.current = []; } };
  useEffect(() => { const t = setTimeout(() => raccoonLine('machine'), 900); return () => { clearTimeout(t); hush(); letToasts(); }; }, []);

  // On a small screen a note lies over the last row of things, so it doesn't stay for ever.
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(''), 6500); return () => clearTimeout(t); }, [note]);

  // While it chews, what came out is already on the shelf. The picker keeps quiet about it.
  const inside = useMemo(() => new Set(fed.map((l) => l.uid)), [fed]);
  const frozen = useRef<Stack[]>([]); const sums = useRef<number[]>([]);
  if (phase === 'load') sums.current = FEEDABLE.map(count);
  const stacks = useMemo(() => phase === 'load' ? stackUp(s, free.filter((l) => rarityOf(l.item) === rarity)).sort((a, b) => a.value - b.value || b.loot.length - a.loot.length) : frozen.current, [free, rarity, phase, s.setsDone]);
  frozen.current = stacks;
  const owned = useMemo(() => { const m = new Map<string, number>(); for (const l of shelf) m.set(l.item, (m.get(l.item) ?? 0) + 1); return m; }, [shelf]);
  const have = count(rarity), full = fed.length >= FEED;
  // Left socks can always be shovelled in. The funnel from the Room does it for every sort.
  const canFill = rarity === 'sock' || has(s, 'bulkFeed');
  const dealFor = (l: LootItem[]) => `Worth ${fmt(l.reduce((n, x) => n + itemValue(s, x), 0))} now. Comes out worth ${fmt(itemValue(s, { uid: 0, item: ITEMS_BY_RARITY[next(rarity)][0]!.id, mult: Math.min(...l.map((x) => x.mult)) }))}.`;
  const deal = full ? dealFor(fed) : fed.length ? `Worth ${fmt(fed.reduce((n, l) => n + itemValue(s, l), 0))} so far.` : '';
  const kept = shelf.filter((l) => (l.fav || l.gift) && rarityOf(l.item) === rarity).length;

  // ------------------------------------------------------------------ feeding
  /** The picture arcs over to the funnel and lands behind its lip. */
  const fly = (item: LootItem, from: Element | null, delay = 0) => {
    const layer = lift.current, svg = from?.querySelector('svg'); if (still || !layer || !svg || !rig.current) { setPeek(item); audio.sfx('feed', { delay: delay / 1000 }); return; }
    const a = svg.getBoundingClientRect(), m = rig.current.mouth(), o = layer.getBoundingClientRect(), size = m.width * 0.62;
    const d = document.createElement('div'); d.className = 'mc-fly'; d.append(svg.cloneNode(true)); d.style.width = d.style.height = `${size}px`;
    const x0 = a.left + a.width / 2 - size / 2 - o.left, y0 = a.top + a.height / 2 - size / 2 - o.top, x1 = m.left + m.width / 2 - size / 2 - o.left, y1 = m.bottom - size * 1.15 - o.top;
    const top = Math.min(y0, y1) - 40, k = a.width / size, turn = x1 > x0 ? 200 : -200; layer.append(d);
    const go1 = d.animate([
      { transform: `translate(${x0}px,${y0}px) scale(${k})`, easing: 'cubic-bezier(.2,.6,.5,1)' },
      { transform: `translate(${(x0 + x1) / 2}px,${top}px) scale(1.1) rotate(${turn * 0.6}deg)`, easing: 'cubic-bezier(.5,0,.8,.5)' },
      { transform: `translate(${x1}px,${y1}px) scale(1) rotate(${turn}deg)` }], { duration: 380, delay, fill: 'both' });
    later(() => audio.sfx('feed', { pitch: 0.92 + Math.random() * 0.2 }), delay + 120);
    go1.onfinish = () => {
      // It pushes the one before it down, and stays poking out until the next one or the lever.
      d.remove(); rig.current?.swallow(); if (fedNow.current.some((l) => l.uid === item.uid)) setPeek(item);
    };
  };
  const cell = (key: string) => [...(cells.current?.querySelectorAll('[data-stack]') ?? [])].find((c) => (c as HTMLElement).dataset.stack === key) ?? null;
  const feed = (k: Stack) => {
    const f = fedNow.current; const l = [...k.loot].reverse().find((x) => !f.some((y) => y.uid === x.uid)); if (!l || phase !== 'load') return;
    if (f.length >= FEED) { audio.sfx('refuse'); setNote('It’s full. Ten is all it can chew.'); announce('The funnel is full.'); return; }
    const now = [...f, l]; fedNow.current = now; setFed(now); fly(l, cell(k.key));
    const only = owned.get(l.item) === 1; const text = only ? `That was your only ${k.name}. It’s still in the album.` : '';
    setNote(text); announce(`${k.name} in. ${now.length} of ${FEED}. ${text}${now.length === FEED ? ` ${dealFor(now)}` : ''}`);
    if (now.length === 1) raccoonLine('feed');
  };
  useEffect(() => { if (!fed.length) setPeek(null); }, [fed.length]);
  const back = (k: Stack) => {
    const l = [...fed].reverse().find((x) => k.loot.some((y) => y.uid === x.uid)); if (!l) return;
    const rest = fed.filter((x) => x !== l); fedNow.current = rest; setFed(rest); setPeek(rest.at(-1) ?? null); audio.sfx('back'); announce(`${k.name} back out. ${fed.length - 1} of ${FEED}.`); setNote('');
    // Its own button may be about to vanish.
    requestAnimationFrame(() => { if (document.activeElement === document.body) (cell(k.key) as HTMLElement | null)?.focus(); });
  };
  const empty = () => { fedNow.current = []; setFed([]); setPeek(null); setNote(''); audio.sfx('back'); announce('Funnel emptied. Nothing was lost.'); requestAnimationFrame(() => cells.current?.querySelector<HTMLElement>('[data-cell]')?.focus()); };
  const fill = () => {
    const uids = feedPick(s, rarity); if (!uids.length) { audio.sfx('refuse'); return; }
    const ten = uids.map((u) => shelf.find((l) => l.uid === u)!); setFed(ten);
    fedNow.current = ten; if (inside.has(ten.at(-1)!.uid)) setPeek(ten.at(-1)!);
    ten.forEach((l, i) => { const k = stacks.find((x) => x.loot.includes(l)); if (k && !inside.has(l.uid)) fly(l, cell(k.key), i * 65); });
    const lone = new Set(ten.filter((l) => owned.get(l.item) === ten.filter((x) => x.item === l.item).length).map((l) => l.item));
    const text = lone.size ? `It took the ten worth least. That includes ${lone.size === 1 ? `your last ${ITEM[[...lone][0]!]?.name}` : `the last of ${lone.size} things you own`}.` : 'It took the ten worth least.';
    setNote(text); announce(`${text} ${dealFor(ten)} Ready for the lever.`); raccoonLine('feed');
    setTimeout(() => document.getElementById('mc-pull')?.focus(), 30);
  };
  const choose = (r: Rarity) => { if (r === rarity) return; audio.sfx('tap'); setRarity(r); setFed([]); setNote(fed.length ? 'One sort at a time, so the funnel was emptied. Nothing was lost.' : ''); };

  // ------------------------------------------------------------------ the lever
  const pulled = (): boolean => {
    // Settled and saved now. Everything after this line is noise.
    const before = toasts.value; const events = dispatch({ type: 'trade', uids: fedNow.current.map((l) => l.uid) });
    held.current = toasts.value.filter((t) => !before.includes(t)); toasts.value = before;
    const t = events.find((e): e is Traded => e.type === 'traded');
    if (!t) {
      const why = refused(events)?.reason; audio.sfx('refuse');
      setNote(why === 'shelf-full' ? 'There’s no room for what comes out. Sell a thing or two first.' : 'It coughed them back up. Try another ten.'); setFed([]); return false;
    }
    last.current = t; setNote(''); setPhase('run'); hush();
    if (still || s.settings.quickReveals) { later(finish, still ? 500 : 150); return true; }
    audio.sfx('machineRun', { delay: 0.25 });
    const shake = root.current?.querySelector('.mc-rig');
    shake?.animate([{ transform: 'none' }, { transform: 'translateY(10px) scale(1.04,.94)' }, { transform: 'translateY(-14px) rotate(-2deg)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
    NOISES.forEach((n, i) => later(() => setNoise(n), 200 + i * 300));
    // A cough at each of these, bigger every time.
    [650, 1200, 1750].forEach((ms, i) => later(() => {
      const p = 7 + i * 6; if (i === 2) audio.sfx('shake', { pitch: 0.6 });
      shake?.animate([{ transform: 'none' }, { transform: `translate(${-p / 2}px,${-p}px) rotate(${-1.5 - i}deg)` }, { transform: `translate(${p / 2}px,3px) scale(1.05,.93) rotate(${1 + i}deg)` }, { transform: `translateY(${-p / 3}px)` }, { transform: 'none' }], { duration: 260 });
    }, ms));
    later(() => { setNoise(t.got.length > 1 ? 'TWO!' : 'DONE'); audio.sfx('machineDing'); }, 2050);
    later(finish, 2350); return true;
  };
  function finish() {
    const t = last.current; if (!t) return; hush(); setNoise('???'); setGot(t); setPhase('result'); audio.fanfare(t.rarity);
    announce(`${t.got.length > 1 ? 'Two came out' : 'Out came'}: ${t.got.map((l) => ITEM[l.item]?.name).join(' and ')}. ${RARITY[t.rarity].name}.`);
    if (t.got.length > 1) line('regret-two'); else if (t.rarity === 'mum') line('got-mum'); else line('regret-pull');
    setTimeout(letToasts, 1500);
  }
  const again = () => {
    setGot(null); setFed([]); setPhase('load'); audio.sfx('keep'); say.value = null;
    setTimeout(() => { if (got && got.got.length > 1) raccoonLine('two'); else if (got?.rarity === 'mum') raccoonLine('top'); }, 400);
    setTimeout(() => (cells.current?.querySelector<HTMLElement>('[data-cell]') ?? document.getElementById('mc-title'))?.focus(), 40);
  };
  useKeys({
    ' ': () => { if (phase === 'run') finish(); }, Escape: () => { if (phase === 'run') finish(); else if (phase === 'result') again(); },
    Enter: () => { if (phase === 'run') finish(); else if (phase === 'load' && full) rig.current?.pull(); },
  });

  // ------------------------------------------------------------------ drawing
  const art = useMemo(() => new Map(stacks.map((k) => [k.key, <ItemArt id={k.item} laminated={k.laminated} />])), [stacks]);
  const grid = useMemo(() => stacks.map((k) => {
    const n = k.loot.filter((l) => inside.has(l.uid)).length, left = k.loot.length - n, only = owned.get(k.item) === 1;
    return (
      <li key={k.key} class={cx('mc-item', !left && 'mc-out')}>
        <button type="button" data-cell="" data-stack={k.key} class="mc-card" aria-disabled={!left || undefined} onClick={() => feed(k)}
          aria-label={`Feed in ${k.name}${k.laminated ? ', laminated' : ''}. ${only ? 'Your only one' : `${left} left`}. ${fmt(k.value)} lint${k.mult > 1 ? `, times ${k.mult}` : ''}.${n ? ` ${n} fed in.` : ''}`}>
          {art.get(k.key)}
          <span class="mc-name">{k.name}</span>
          {left > 1 && <span class="mc-left">{few(left)}{!(n > 0 && left >= 100) && ' left'}</span>}
          {only && left > 0 && <span class="mc-only">Only one</span>}
          <span class={cx('mc-foot', `r-${k.rarity}`)}>{n > 0 && <b class="mc-in">✓{n > 1 && n}</b>}<span class="mc-kind" aria-hidden="true">{RARITY[k.rarity].symbol}</span>{fmt(k.value)}{k.mult > 1 && <small>×{k.mult}</small>}</span>
        </button>
        {n > 0 && <button type="button" class="mc-back" onClick={() => back(k)} aria-label={`Take one ${k.name} back out. ${n} in`}><span aria-hidden="true" /></button>}
      </li>
    );
  }), [stacks, inside, owned, phase, desktop]);
  const talk = say.value?.who === 'raccoon' && phase !== 'result' ? say.value.text : 'No refunds.';
  useEffect(() => { if (say.value?.who !== 'raccoon') return; const id = say.value.id; const t = setTimeout(() => { if (say.value?.id === id) say.value = null; }, 2500 + say.value.text.length * 60); return () => clearTimeout(t); }, [say.value?.id]);
  return (
    <div class={cx('mc', `mc-${phase}`)} ref={root} onPointerDown={() => { if (phase === 'run') finish(); }}>
      <Alley />
      <h1 class="sr" id="mc-title" tabIndex={-1}>The Regret Machine</h1>
      <section class="mc-pick" aria-label="Your things">
        <div class="mc-chips" role="group" aria-label="What to feed it">
          {FEEDABLE.map((r, i) => <button type="button" key={r} class={cx('mc-chip', `r-${r}`)} aria-pressed={rarity === r} disabled={phase !== 'load'} onClick={() => choose(r)}>
            <span class="mc-sym" aria-hidden="true">{RARITY[r].symbol}</span><span class="mc-chipname">{rarityName(r)}</span><i>{few(sums.current[i]!)}</i></button>)}
          <button type="button" class="mc-chip mc-help" aria-label="The rules" onClick={() => { audio.sfx('tap'); setRules(true); }}>?</button>
        </div>
        <p class="mc-deal">Ten <RarityMark rarity={rarity} /> <Icon name="arrow" size={18} /><span class="sr"> become </span> one <RarityMark rarity={next(rarity)} /></p>
        <div class="mc-shelf" inert={phase !== 'load'}>
          {stacks.length > 0 && <ul class="mc-grid" ref={cells as never}>{grid}</ul>}
          {phase === 'load' && have < FEED && (
            <div class="mc-few"><p>{have ? `You have ${have} of these. It wants ten.` : `Nothing here from “${rarityName(rarity)}”.`} {FEEDABLE.some((r) => count(r) >= FEED) ? 'Another sort has enough.' : 'Keep more from your boxes and come back.'}</p><Button onClick={() => go('play')}>Get more</Button></div>
          )}
          {kept > 0 && phase === 'load' && <p class="mc-kept">{kept === 1 ? 'One favourite or gift is' : `${kept} favourites and gifts are`} staying well out of it.</p>}
        </div>
      </section>
      <section class="mc-stage" aria-label="The machine">
        <MachineRig rig={rig} peek={peek && <span class={cx('mc-peek', phase === 'run' && 'is-down')} key={peek.uid}><ItemArt id={peek.item} laminated={peek.laminated} /></span>} ready={full && phase === 'load'} busy={phase === 'run'} done={noise === 'DONE' || noise === 'TWO!'} label={phase === 'run' ? noise : '???'} big={has(s, 'bulkFeed')} still={still} onPull={pulled}
          onStuck={() => { audio.sfx('refuse'); setNote(`It won’t budge. ${FEED - fed.length} more to go.`); }} />
        <div class="mc-guard">
          <div class="mc-bubble">{talk}<span class="mc-tail"><SpeechTail /></span></div>
          <Raccoon mood={phase === 'run' ? 'shock' : full ? 'smug' : 'cool'} talking={talk !== 'No refunds.'} />
        </div>
      </section>
      <section class="mc-bar" aria-label="Controls">
        <div class="mc-count"><div class="mc-pips" aria-hidden="true">{Array.from({ length: FEED }, (_, i) => <i key={i} class={cx(i < fed.length && `mc-on r-${rarity}`)} />)}</div>
          <p><b>{fed.length} of {FEED} fed in</b></p>{deal && <p class="mc-worthline">{deal}</p>}</div>
        <p class={cx('mc-note', !note && phase !== 'run' && 'mc-quiet')} role="status">{phase === 'run' ? <><span aria-hidden="true">Tap anywhere to hurry it up.</span><span class="sr">Working. Enter hurries it up.</span></> : note}</p>
        <div class="mc-acts">
          {fed.length > 0 && phase === 'load' ? <Button class="mc-side" sound={null} onClick={empty}>Empty it</Button>
            : canFill ? <Button class="mc-side" sound={null} why={have < FEED ? 'Needs ten' : undefined} onClick={fill}>Fill it for me</Button>
            : <Button class="mc-side" onClick={() => setRules(true)}>The rules</Button>}
          <Button id="mc-pull" tone="lime" big sound={null} why={full || phase !== 'load' ? undefined : fed.length ? `${FEED - fed.length} more` : 'Feed it ten first'} onClick={() => { if (phase === 'run') finish(); else rig.current?.pull(); }}>{phase === 'run' ? 'Hurry up' : 'Pull the lever'}</Button>
        </div>
        <p class="mc-rule">Ten of one sort become one of the next. {chance} chance of two. No refunds. <button type="button" onClick={() => { audio.sfx('tap'); setRules(true); }}>All the rules</button></p>
      </section>
      <div class="mc-lift" ref={lift} aria-hidden="true" />
      {phase === 'result' && got && <Result t={got} still={still} rig={rig.current} onDone={again} />}
      {rules && (
        <Modal title="The rules, on the wall" onClose={() => setRules(false)}>
          <ul class="mc-rules">
            <li>Ten of one rarity become <b>one</b> of the next.</li><li>{chance} of the time, <b>two</b> come out.</li>
            <li>What comes out keeps the <b>lowest</b> box bonus you fed in. One ×1 in the funnel makes it ×1.</li>
            <li>Unless it’s “{RARITY.ohno.name}” going in, what comes out is usually worth less lint. It is called the Regret Machine.</li>
            <li>No refunds. You can empty the funnel until the lever goes down.</li>
            <li>Favourites and gifts can’t go in.</li><li>“{RARITY.mum.name}” can’t go in. There is nothing above it.</li>
            <li>The result is decided and saved the moment the lever drops. The shaking is for show.</li>
            {!has(s, 'bulkFeed') && <li>The {funnelName}, from the Room, does “Fill it for me” for every sort. {rarityName('sock')}s get it for free.</li>}
          </ul>
          <p style={{ marginTop: '14px' }}><Button tone="ink" onClick={() => setRules(false)}>Right</Button></p>
        </Modal>
      )}
    </div>
  );
}

function Result({ t, still, rig, onDone }: { t: Traded; still: boolean; rig: Rig | null; onDone: () => void }) {
  const s = game.value; const cards = useRef<HTMLUListElement>(null); const go1 = useRef<HTMLButtonElement>(null); const box = useRef<HTMLElement>(null); const [safe, setSafe] = useState('');
  useEffect(() => {
    box.current?.focus({ preventScroll: true });
    const c = rig?.chute(); if (still || !c) return;
    [...cards.current!.children].forEach((el, i) => {
      const b = el.getBoundingClientRect(), dx = c.left + c.width / 2 - b.left - b.width / 2, dy = c.top + c.height / 2 - b.top - b.height / 2;
      el.animate([{ transform: `translate(${dx}px,${dy}px) scale(.12) rotate(-40deg)`, easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: `translate(${dx * 0.3}px,${dy * 0.2 - 70}px) scale(.8) rotate(14deg)`, offset: 0.55 }, { transform: 'scale(1.12) rotate(-4deg)', offset: 0.82 }, { transform: 'none' }], { duration: 520, delay: i * 180, fill: 'backwards' });
    });
  }, []);
  useKeys({ Enter: onDone, ' ': onDone });
  const heart = (l: LootItem) => {
    const no = refused(dispatch({ type: 'favourite', uid: l.uid, on: true })); audio.sfx(no ? 'refuse' : 'favourite');
    const text = no ? `You already have ${favouriteLimit(s)} favourites, which is the limit.` : 'Favourite. It can’t be sold or fed to anything.'; setSafe(text); announce(text);
  };
  const isFav = (l: LootItem) => !!run(game.value).shelf.find((x) => x.uid === l.uid)?.fav; const two = t.got.length > 1;
  return (
    <section class={cx('mc-res', `mc-r-${t.rarity}`, two && 'mc-two')} aria-label="What came out" ref={box} tabIndex={-1}>
      <Rays colour="#7446d6" colour2="#6538c4" spin />
      <h2>{two ? 'Two!' : RARITY[t.rarity].name}{t.rarity === 'mum' && '!'}</h2>
      <ul class="mc-got" ref={cards}>{t.got.map((l) => (
        <li key={l.uid}>
          <div class="mc-sun"><ItemArt id={l.item} />{t.fresh.includes(l.item) && <span class="mc-new">New</span>}</div>
          <p class="mc-tag">{ITEM[l.item]?.name}</p>
          <p class="mc-worth"><RarityMark rarity={t.rarity} /> <span>{fmt(itemValue(s, l))} lint{l.mult > 1 ? ` (×${l.mult})` : ''}</span></p>
          <button type="button" class="btn mc-heart" aria-pressed={isFav(l)} aria-label={`Favourite ${ITEM[l.item]?.name}`} onClick={() => !isFav(l) && heart(l)}><span class="btn-face"><Icon name="heart" size={20} />{isFav(l) ? 'Safe' : 'Favourite'}</span></button>
        </li>
      ))}</ul>
      <p class="mc-blurb" role="status">{safe || (two ? `That happens ${chance} of the time.` : ITEM[t.got[0]!.item]?.blurb)}</p>
      <div class="mc-end">
        {say.value?.who === 'dennis' && <div class="mc-den" aria-hidden="true"><Dennis mood={say.value.mood} talking /><p>{say.value.text}</p></div>}
        <button ref={go1} type="button" class="btn btn-lime btn-big" onClick={onDone}><span class="btn-face">On to the shelf</span></button>
      </div>
    </section>
  );
}

/** Brick, a drainpipe, a bin with opinions, and a puddle. */
const Alley = () => (
  <svg class="mc-alley" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M-500 -900H1500V430H-500Z" fill="#2a6c77" />
    <path d="M70 60h54v20H70zM132 86h54v20h-54zM300 30h54v20h-54zM362 56h54v20h-54zM300 82h54v20h-54zM690 120h54v20h-54zM752 146h54v20h-54zM880 40h54v20h-54zM818 66h54v20h-54zM120 300h54v20h-54zM182 326h54v20h-54zM560 330h54v20h-54zM870 320h54v20h-54zM500 -60h54v20h-54zM200 -120h54v20h-54zM760 -160h54v20h-54z" fill="#235c66" />
    <path d="M-500 430H1500V900H-500Z" fill="#173f47" /><path d="M-500 430H1500V442H-500Z" fill="#0f3138" />
    <path d="M642 -900V390Q642 416 616 416" fill="none" stroke="#1d4e57" stroke-width="22" /><path d="M626 100h32v14h-32zM626 280h32v14h-32z" fill="#143c44" />
    <path d="M560 540C590 520 700 522 740 536C790 552 720 572 650 570C590 570 520 562 560 540Z" fill="#20535d" />
  </svg>
);
