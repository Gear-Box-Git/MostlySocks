/** Forty items: a meeting nobody asked for, then the figures. */
import { useEffect, useRef, useState } from 'preact/hooks';
import { RARITIES, RARITY, isRight, rarityOf, type LootItem } from '../../core';
import { MEETINGS } from '../../content';
import { Dennis, Icon } from '../../art';
import { audio } from '../../audio';
import { game } from '../../app/store';
import { Button, announce, cx, useReducedMotion } from '../kit';
import { SkipButton } from './RevealBig';
import { Pic, Clock, RANK, nameOf, rank, speed, useHurry } from './RevealKit';

export function Report({ items, onDone }: { items: LootItem[]; onDone: () => void }) {
  const [met, setMet] = useState(false);
  // The next meeting in the diary, so none repeats until all have been sat through.
  const [meeting] = useState(() => MEETINGS[Math.max(0, game.value.stats.meetings - 1) % MEETINGS.length]!);
  return met ? <Figures items={items} minutes={meeting.minutes} onDone={onDone} /> : <Meeting {...meeting} onEnd={() => setMet(true)} onSkip={onDone} />;
}

function Meeting({ title, beats, minutes, onEnd, onSkip }: { title: string; beats: string[]; minutes: string; onEnd: () => void; onSkip: () => void }) {
  const root = useRef<HTMLDivElement>(null); const clock = useRef<Clock>(undefined); const [step, setStep] = useState(0);
  const reduced = useReducedMotion(); const at = useRef(0); const gen = useRef(0); const over = useRef(false);
  const end = () => { if (!over.current) { over.current = true; onEnd(); } };
  const to = (n: number) => {
    if (over.current) return;
    if (n > beats.length + 1) { end(); return; }
    at.current = n; setStep(n); const mine = ++gen.current; const c = clock.current!;
    const words = n && n <= beats.length ? beats[n - 1]! : '';
    if (words) { audio.mumble(words, 'meh'); announce(words); }
    if (n === beats.length + 1) { c.after(120, () => audio.sfx('stamp')); announce(`Minutes: ${minutes}`); }
    c.after(n === 0 ? 600 : words ? 560 + words.length * 12 : 1100, () => { if (gen.current === mine) to(n + 1); });
  };
  useEffect(() => {
    clock.current = new Clock(speed()); root.current!.focus({ preventScroll: true });
    audio.sfx('meeting'); announce(`Meeting: ${title}`); to(0);
    return () => clock.current?.stop();
  }, []);
  // In a meeting, hurrying means nodding along to the next point.
  useHurry(root, true, () => to(at.current + 1), onSkip);
  const talking = step >= 1 && step <= beats.length;
  return (
    <div class="rv rv-meet" ref={root} tabIndex={-1}>
      <div class="rv-room">
        <div class="rv-chart">
          <h1>{title}</h1>
          <ol>{beats.map((b, i) => <li key={i} class={cx(step > i && 'is-on', step === i + 1 && 'is-now')}>{b}</li>)}</ol>
          <p class={cx('rv-minutes', step > beats.length && 'is-on')}><b>Minutes</b> {minutes}</p>
        </div>
        <div class="rv-boss"><Dennis skin="corporate" mood={step > beats.length ? 'happy' : step === 2 ? 'suspicious' : 'meh'} talking={talking && !reduced} look={step % 2 ? -0.5 : 0.4} shadow={false} /></div>
        <div class="rv-desk"><span class="rv-mug" /><span class="rv-paper" /><span class="rv-paper" /></div>
      </div>
      <div class="rv-bar">
        <Button tone="cream" data-own-press onClick={end}>Leave the meeting</Button>
        <SkipButton onSkip={onSkip} text="Skip it all" />
      </div>
    </div>
  );
}

