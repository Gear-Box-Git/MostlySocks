/** The two interruptions. "Oh no" sets off an alarm. "Call your mum" stops everything. */
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { rarityOf, type BoxId, type LootItem } from '../../core';
import { CERTIFICATES } from '../../content';
import { ItemArt, Rays } from '../../art';
import { audio } from '../../audio';
import { game } from '../../app/store';
import { Button, announce, cx, useReducedMotion } from '../kit';
import { SHARE_SAID, shareImage } from '../share';
import { skipping, Clock, Confetti, nameOf, printed, speed, throwConfetti, useArrival, useHurry } from './RevealKit';
import { crowd, mumSays, notice } from './RevealWords';

/** `count` is how many of them came at once. */
interface Props { loot: LootItem; from: BoxId; count?: number; onDone: () => void }
export const Big = (p: Props) => (rarityOf(p.loot.item) === 'mum' ? <Mum {...p} /> : <OhNo {...p} />);

function OhNo({ loot, count = 1, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null); const clock = useRef<Clock>(undefined); const over = useRef(false);
  const reduced = useReducedMotion();
  const [words] = useState(() => (count > 2 ? crowd(count) : notice()));
  const finish = () => { if (over.current) return; over.current = true; onDone(); };
  useLayoutEffect(() => {
    const c = (clock.current = new Clock(speed())); const el = root.current!; const q = (s: string) => el.querySelector(s);
    audio.fanfare('ohno'); announce(`Oh no. ${nameOf(loot.item)}. ${words}`);
    if (skipping.on) { c.after(500 * speed(), finish); return () => c.stop(); }
    if (reduced) { c.play(el, { opacity: [0, 1] }, { duration: 300 }); c.after(1900, finish); return () => c.stop(); }
    c.play(q('.rv-alarm-bg'), { transform: ['translateY(-101%)', 'translateY(0)'] }, { duration: 240, easing: 'cubic-bezier(.3,0,.2,1)' });
    el.querySelectorAll('.rv-hazard').forEach((h, i) => c.play(h, { transform: [`translateX(${i ? 100 : -100}%)`, 'translateX(0)'] }, { duration: 380, delay: 160, easing: 'cubic-bezier(.2,1.2,.4,1)' }));
    c.play(q('.rv-alarm-art'), [{ transform: 'scale(0) rotate(-40deg)' }, { transform: 'scale(1.18) rotate(6deg)', offset: 0.7 }, { transform: 'none' }], { duration: 460, delay: 330, easing: 'ease-out' });
    c.play(q('.rv-alarm-name'), [{ transform: 'scale(1.8) rotate(8deg)', opacity: 0 }, { transform: 'scale(.95)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: 900, easing: 'ease-in' });
    c.play(q('.rv-alarm-word'), [{ transform: 'scale(3)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: 620, easing: 'ease-in' });
    c.play(q('.rv-alarm-in'), [0, -7, 6, -5, 4, -2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 420, delay: 850 });
    el.querySelectorAll('.rv-bell').forEach((b, i) => c.play(b, [{ transform: 'rotate(-16deg)' }, { transform: 'rotate(16deg)' }], { duration: 130, iterations: 16, direction: 'alternate', delay: 420 + i * 60, easing: 'ease-in-out' }));
    c.play(q('.rv-alarm-small'), [{ transform: 'translateY(20px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: 1050 });
    c.after(2900, finish);
    return () => c.stop();
  }, []);
  useHurry(root, true, () => clock.current?.hurry(speed() * 3), finish);
  return (
    <div class="rv-big rv-alarm" ref={root}>
      <div class="rv-alarm-bg" />
      <div class="rv-hazard rv-hazard-t"><i /></div><div class="rv-hazard rv-hazard-b"><i /></div>
      <div class="rv-alarm-in">
        <div class="rv-alarm-word"><Bell /><h2>OH NO</h2><Bell /></div>
        <div class="rv-alarm-art"><ItemArt id={loot.item} laminated={loot.laminated} /></div>
        <p class="rv-plate rv-alarm-name">{nameOf(loot.item)}</p>
        <p class="rv-alarm-small">{words}</p>
      </div>
      <SkipButton onSkip={finish} />
    </div>
  );
}
const Bell = () => (
  <svg class="rv-bell" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 4a5 5 0 0 1 5 6C46 13 49 23 49 35L55 45H5L11 35C11 23 14 13 25 10A5 5 0 0 1 30 4Z" fill="#ffdd1f" /><path d="M35 10C46 13 49 23 49 35L55 45H38C42 32 41 20 35 10Z" fill="#ffc400" /><path d="M21 48H39A9 9 0 0 1 21 48Z" fill="#fff3dc" /></svg>
);

function Mum({ loot, from, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null); const paper = useRef<HTMLDivElement>(null); const clock = useRef<Clock>(undefined);
  const reduced = useReducedMotion();
  const [still, setStill] = useState(false); const [said, setSaid] = useState('');
  const share = async () => { setSaid('Drawing it…'); setSaid(SHARE_SAID[await shareImage({ kind: 'item', item: loot.item, note: `${printed(from, 'mum')} chance. ${says}`, laminated: loot.laminated })]); };
  const still_ = useRef(false);
  const settle = () => { if (!still_.current) { still_.current = true; setStill(true); } };
  const skip = () => { clock.current?.stop(); settle(); };
  const safe = useArrival(root, still);
  const name = nameOf(loot.item); const [says] = useState(() => mumSays(game.value.stats.found.mum));
  useLayoutEffect(() => {
    // Everything stops first. Then it does not.
    const c = (clock.current = new Clock(1)); const el = root.current!; const q = (s: string) => el.querySelector(s);
    audio.cutMusic(5200);
    announce(`Call your mum. ${name}. ${printed(from, 'mum')} chance. ${says}`);
    if (reduced) { audio.fanfare('mum'); c.play(el, { opacity: [0, 1] }, { duration: 500 }); c.after(900, settle); return () => c.stop(); }
    c.play(el, { opacity: [0, 1] }, { duration: 160 });
    c.play(q('.rv-mum-rays'), { opacity: [0, 0, 1] }, { duration: 700, easing: 'ease-out' });
    c.play(q('.rv-mum-disc'), [{ transform: 'scale(0)' }, { transform: 'scale(.06)', offset: 0.45 }, { transform: 'scale(1.08)', offset: 0.85, easing: 'ease-out' }, { transform: 'none' }], { duration: 900, delay: 120, easing: 'cubic-bezier(.5,0,.2,1)' });
    c.play(q('.rv-mum-art'), [{ transform: 'translateY(55%) scale(.1)', opacity: 0 }, { transform: 'translateY(-6%) scale(1.12)', opacity: 1, offset: 0.65 }, { transform: 'scale(.97)', opacity: 1, offset: 0.85 }, { transform: 'none', opacity: 1 }], { duration: 760, delay: 860, easing: 'cubic-bezier(.2,.8,.3,1)' });
    el.querySelectorAll('.rv-mum h2 i').forEach((l, i) => c.play(l, [{ transform: 'translateY(-160%) rotate(-24deg)', opacity: 0 }, { transform: 'translateY(12%) rotate(5deg)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 360, delay: 1250 + i * 55, easing: 'ease-out' }));
    c.play(q('.rv-mum .rv-plate'), [{ transform: 'scale(1.9) rotate(9deg)', opacity: 0 }, { transform: 'scale(.95) rotate(-1deg)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: 2050, easing: 'ease-in' });
    c.play(q('.rv-mum-odds'), { opacity: [0, 1], transform: ['translateY(14px)', 'none'] }, { duration: 260, delay: 2380 });
    c.play(q('.rv-cert'), [{ transform: 'translateY(130%) rotate(9deg)', opacity: 0 }, { transform: 'translateY(-3%) rotate(-3deg)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }], { duration: 560, delay: 3300, easing: 'cubic-bezier(.2,.8,.3,1)' });
    c.play(q('.rv-seal'), [{ transform: 'scale(2.6) rotate(40deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, delay: 4150, easing: 'ease-in' });
    c.after(420, () => audio.fanfare('mum'));
    c.after(1500, () => throwConfetti(c, paper.current, 3300));
    c.after(2250, () => audio.sfx('slam', { pitch: 1.3 }));
    c.after(4240, () => audio.sfx('stamp'));
    c.after(4900, settle);
    return () => c.stop();
  }, []);
  useHurry(root, !still, () => clock.current?.hurry(2.5), skip);
  return (
    <div class="rv-big rv-mum" ref={root} tabIndex={-1}>
      <div class="rv-mum-rays"><Rays colour="#7a4be0" colour2="#9468f5" cy={46} spin={!reduced} /></div>
      <h2 aria-label="Call your mum">{['CALL', 'YOUR', 'MUM'].map((w) => <span key={w} aria-hidden="true">{[...w].map((c, i) => <i key={i}>{c}</i>)}</span>)}</h2>
      <div class="rv-mum-stage"><div class="rv-mum-disc" /><div class="rv-mum-art"><ItemArt id={loot.item} laminated={loot.laminated} /></div></div>
      <div class="rv-mum-say">
        <p class="rv-plate">{name}</p>
        <p class="rv-mum-odds">{printed(from, 'mum')} chance. {says}</p>
      </div>
      <Confetti n={reduced ? 0 : 30} el={paper} />
      <div class="rv-cert">
        <b>Certificate</b>
        <p>{CERTIFICATES[loot.item] ?? 'This is to certify that it happened, and that you were there.'}</p>
        <small>Signed, D. Box</small><span class="rv-seal" aria-hidden="true">Real<br />thing</span>
      </div>
      <div class={cx('rv-mum-go', !still && 'is-wait')}><p class="rv-said" role="status">{said}</p><Button onClick={safe(share)}>Share the picture</Button><Button tone="lime" data-main onClick={safe(onDone)}>I’ll ring her now</Button></div>
      {!still && <SkipButton onSkip={skip} />}
    </div>
  );
}
export const SkipButton = ({ onSkip, text = 'Skip' }: { onSkip: () => void; text?: string }) => (
  <button type="button" class="rv-skip" data-own-press onClick={() => { audio.sfx('tap'); skipping.on = true; onSkip(); }}><span>{text}</span></button>
);
