import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import {
  BOXES, RARITIES, SHELF_BOXES, boxesOpened, canTake, nextGoal, nextStep, pityLimit, priceOf, run, scripted, updatesLeft, GAMER_UPDATES, shelfCap, shelfUsed,
  type BoxId, type DennisMood, type GameState, type ShelfBoxId,
} from '../../core';
import { Burst, Dennis, Raccoon, SpeechTail } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, go, hadSave, hush, lastBox, line, maybePopup, popup, say, shuffling, speak, story, takeBox } from '../../app/store';
import { Button, Meter, RarityMark, announce, cx, fmt, thing as thingNow, useArrival, useKeys, useLayout, useReducedMotion } from '../kit';
import { SQUASH, Says, idleLine, move, oncePerPress, poke, useTalk, useTimers } from './ShelfTalk';
import { Parcel, RoomHints, SockPile } from './ShelfScenery';
import './Shelf.css';

// Kept between visits to the shelf, but not worth saving.
/** A cheaper box the player picked with a dearer one on offer. Theirs to pick, so the shelf comes back to it. */
let chosen: ShelfBoxId | null = null;
let greeted = false;
let nearSaid = false;

const MOOD: Record<ShelfBoxId, DennisMood> = { soggy: 'meh', nice: 'happy', gamer: 'grin', corporate: 'meh' };
const seenKey = (b: ShelfBoxId) => `box-${b}`;
const isShown = (b: ShelfBoxId) => { const g = game.value; return b === 'soggy' || g.seen.includes(seenKey(b)) || g.stats.opened[b] > 0; };
/** The box the green button would open next: the dearest they can pay for and have met, or the free one. Pity boxes are asked about separately. */
const usual = (s: GameState): ShelfBoxId => {
  const clear = { pityBoxes: 0, tray: [] }; const { socks, gloves } = s.runs;
  const runs = s.run === 'gloves' && gloves ? { ...s.runs, gloves: { ...gloves, ...clear } } : { ...s.runs, socks: { ...socks, ...clear } };
  return nextStep({ ...s, runs }, new Set(), SHELF_BOXES.filter((b) => !isShown(b))).box;
};
const startOn = (s: GameState): ShelfBoxId => {
  // Since moved up a box, by the green button: that settles it.
  if (chosen && lastBox && SHELF_BOXES.indexOf(lastBox) > SHELF_BOXES.indexOf(chosen)) chosen = null;
  return chosen && !canTake(s, chosen) ? chosen : usual(s);
};
const priceText = (n: number) => (n ? `${fmt(n)} lint` : 'Free');

/** All five printed odds, straight from the table the rules use. */
export function ShelfOdds({ box }: { box: BoxId }) {
  return (
    <ul class="shelf-odds" aria-label="Odds for each item">
      {RARITIES.map((r, i) => BOXES[box].odds[i]! > 0 && <li key={r}><RarityMark rarity={r} /><strong>{BOXES[box].odds[i]}%</strong></li>)}
    </ul>
  );
}