const BATCH = 6;
function Figures({ items, minutes, onDone }: { items: LootItem[]; minutes: string; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null); const clock = useRef<Clock>(undefined); const over = useRef(false);
  const reduced = useReducedMotion(); const last = items[items.length - 1]!; const right = isRight(last.item);
  const [shown, setShown] = useState(0); const n = items.length; const star = n - 1;
  const counts = RARITIES.map((k) => items.slice(0, shown).filter((l) => !isRight(l.item) && rarityOf(l.item) === k).length);
  const most = Math.max(...RARITIES.map((k) => items.filter((l) => rarityOf(l.item) === k).length));
  const finish = () => { if (over.current) return; over.current = true; clock.current?.stop(); onDone(); };
  useEffect(() => {
    const c = (clock.current = new Clock(speed())); const el = root.current!; const tiles = [...el.querySelectorAll('.rv-tile')];
    el.focus({ preventScroll: true });
    if (reduced) c.play(el.querySelector('.rv-clip'), { opacity: [0, 1] }, { duration: 400 });
    else c.play(el.querySelector('.rv-clip'), [{ transform: 'translateY(105%) rotate(5deg)' }, { transform: 'translateY(-1.5%) rotate(-.6deg)', offset: 0.75 }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.3,1)' });
    audio.sfx('flap');
    let t = 620;
    for (let i = 0; i < star; i += BATCH) {
      const end = Math.min(star, i + BATCH); const k = i / BATCH;
      c.after(t, () => {
        setShown(end); audio.sfx('stamp', { pitch: 0.92 + k * 0.05 });
        tiles.slice(i, end).forEach((tile, j) => (reduced ? c.play(tile, { opacity: [0, 1] }, { duration: 260 })
          : c.play(tile, [{ transform: 'scale(1.9) rotate(-7deg)', opacity: 0 }, { transform: 'scale(.9)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 200, delay: j * 14, easing: 'ease-in' })));
        if (!reduced) c.play(el.querySelector('.rv-page'), [{ transform: 'none' }, { transform: 'translateY(4px) rotate(.25deg)' }, { transform: 'none' }], { duration: 130, delay: 100, fill: 'none' });
      });
      // Better items get a slower stamp.
      t += rank(items[Math.max(0, end - 1)]!) >= 2 ? 620 : 470;
    }
    t += 260;
    if (right) { c.after(t + 700, finish); return () => c.stop(); }
    const rarity = rarityOf(last.item);
    c.after(t, () => {
      audio.sfx('flipGlow');
      c.play(el.querySelector('.rv-star'), reduced ? { opacity: [0, 1] } : [{ transform: 'translateY(60%) scale(.2) rotate(-14deg)', opacity: 0 }, { transform: 'translateY(-4%) scale(1.1) rotate(3deg)', opacity: 1, offset: 0.65 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'ease-out' });
      announce(`Item of the quarter: ${nameOf(last.item)}`);
    });
    c.after(t + 480, () => { setShown(n); if (!reduced) c.play(tiles[star], [{ transform: 'scale(2)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200 }); if (RANK[rarity] < 3) audio.fanfare(rarity); });
    c.after(t + (RANK[rarity] >= 3 ? 900 : 2100), finish);
    return () => c.stop();
  }, []);
  useHurry(root, true, () => clock.current?.hurry(speed() * 3), finish);
  return (
    <div class="rv rv-report" ref={root} tabIndex={-1}>
      <div class="rv-clip">
        <span class="rv-jaw" aria-hidden="true" />
        <div class="rv-page">
          <header><h1>Quarterly Sock Report</h1><p>{minutes}</p></header>
          <div class="rv-bars" aria-hidden="true">
            {RARITIES.map((k, i) => (
              <div key={k} class={cx('rv-row', `r-${k}`)}>
                <span class="rv-row-name"><i>{RARITY[k].symbol}</i>{game.value.run === 'gloves' ? RARITY[k].name.replace('sock', 'glove') : RARITY[k].name}</span>
                <span class="rv-rail"><span style={{ transform: `scaleX(${counts[i]! / most})` }} /></span>
                <b>{counts[i]}</b>
              </div>
            ))}
          </div>
          <div class="rv-tiles" aria-hidden="true" style={{ '--n': n }}>
            {items.map((l) => <span key={l.uid} class={cx('rv-tile', `r-${rarityOf(l.item)}`)} style={{ opacity: 0 }}>{!isRight(l.item) && <><Pic id={l.item} laminated={l.laminated} /><i>{RARITY[rarityOf(l.item)].symbol}</i></>}</span>)}
          </div>
        </div>
        {!right && (
          <div class={cx('rv-star', `r-${rarityOf(last.item)}`)} style={{ opacity: 0 }}>
            <b>Item of the quarter</b><Pic id={last.item} laminated={last.laminated} /><span>{nameOf(last.item)}</span>
          </div>
        )}
      </div>
      <div class="rv-bar">
        <span class="rv-count">{right && shown >= star ? 'One more…' : <><Icon name="stats" /> {shown} of {n} counted</>}</span>
        <SkipButton onSkip={finish} />
      </div>
    </div>
  );
}
