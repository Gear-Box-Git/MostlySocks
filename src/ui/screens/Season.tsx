import { useEffect, useMemo, useState } from 'preact/hooks';
import { FANCY_PRICE, run, SEASON_LEVELS, seasonProgress, type SeasonReward } from '../../core';
import { ITEM, SEASON, STICKERS } from '../../content';
import { Icon, ItemArt, LintIcon, Sticker } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, refused } from '../../app/store';
import { Button, Meter, Modal, announce, cx, fmt, useLayout, useReducedMotion } from '../kit';
import { useCells } from './AlbumParts';
import './Season.css';

/** Past 50 there is nothing, and it says so. */
const JOKES: { level: number; free: string; fancy: string; note: string }[] = [
  { level: 51, free: 'A drawing of level 52', fancy: 'The same, framed', note: 'Not a real level. Nothing past 50 is.' },
  { level: 52, free: 'See level 51', fancy: 'See level 51, slowly', note: 'Also not real. It was honest about it.' },
  { level: 137, free: 'Some of a door', fancy: 'The rest of the door', note: 'Not real. The door is, but it isn’t ours.' },
  { level: 404, free: 'Level not found', fancy: 'Level found, not sorry', note: 'Not real. We did look.' },
  { level: 899, free: 'So close', fancy: 'So close, laminated', note: 'Not real. Nobody has ever been this close to nothing.' },
  { level: 900, free: 'A small bow', fancy: 'A second small bow', note: 'Not real. If you scrolled here for the bow, that was it.' },
];
const kinds = SEASON.reduce((n, l) => { n[l.fancy.kind]++; if (l.fancy.kind === 'lint') n.sum += l.fancy.amount; return n; }, { lint: 0, sock: 0, sticker: 0, sum: 0 });

function says(r: SeasonReward, known: boolean): string {
  if (r.kind === 'lint') return `${fmt(r.amount)} lint`;
  if (r.kind === 'sticker') return `Sticker for Dennis: “${STICKERS.find((x) => x.id === r.id)?.name ?? 'a sticker'}”`;
  return `${r.laminated ? 'Laminated: ' : ''}${known ? ITEM[r.item]?.name ?? 'A left sock' : 'A left sock you have not met'}`;
}
function Prize({ r, row, got, known }: { r: SeasonReward; row: 'free' | 'fancy'; got: boolean; known: boolean }) {
  return (
    <span class="se-cell"><span class={cx('se-card', `se-${row}`, got && 'se-got')}>
      <span class="se-art">{r.kind === 'sock' ? (known || got ? <ItemArt id={r.item} laminated={r.laminated} /> : <i class="se-q">?</i>) : r.kind === 'sticker' ? <Sticker id={r.id} /> : <><LintIcon size="58%" /><b>{fmt(r.amount)}</b></>}</span>
      {row === 'fancy' && <span class="se-sheen" />}
      <span class="se-foot">{got ? <Icon name="tick" size={14} /> : null}</span>
    </span></span>
  );
}