export function ShelfScreen() {
  const s = game.value; const r = run(s); const layout = useLayout(); const reduced = useReducedMotion();
  const { speech, talking } = useTalk(); const later = useTimers();
  const [sel, setSel] = useState<ShelfBoxId>(() => startOn(s));
  const [notNow, setNotNow] = useState(false);
  const [fresh, setFresh] = useState<ShelfBoxId | null>(null);
  const track = useRef<HTMLDivElement>(null); const aim = useRef<number | null>(null); const body = useRef<HTMLSpanElement>(null);
  const root = useRef<HTMLDivElement>(null);
  /** They have picked a box since arriving, so one coming out of its paper doesn't take the middle from it. */
  const picked = useRef(false);
  const pity = r.pityBoxes > 0 && !notNow; const thing = thingNow();
  const at = SHELF_BOXES.indexOf(sel); const busy = shuffling.value;

  // ---- arriving
  /** The carousel moved by itself: the button under the thumb now costs something else, so it waits a moment. */
  const [moved, setMoved] = useState(0); const ready = useArrival(moved || priceOf(s, sel) ? 600 : 0, moved || undefined);
  useEffect(() => {
    root.current?.querySelector<HTMLElement>('.shelf-take button')?.focus({ preventScroll: true });
    const g = game.value; const n = boxesOpened(g); const me = run(g);
    // Wrapped boxes come off the back of the shelf one at a time, the first time they can be afforded. Nothing else gets a word in.
    const news = SHELF_BOXES.filter((b) => !isShown(b) && me.lint >= priceOf(g, b) && !(b === 'gamer' && updatesLeft(g)));
    if (!news.length) maybePopup();
    const near = me.pity >= pityLimit(g) - 10; if (!near) nearSaid = false;
    // A remark left over from the last screen gives way to the story, and to nothing else.
    const left = say.value; hush();
    if (popup.value) { /* the shop is talking */ }
    else if (me.pityBoxes) { if (g.stats.opened.corporate > 0) speak('It’s not much. I wrapped it myself.', 'tender'); }
    else if (greeted && !news.length && story()) { /* the one thing worth stopping for */ }
    else if (left) say.value = left;
    else if (!greeted) line(n && hadSave ? 'return' : 'greeting');
    else if (near && !nearSaid) { nearSaid = true; line('pity-near'); }
    greeted = true;
    news.forEach((b, i) => later(() => {
      dispatch({ type: 'seen', key: seenKey(b) }); setFresh(b);
      if (!picked.current) { setSel(b); setMoved(i + 1); slideTo(SHELF_BOXES.indexOf(b), true); }
      audio.sfx('flap', { pitch: 1 + i * 0.2 }); audio.sfx('setDone', { delay: 0.35 });
      announce(`Unwrapped: ${BOXES[b].name}, ${priceText(priceOf(g, b))}.`);
    }, 600 + i * 1700));
  }, []);
  // ---- small talk when nothing has happened for a while
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>; let said = 0;
    const wait = () => { clearTimeout(t); t = setTimeout(() => {
      if (!document.hidden && !document.querySelector('[role=dialog]') && said < 4) { said++; idleLine(); }
      wait();
    }, 24000 + said * 14000); };
    wait(); addEventListener('pointerdown', wait); addEventListener('keydown', wait);
    return () => { clearTimeout(t); removeEventListener('pointerdown', wait); removeEventListener('keydown', wait); };
  }, []);

  // ---- browsing
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined as never);
  /** While we steer the carousel ourselves, passing slides are not a choice. */
  const letGo = () => { clearTimeout(settle.current); settle.current = setTimeout(() => { aim.current = null; }, 140); };
  const slideTo = (i: number, smooth: boolean) => {
    const el = track.current; const c = el?.children[i] as HTMLElement | undefined; if (!el || !c || layout !== 'phone') return;
    aim.current = i; el.scrollTo({ left: c.offsetLeft - (el.clientWidth - c.offsetWidth) / 2, behavior: smooth && !reduced ? 'smooth' : 'instant' }); letGo();
  };
  const choose = (b: ShelfBoxId, scroll = true) => {
    if (b === sel) return;
    const i = SHELF_BOXES.indexOf(b); setSel(b); setFresh(null); picked.current = true;
    chosen = isShown(b) && !canTake(game.value, b) && SHELF_BOXES.indexOf(b) < SHELF_BOXES.indexOf(usual(game.value)) ? b : null;
    audio.sfx('tap', { pitch: 0.9 + i * 0.12 });
    if (scroll) slideTo(i, true);
  };
  useLayoutEffect(() => slideTo(at, false), [layout, pity]);
  useEffect(() => { const f = () => slideTo(SHELF_BOXES.indexOf(sel), false); addEventListener('resize', f); return () => removeEventListener('resize', f); }, [sel, layout]);
  useEffect(() => { if (!pity) move(body.current, SQUASH, 380, reduced); }, [sel]);
  const onScroll = () => {
    const el = track.current!; const mid = el.scrollLeft + el.clientWidth / 2;
    const kids = [...el.children] as HTMLElement[]; const far = kids.map((k) => Math.abs(k.offsetLeft + k.offsetWidth / 2 - mid));
    const near = far.indexOf(Math.min(...far));
    if (aim.current !== null) { letGo(); return; }
    choose(SHELF_BOXES[near]!, false);
  };
  useEffect(() => () => clearTimeout(settle.current), []);

  const take = ready((b: ShelfBoxId | 'pity') => {
    if (shuffling.value) return;
    takeBox(b);
    if (shuffling.value) announce('Soggy Dennis is shuffling back on to the shelf.');
  });
  const step = (d: number) => { const b = SHELF_BOXES[at + d]; if (b && !pity) { choose(b); announce(boxLabel(b)); } };
  useKeys({
    ArrowLeft: () => step(-1), ArrowRight: () => step(1), ArrowUp: () => step(-1), ArrowDown: () => step(1),
    Enter: (e) => { if (!e.repeat) take(pity ? 'pity' : sel); },
  });

  const boxLabel = (b: ShelfBoxId) => {
    const p = priceOf(s, b);
    return isShown(b) ? `${BOXES[b].name}, ${priceText(p)}, ${BOXES[b].odds[0]}% ${thing}` : b === 'gamer' && updatesLeft(s) ? `A wrapped box, installing update ${GAMER_UPDATES - updatesLeft(s)} of ${GAMER_UPDATES}` : `A wrapped box, ${priceText(p)}, one day`;
  };

  if (pity) {
    return (
      <div class="shelf shelf-sad" ref={root} onKeyDownCapture={oncePerPress}>
        <div class="shelf-sadbar"><h1>Pity: {pityLimit(s)} of {pityLimit(s)}</h1><Meter value={1} max={1} label="Pity" /></div>
        <div class="shelf-sadscene">
          <div class="shelf-sadsay">{speech ? <Says speech={speech} tail={28} /> : <div class="says"><h2>Oh, mate.</h2>This is hard to watch.<span class="says-tail" style={{ left: '28%' }}><SpeechTail /></span></div>}</div>
          <button type="button" class="shelf-saddennis" aria-label="Poke Dennis" onClick={() => poke(body.current, reduced)}>
            <span ref={body} class="shelf-body"><Dennis skin="pity" mood={talking && speech ? speech.mood : 'sulk'} talking={talking} /></span>
          </button>
        </div>
        <div class="shelf-sadfoot">
          <p>Free. {BOXES.pity.count} item. No socks in it{r.pityBoxes > 1 ? `. You have ${r.pityBoxes} of these` : ''}.</p>
          <ShelfOdds box="pity" />
          <div class="shelf-take"><Button tone="lime" big sound={null} onClick={() => take('pity')}>Take the pity box</Button></div>
          <Button class="shelf-notnow" onClick={() => setNotNow(true)}>Not yet, back to the shelf</Button>
        </div>
      </div>
    );
  }

  const coon = speech?.who === 'raccoon'; const goal = nextGoal(s).find((g) => g.kind !== 'box' || g.id !== sel);
  const def = BOXES[sel]; const price = priceOf(s, sel); const shown = isShown(sel); const no = canTake(s, sel); const short = Math.max(0, price - r.lint);
  const slide = (b: ShelfBoxId, i: number) => {
    const on = b === sel; const p = priceOf(s, b); const dear = r.lint < p; const seen = isShown(b); const d = BOXES[b];
    const shy = dear && !on; const speaking = on && talking && speech?.who === 'dennis';
    const mood: DennisMood = speaking ? speech!.mood : dear ? 'sleepy' : MOOD[b];
    return (
      <button key={b} type="button" class={cx('shelf-box', on && 'is-on', dear && 'is-dear', !seen && 'is-wrapped', shy && 'is-shy', fresh === b && 'is-fresh')}
        aria-pressed={on} aria-label={`${boxLabel(b)}${on ? '. Press to poke him' : ''}`} onClick={() => { if (!on) choose(b); else poke(body.current, reduced); }}
        onKeyDown={(e) => { if (e.key === 'Enter' && on) { e.preventDefault(); if (!e.repeat) take(b); } }}>
        <span class="shelf-stand">
          {fresh === b && <span class="shelf-burst"><Burst colour="#fff3dc" spin={!reduced} /></span>}
          <span class={cx('shelf-dennis', b === 'soggy' && busy && 'is-shuffling')}>
            {seen && b === 'nice' && <span class="shelf-aura"><Burst colour="#ffb000" spin={!reduced} /></span>}
            <span class="shelf-body" ref={on ? body : undefined}>
              {seen ? <Dennis skin={b} mood={mood} open={b === 'gamer' && !dear} talking={speaking} look={on ? 0 : Math.sign(at - i) * 0.7}
                stickers={b === 'soggy' ? s.stickers : undefined} /> : <Parcel n={i} />}
            </span>
          </span>
        </span>
        <span class="shelf-label">
          <span class="shelf-price">{priceText(p)}</span>
          <span class="shelf-sockodds">{seen ? `${d.odds[0]}% ${thing}` : 'One day'}</span>
        </span>
      </button>
    );
  };

  return (
    <div class="shelf" ref={root} onKeyDownCapture={oncePerPress}>
      <RoomHints />
      <div class="shelf-top">
        <div class="shelf-pity" aria-hidden="true"><span>Pity {r.pity} of {pityLimit(s)}</span><Meter value={r.pity} max={pityLimit(s)} label="Pity" /></div>
        {r.pityBoxes > 0 && <Button tone="pink" onClick={() => setNotNow(false)}>Pity box</Button>}
        <h1>Choose wisely</h1>
      </div>
      <div class="shelf-row">
        <SockPile found={r.socksFound} gloves={s.run === 'gloves'} />
        <div class="shelf-track" ref={track} role="group" aria-label="Boxes on the shelf" onScroll={layout === 'phone' ? onScroll : undefined} data-clip-ok>
          {SHELF_BOXES.map(slide)}
        </div>
        {coon && <span class="shelf-coon" key="coon"><Raccoon mood="cool" talking={talking} /></span>}
        {speech && <div class={cx('shelf-say', coon && 'is-coon')} style={layout === 'desktop' && !coon ? { '--at': at } : undefined}><Says speech={speech} tail={coon ? 86 : layout === 'desktop' ? [18, 40, 62, 84][at] : 50} /></div>}
      </div>
      <div class="shelf-under">
        {goal && <p class="shelf-goal"><b>Next:</b> {goal.text}</p>}
        <div class="shelf-info" key={sel}>
          {shown ? <>
            <div class="shelf-name"><h2>{def.name}</h2><p>{def.tagline}</p>
              <p class="shelf-facts"><b>{def.count === 1 ? '1 item' : `${def.count} items`}</b><b>Sells for ×{def.mult}</b><b>{short ? `${fmt(short)} lint short` : priceText(price)}</b></p></div>
            <div class="shelf-oddsbox"><ShelfOdds box={sel} />
              <p class="shelf-small">{sel === 'soggy' && scripted(s) ? 'Your first two boxes are fixed, to show you around. After that, these odds.' : 'What’s inside is decided the moment you take it.'}</p></div>
          </> : sel === 'gamer' && updatesLeft(s) && !short ? <>
            <div class="shelf-name"><h2>Installing updates</h2><p>You have the lint. He has {updatesLeft(s)} updates to go, at one for every box you open.</p></div>
            <div class="shelf-oddsbox"><p class="shelf-saving"><b>Update {GAMER_UPDATES - updatesLeft(s)} of {GAMER_UPDATES}</b></p><Meter value={GAMER_UPDATES - updatesLeft(s)} max={GAMER_UPDATES} label="Updates installed" colour="var(--lime)" /></div>
          </> : <>
            <div class="shelf-name"><h2>Still wrapped</h2><p>Dennis brings this one out when you have {fmt(price)} lint{sel === 'gamer' && updatesLeft(s) ? ` and he has installed ${GAMER_UPDATES} updates, one for every box you open` : ''}.</p></div>
            <div class="shelf-oddsbox"><p class="shelf-saving"><b>{fmt(r.lint)} of {fmt(price)} lint</b></p><Meter value={r.lint} max={price} label="Lint saved" colour="var(--lime)" /></div>
          </>}
        </div>
        {no === 'shelf-full' && <p class="shelf-full" role="status"><b>No room.</b> {shelfUsed(s)} of {shelfCap(s)} spaces used. Sort your loot, or have a free one.</p>}
        <div class="shelf-actions">
          <span class="shelf-take" onClick={() => { if (no === 'lint' && !busy) line('cant-afford'); }}>
            {no === 'shelf-full' ? <Button tone="lime" big onClick={() => go('album')}>Sort your loot</Button>
              : <Button tone="lime" big sound={null} onClick={() => take(sel)} why={busy ? 'Hang on, he’s shuffling back' : no === 'lint' ? `${fmt(short)} lint short` : no === 'locked' ? (short ? `${fmt(short)} lint short` : `${updatesLeft(s)} updates to go`) : undefined}>Take it, {price ? `${fmt(price)} lint` : 'free'}</Button>}
          </span>
        </div>
      </div>
    </div>
  );
}
