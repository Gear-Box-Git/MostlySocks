import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { BOXES, RARITIES, RARITY, boxesOpened, cluesAllowed, run, type ClueKind, type DennisMood, type HeldBox } from '../../core';
import { Dennis, Hand, Raccoon, SpeechTail, type DennisSkin } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, line, raccoonLine } from '../../app/store';
import { Button, RarityMark, announce, cx, fmt, rarityName, thing as thingNow, useArrival, useKeys, useReducedMotion } from '../kit';
import { SQUASH, Says, move, oncePerPress, poke, useTalk, useTimers } from './ShelfTalk';
import { FLOOR, truth, worth } from './TableClues';
import { BigTongue, Light, Nose, Whiffs } from './TableParts';
import './Table.css';

const CLUES: { kind: ClueKind; name: string; ms: number }[] = [
  { kind: 'shake', name: 'Shake', ms: 760 }, { kind: 'sniff', name: 'Sniff', ms: 1000 }, { kind: 'lick', name: 'Lick', ms: 950 },
];
const asks = (box: HeldBox, kind: ClueKind) => (kind === 'lick' ? 'What kind is one item?' : `Worth ${fmt(worth(box, kind))} or more?`);
/** The rarities a clue looks for, as the shapes used everywhere else. */
const Signs = ({ kind }: { kind: 'shake' | 'sniff' }) => (
  <span class="table-signs" aria-hidden="true">{RARITIES.slice(RARITIES.indexOf(FLOOR[kind])).map((r) => <i key={r} class={`r-${r}`}>{RARITY[r].symbol}</i>)}</span>
);
/** Only said when a clue has proved it. */
function notASock(box: HeldBox, thing: string): string | null {
  const proved = box.clues.some((c) => (c.kind === 'lick' ? c.rarity !== 'sock' : c.yes));
  return !proved ? null : box.items.length === 1 ? `Not a ${thing}?!` : `Not all ${thing}s?!`;
}
const Slap = ({ class: cl, good, tilt, children }: { class: string; good?: boolean; tilt: number; children: ComponentChildren }) => (
  <div class={cx('table-slap', cl, good && 'is-good')} style={{ '--tilt': `${tilt}deg` }}><div>{children}</div></div>
);