export function SeasonScreen() {
  const s = game.value; const { level, damp, need } = seasonProgress(s); const { fancy } = s.season; const lint = run(s).lint;
  const [at, setAt] = useState(Math.min(SEASON_LEVELS, level + 1)); const [asking, setAsking] = useState(false);
  const cells = useCells(); const still = useReducedMotion(); const desktop = useLayout() === 'desktop';
  const known = (r: SeasonReward) => r.kind !== 'sock' || !!s.album[r.item];
  // Arrive at the level you are up to, with a couple of finished ones in view.
  useEffect(() => {
    const el = cells.current, c = el?.querySelector<HTMLElement>(`[data-level="${Math.max(1, desktop ? level - 1 : level)}"]`);
    if (el && c) el.scrollLeft = c.offsetLeft - (el.querySelector<HTMLElement>('.se-labels')?.offsetWidth ?? 0);
  }, []);
  const page = (by: number) => { const el = cells.current!; audio.sfx('tap'); el.scrollBy({ left: by * el.clientWidth * 0.7, behavior: still ? 'auto' : 'smooth' }); };
  const row = useMemo(() => [
    ...SEASON.map((l) => (
      <button type="button" key={l.level} data-cell={l.level === at ? 'here' : ''} data-level={l.level} aria-pressed={l.level === at} class={cx('se-col', l.level <= level && 'se-past', l.level === level + 1 && 'se-next')}
        onClick={() => { audio.sfx('tap'); setAt(l.level); }}
        aria-label={`Level ${l.level}${l.level <= level ? ', reached' : ''}. Free: ${says(l.free, known(l.free))}. Fancy: ${says(l.fancy, known(l.fancy))}.`}>
        <Prize r={l.free} row="free" got={l.level <= level} known={known(l.free)} /><b class="se-num">{l.level}</b><Prize r={l.fancy} row="fancy" got={fancy && l.level <= level} known={known(l.fancy)} />
      </button>
    )),
    ...JOKES.map((j) => (
      <button type="button" key={j.level} data-cell={j.level === at ? 'here' : ''} aria-pressed={j.level === at} class={cx('se-col', 'se-joke', j.level > 52 && 'se-gap')} onClick={() => { audio.sfx('tap'); setAt(j.level); }} aria-label={`Level ${j.level}, not real`}>
        <span class="se-cell"><span class="se-card"><span class="se-art"><i class="se-q">?</i></span><span class="se-foot" /></span></span><b class="se-num">{j.level}</b><span class="se-cell"><span class="se-card"><span class="se-art"><i class="se-q">?</i></span><span class="se-foot" /></span></span>
      </button>
    )),
  ], [at, level, fancy, s.album]);

  const now = SEASON[at - 1], joke = JOKES.find((j) => j.level === at);
  const buy = () => {
    setAsking(false);
    if (refused(dispatch({ type: 'buyFancy' }))) { audio.sfx('refuse'); return; }
    audio.sfx('stamp'); audio.sfx('level', { delay: 0.35 }); announce(`The fancy row is yours. ${level ? `The fancy things for levels 1 to ${level} have arrived.` : 'The first fancy thing comes at level 1.'}`);
    requestAnimationFrame(() => document.getElementById('se-fancy')?.focus());
  };
  return (
    <div class="se">
      <header class="se-top">
        <h1>Season of Damp</h1><p class="se-level">Level {level} of 900</p>
        <div class="se-meter"><Meter value={need ? damp : 1} max={need || 1} label="Damp to the next level" colour="var(--blue)" />
          <p>{need ? <><b>{fmt(damp)} of {fmt(need)}</b> damp to level {level + 1}. Every item you open is one damp.</> : <><b>That’s all fifty.</b> There is no more damp to give.</>}</p></div>
      </header>
      <div class="se-rows">
        <div class="se-scroll" ref={cells} role="group" aria-label="Season levels. Arrow keys browse.">
          <div class="se-labels" aria-hidden="true"><span class="se-lfree">Free</span><span class="se-lfancy">Fancy{!fancy && <Icon name="lock" size={18} />}</span></div>
          {row}
        </div>
        {desktop && <div class="se-arrows"><Button aria-label="Earlier levels" sound={null} onClick={() => page(-1)}><Icon name="back" /></Button><Button aria-label="Later levels" sound={null} onClick={() => page(1)}><Icon name="arrow" /></Button></div>}
      </div>
      <section class="se-info" aria-live="polite">
        {now ? <><h2>Level {at}{at <= level ? ': reached' : at === level + 1 ? ': next' : ''}</h2><p><b class="se-t1">Free</b> {says(now.free, known(now.free))}</p><p><b class="se-t2">Fancy</b> {says(now.fancy, known(now.fancy))}{!fancy && ' (fancy row only)'}</p>{now.note && <p class="se-quip">{now.note}</p>}</>
          : joke && <><h2>Level {at}</h2><p><b class="se-t1">Free</b> {joke.free}</p><p><b class="se-t2">Fancy</b> {joke.fancy}</p><p class="se-quip">{joke.note}</p></>}
      </section>
      <div class="se-buy">
        {fancy ? <p class="se-have" id="se-fancy" tabIndex={-1}><Icon name="tick" size={22} /> The fancy row is yours.</p>
          : <Button tone="lime" big why={lint < FANCY_PRICE ? `${fmt(FANCY_PRICE - lint)} lint short` : undefined} onClick={() => setAsking(true)}>Fancy row: {fmt(FANCY_PRICE)} lint</Button>}
        <p>Rewards arrive by themselves.</p>
      </div>
      <footer class="se-end"><p class="se-ends">Ends in 4 minutes, or never*</p><p>*It’s never. Nothing here runs out, nothing is timed, and only levels 1 to 50 are real. The other 850 are for morale.</p></footer>
      {asking && (
        <Modal title="Buy the fancy row?" onClose={() => setAsking(false)}>
          <p>It costs <b>{fmt(FANCY_PRICE)} lint</b> and it’s yours for good. Over fifty levels it holds {kinds.sock} laminated left socks, {kinds.sticker} stickers and {fmt(kinds.sum)} lint.</p>
          <p class="se-warn">That is less than it costs. It is the shiny row, not the clever one.</p>
          <div class="se-acts"><Button tone="lime" sound={null} onClick={buy}>Pay {fmt(FANCY_PRICE)} lint</Button><Button data-autofocus onClick={() => setAsking(false)}>Not today</Button></div>
        </Modal>
      )}
    </div>
  );
}
