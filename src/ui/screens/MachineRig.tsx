/** The machine itself and its lever. The lever can be dragged, clicked, or pulled for you by the big button. */
import type { ComponentChildren, Ref } from 'preact';
import { useEffect, useImperativeHandle, useRef, useState } from 'preact/hooks';
import { RegretMachine } from '../../art';
import { audio } from '../../audio';

export interface Rig { pull: () => void; mouth: () => DOMRect; chute: () => DOMRect; swallow: () => void }
export interface RigProps {
  /** The last thing fed, still poking out. */ peek?: ComponentChildren; rig: Ref<Rig>; ready: boolean; busy: boolean; done: boolean; label: string; big: boolean; still: boolean;
  /** The lever reached the bottom with ten things in the funnel. False if it was refused, and the lever comes back up. */ onPull: () => boolean;
  /** Somebody tried it too early. */ onStuck: () => void;
}
/** How far down the lever has to be hauled before it gives, as a part of the machine's height. */
const TRAVEL = 0.34;

export function MachineRig({ peek, rig, ready, busy, done, label, big, still, onPull, onStuck }: RigProps) {
  const [pull, setPull] = useState(0); const el = useRef<HTMLDivElement>(null); const mouth = useRef<HTMLDivElement>(null); const chute = useRef<HTMLDivElement>(null);
  const grab = useRef<{ y: number; raw: number; tick: number; given: boolean } | null>(null); const waits = useRef<number[]>([]); const working = useRef(false);
  const later = (f: () => void, ms: number) => waits.current.push(window.setTimeout(f, ms));
  useEffect(() => () => waits.current.forEach(clearTimeout), []);
  // It climbs back up by itself once the machine has had its say.
  useEffect(() => { if (!busy) { working.current = false; setPull(0); } }, [busy]);

  const give = () => { working.current = true; setPull(1); if (!onPull()) { working.current = false; later(() => setPull(0), 130); } };
  const stuck = () => {
    setPull(0.14); later(() => setPull(0), 130); onStuck();
    if (!still) el.current?.animate([{ transform: 'none' }, { transform: 'rotate(1.2deg)' }, { transform: 'rotate(-.8deg)' }, { transform: 'none' }], { duration: 240 });
  };
  /** Down, down, a bit stuck, and then all at once. */
  const auto = () => {
    if (working.current || busy) return;
    if (!ready) { stuck(); return; }
    working.current = true; audio.sfx('lever');
    if (still) { give(); return; }
    ([[0.3, 0], [0.26, 90], [0.46, 140], [0.42, 210]] as const).forEach(([v, ms]) => later(() => setPull(v), ms)); later(give, 270);
  };
  useImperativeHandle(rig, () => ({
    pull: auto, mouth: () => mouth.current!.getBoundingClientRect(), chute: () => chute.current!.getBoundingClientRect(),
    swallow: () => { if (!still) el.current?.animate([{ transform: 'none' }, { transform: 'scale(1.025,.965)' }, { transform: 'scale(.99,1.015)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); },
  }));

  const down = (e: PointerEvent) => {
    if (busy || working.current || e.button) return;
    (e.currentTarget as Element).setPointerCapture(e.pointerId); grab.current = { y: e.clientY, raw: 0, tick: 0, given: false };
  };
  const move = (e: PointerEvent) => {
    const g = grab.current; if (!g || g.given) return;
    g.raw = Math.max(0, (e.clientY - g.y) / (el.current!.clientHeight * TRAVEL));
    if (!ready) { setPull(Math.min(0.15, g.raw * 0.25)); return; }
    if (g.raw >= 1) { g.given = true; audio.sfx('lever'); give(); return; }
    // It lags behind the hand, more the further it goes, and creaks at every notch.
    const notch = Math.floor(g.raw * 7); if (notch > g.tick) audio.sfx('reelCreep', { pitch: 0.7 + g.raw * 0.5 }); g.tick = notch;
    setPull(0.66 * g.raw ** 1.15 + (notch % 2 ? 0.012 : 0));
  };
  const up = () => {
    const g = grab.current; grab.current = null; if (!g || g.given) return;
    if (g.raw < 0.06) { auto(); return; }
    if (!ready) stuck(); else { setPull(0); audio.sfx('back'); }
  };
  return (
    <div class={`mc-rig${busy ? ' mc-busy' : ''}`} ref={el}>
      <RegretMachine lever={pull} lamp={busy ? 'busy' : done ? 'done' : 'idle'} label={label} bigFunnel={big} />
      <div class="mc-mouth" ref={mouth} aria-hidden="true">{peek}</div><div class="mc-chute" ref={chute} aria-hidden="true" />
      {/* The same as the button below, for hands. Keys and screen readers get the button. */}
      <div class="mc-lever" aria-hidden="true" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { grab.current = null; setPull(0); }} />
    </div>
  );
}