export function TableScreen() {
  const s = game.value; const r = run(s);
  // The box leaves the state a moment before this screen does.
  const held = useRef(r.box); if (r.box) held.current = r.box;
  const box = held.current!;
  const reduced = useReducedMotion(); const { speech, talking } = useTalk(); const later = useTimers();
  const [fx, setFx] = useState<ClueKind | null>(null);
  const [coon, setCoon] = useState<'away' | 'here' | 'leaving'>(box.clues.length && box.paid ? 'here' : 'away');
  const [mood, setMood] = useState<DennisMood | null>(null);
  const [busyOut, setBusyOut] = useState(false);
  const leaving = useRef(false); const clueing = useRef(false);
  const body = useRef<HTMLSpanElement>(null); const flaps = useRef<HTMLSpanElement>(null); const root = useRef<HTMLDivElement>(null);
  const [offerSaid, setOfferSaid] = useState(''); const [asked, setAsked] = useState(false);
  const teach = useRef(boxesOpened(s) < 3 ? boxesOpened(s) : 3).current;

  const def = BOXES[box.type]; const thing = thingNow(); const read = (c: HeldBox['clues'][number]) => truth(box, c, rarityName);
  // The pity box has no sock in it, so there is nothing a clue could tell anyone.
  const kinds = teach === 0 || box.type === 'pity' ? [] : teach === 1 ? CLUES.slice(0, 1) : CLUES;
  const allowed = Math.min(cluesAllowed(s), kinds.length); const left = Math.max(0, allowed - box.clues.length);
  const shownClues = box.clues.filter((c) => c.kind !== fx);
  const firstClue = kinds.length > 0 && !s.seen.includes('clue');

  // He turns up right where a thumb may be, so what he brings ignores the first moment. Open it never moves, but a second press of the key that asked him mustn't open anything.
  const sellOnce = useArrival(600, coon); const openOnce = useArrival(asked ? 600 : 0, asked);
  const focusOpen = () => root.current?.querySelector<HTMLElement>('.table-open button')?.focus({ preventScroll: true });
  useEffect(() => {
    focusOpen(); move(body.current, [
      { transform: 'translateY(-160%) scale(.9,1.15)' }, { transform: 'translateY(0) scale(1.18,.78)', offset: 0.5 },
      { transform: 'translateY(-5%) scale(.95,1.08)', offset: 0.74 }, { transform: 'none' }], 520, reduced, 'ease-in');
  }, []);

  const raccoonIn = () => {
    if (leaving.current || !box.paid) return;
    setCoon((c) => {
      if (c === 'away') later(() => {
        const met = game.value.seen.includes('raccoon'); if (!met) dispatch({ type: 'seen', key: 'raccoon' });
        audio.sfx('raccoon');
        if (box.offer === null) { raccoonLine('no-right'); setOfferSaid('The raccoon makes no offer for this box.'); return; }
        const f = box.offer / box.paid;
        raccoonLine(!met ? 'greet' : f > 1 ? 'offer-high' : f < 0.75 ? 'offer-low' : 'offer');
        setOfferSaid(`The raccoon offers ${fmt(box.offer)} lint. That is ${Math.round(f * 100)}% of what you paid. He has not looked inside.`);
      }, 0);
      return 'here';
    });
  };

  // The spent clue buttons leave on phones: never strand the keyboard on one.
  useEffect(() => { if (coon === 'here' && !left && document.activeElement?.closest('.table-clues')) focusOpen(); }, [coon, left]);

  const clue = (kind: ClueKind) => {
    if (leaving.current || clueing.current) return;
    if (!kinds.some((c) => c.kind === kind)) return;
    const first = !box.clues.length;
    const got = dispatch({ type: 'clue', clue: kind }).find((e) => e.type === 'clued');
    if (got?.type !== 'clued') { audio.sfx('refuse'); announce('No clues left for this box.'); return; }
    if (firstClue) dispatch({ type: 'seen', key: 'clue' });
    clueing.current = true; setFx(kind); audio.sfx(kind);
    const ms = reduced ? 150 : CLUES.find((c) => c.kind === kind)!.ms;
    if (kind === 'shake') move(body.current, [0, -9, 9, -10, 10, -9, 8, -6, 4, 0].map((x, i) => ({ transform: `translate(${x}%,${i % 2 ? -6 : 0}%) rotate(${x * 0.8}deg)` })), 640, reduced, 'linear');
    if (kind === 'sniff') move(body.current, [{ transform: 'none' }, { transform: 'scale(1.03,.98) translateX(-3%)', offset: 0.35 }, { transform: 'none', offset: 0.5 }, { transform: 'scale(1.05,.97) translateX(-4%)', offset: 0.75 }, { transform: 'none' }], 900, reduced);
    if (kind === 'lick') later(() => move(body.current, [{ transform: 'none' }, { transform: 'translateY(-7%) scale(.95,1.08)', offset: 0.5 }, { transform: 'none' }], 460, reduced), 220);
    later(() => {
      const res = got.result; const t = read(res);
      clueing.current = false; setFx(null); audio.sfx('stamp', { pitch: t.good ? 1.2 : 0.9 });
      move(body.current, SQUASH, 360, reduced);
      setMood(kind === 'lick' ? 'burp' : t.good ? 'wow' : 'meh'); later(() => setMood(null), 2600);
      announce(kind === 'lick' ? `${t.text}.` : `${t.title.replace(/\.$/, '')}. ${t.text}.`);
      line(kind === 'lick' ? 'lick' : `${kind}-${res.yes ? 'yes' : 'no'}`);
      if (first && box.paid) later(raccoonIn, 1700);
    }, ms);
  };

  const open = () => {
    if (leaving.current) return;
    leaving.current = true; setBusyOut(true); audio.sfx('flap');
    move(body.current, [{ transform: 'none' }, { transform: 'scale(1.14,.8)', offset: 0.45 }, { transform: 'scale(1.1,.84)', offset: 0.7 }, { transform: 'scale(.9,1.16)' }], 300, reduced, 'ease-out');
    move(flaps.current, [0, -2.5, 2.5, -2.5, 2.5, 0].map((d) => ({ transform: `rotate(${d}deg)` })), 300, reduced, 'linear');
    // Shut until now, so there is a moment to see them fly up.
    later(() => dispatch({ type: 'open' }), reduced ? 60 : 400);
  };
  const sell = () => {
    if (leaving.current || clueing.current || box.offer === null || coon !== 'here') return;
    leaving.current = true; setBusyOut(true); setCoon('leaving'); audio.sfx('sell');
    later(() => {
      const e = dispatch({ type: 'sellUnopened' }).find((x) => x.type === 'soldUnopened');
      if (e?.type === 'soldUnopened') { announce(`Sold unopened for ${fmt(e.amount)} lint.`); raccoonLine('bought'); }
    }, reduced ? 60 : 620);
  };
  const ask = () => { setAsked(true); raccoonIn(); focusOpen(); };
  useKeys({
    1: () => clue('shake'), 2: () => clue('sniff'), 3: () => clue('lick'),
    Enter: (e) => { if (!e.repeat) open(); },
  });

  const dennisTalks = speech?.who === 'dennis'; const coonTalks = speech?.who === 'raccoon';
  const face: DennisMood = busyOut ? 'wow' : mood ?? (dennisTalks ? speech.mood : box.type === 'pity' ? 'tender' : 'grin');
  const flourish = notASock({ ...box, clues: shownClues }, thing);
  const slots: Record<ClueKind, [string, number]> = { shake: ['table-slap-l', -7], sniff: ['table-slap-r', 6], lick: [shownClues.some((c) => c.kind === 'shake') ? 'table-slap-b' : 'table-slap-l', -5] };
  const pct = box.offer !== null && box.paid ? Math.round((box.offer / box.paid) * 100) : 0;
  const hint = teach === 0 ? 'He is a box. Open him.'
    : firstClue ? (teach === 1 ? 'You can shake him first. It costs nothing.' : 'Pick one clue. They are always true.') : null;

  return (
    <div class={cx('table', `table-${box.type}`, coon !== 'away' && 'has-coon', !left && 'is-spent', box.type === 'soggy' && teach === 3 && 'is-small', !kinds.length && 'no-clues')} ref={root} onKeyDownCapture={oncePerPress}>
      <h1 class="table-title">{def.name}{def.count > 1 && <small>{def.count} items</small>}{box.type === 'nice' && <small class="table-always">The glow? It always does that.</small>}</h1>
      <div class="table-scene" data-clip-ok>
        <div class="table-top" aria-hidden="true" />
        <div class={cx('table-dennis', coon === 'leaving' && 'is-sold')}>
          <span class="table-flaps" ref={flaps}>
            <Light kind={box.type === 'nice' ? 'gold' : 'plain'} ajar={!busyOut} />
            <button type="button" class="table-poke" aria-label="Poke Dennis" onClick={() => { if (!leaving.current) poke(body.current, reduced); }}>
              <span class="table-body" ref={body}>
                <Dennis skin={box.type as DennisSkin} mood={face} open={busyOut} ajar talking={dennisTalks && talking && !busyOut} stickers={box.type === 'soggy' ? s.stickers : undefined} />
              </span>
            </button>
          </span>
          {!box.clues.length && !busyOut && <span class="table-hand" aria-hidden="true"><Hand /></span>}
          {fx === 'sniff' && <><span class="table-nose"><Nose /></span><span class="table-whiff"><Whiffs /></span></>}
        </div>
        {fx === 'lick' && <span class="table-lick"><BigTongue /></span>}
        {shownClues.map((c) => {
          const t = read(c); const [cl, tilt] = slots[c.kind];
          return <Slap key={c.kind} class={cl} good={t.good} tilt={tilt}><b>{t.title}</b>{c.kind === 'lick' ? <span><RarityMark rarity={c.rarity!} /></span> : <span><i aria-hidden="true">{t.good ? '✓' : '✗'}</i> {t.text}</span>}</Slap>;
        })}
        {flourish && !shownClues.some((c) => c.kind === 'sniff') && <Slap key="not" class="table-slap-r table-slap-late" good tilt={6}><b>{flourish}</b></Slap>}
        {dennisTalks && !fx && <div class="table-say"><Says speech={speech!} tail={50} /></div>}
      </div>
      <div class="table-foot">
        {coon !== 'away' && (
          <div class={cx('table-coon', coon === 'leaving' && 'is-leaving', box.offer === null && 'is-backing')}>
            <div class="table-offer">
              <p aria-hidden="true">{coonTalks ? speech!.text : box.offer === null ? 'No offer. Not for that one.' : 'I haven’t looked inside. That’s my best number.'}</p>
              {box.offer !== null && <Button tone="ink" class="table-sell" sound={null} onClick={sellOnce(sell)}>Sell unopened: <span class="table-nowrap">{fmt(box.offer)} lint</span><small>{pct}% of what you paid</small></Button>}
              <span class="table-offertail"><SpeechTail /></span>
            </div>
            <span class="table-raccoon"><Raccoon mood={box.offer === null ? 'shock' : pct > 100 ? 'smug' : 'cool'} talking={coonTalks && talking} /></span>
          </div>
        )}
        {hint && !shownClues.length && <p class="table-hint">{hint}</p>}
        {kinds.length > 0 && (
          <div class="table-clues" role="group" aria-label={`Clues. ${left} left`}>
            <p class="table-left">{left ? <><b>{left}</b> {left === 1 ? 'clue' : 'clues'} left. Always true.</> : 'No clues left for this one.'}</p>
            {kinds.map((c, i) => {
              const got = box.clues.find((x) => x.kind === c.kind); const used = !!got; const out = !used && !left;
              return (
                <button key={c.kind} type="button" class={cx('table-clue', used && 'is-used', out && 'is-out')} aria-disabled={used || out || undefined}
                  aria-keyshortcuts={String(i + 1)} onClick={() => clue(c.kind)}>
                  <span><b>{used && <><span aria-hidden="true">✓ </span><span class="sr">Done: </span></>}{c.name}{!used && c.kind !== 'lick' && <Signs kind={c.kind} />}{!used && <kbd aria-hidden="true">{i + 1}</kbd>}</b>
                    <small>{!used ? asks(box, c.kind) : fx === c.kind ? '…' : c.kind === 'lick' ? <RarityMark rarity={got.rarity!} /> : read(got).short}</small></span>
                </button>
              );
            })}
          </div>
        )}
        <div class="table-actions">
          {box.paid > 0 && coon === 'away' && <Button class="table-ask" onClick={ask}>Ask the raccoon</Button>}
          {box.paid > 0 && coon !== 'away' && <span class="table-asked" aria-hidden="true">{box.offer === null ? 'He won’t.' : 'He’s here.'}</span>}
          <span class="table-open"><Button tone="lime" big sound={null} onClick={openOnce(open)}>Open it</Button></span>
        </div>
      </div>
      <p class="sr" role="status">{offerSaid}</p>
    </div>
  );
}
