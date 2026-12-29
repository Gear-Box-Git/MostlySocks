/**
 * How the tongue moves. Each variant is a list of moves over card positions, sampled into keyframes for the compositor.
 * The variant is picked here without being told what was in the box, so it can never be a hint.
 */
import type { DennisMood } from '../../core';

export const VARIANTS = ['normal', 'creep', 'hop', 'over', 'sneeze', 'hiccup', 'tangle', 'tired', 'wrongway'] as const;
export type Variant = (typeof VARIANTS)[number];
export interface Cue { at: number; do: 'mood' | 'hop' | 'puff' | 'say' | 'knot' | 'unknot' | 'sag' | 'drop' | 'jolt'; mood?: DennisMood; look?: number; text?: string }
export interface Plan {
  variant: Variant;
  /** Where the result sits, and how many cards there are. */
  target: number; cards: number;
  /** Position of the decorative rare card, or -1. */
  near: number;
  start: number;
  /** Card under the arrow at `ms`. */
  at: (ms: number) => number;
  ms: number; cues: Cue[];
}

type Move = { ms: number; to: number; ease: (x: number) => number };
/** Quick push, long friction. Speed is continuous. `a` is the part spent pushing, `p` how suddenly it slows. */
const whip = (a: number, p: number) => {
  const total = a / 2 + (1 - a) / (p + 1);
  return (x: number) => (x < a ? (x * x) / (2 * a) : a / 2 + ((1 - a) / (p + 1)) * (1 - ((1 - x) / (1 - a)) ** (p + 1))) / total;
};
const inOut = (x: number) => x * x * (3 - 2 * x);
const out = (x: number) => 1 - (1 - x) ** 3;
const spring = (x: number) => 1 - Math.cos(x * Math.PI * 2.5) * (1 - x) ** 2.4;
const lean = (x: number) => x * 0.75 + 0.25 * inOut(x);

const recent: Variant[] = [];
export function pickVariant(): Variant {
  const pool = VARIANTS.filter((v) => !recent.includes(v));
  const v = pool[Math.floor(Math.random() * pool.length)]!;
  recent.push(v); if (recent.length > 4) recent.shift();
  return v;
}

/** `half` is how many cards fit on each side of the arrow. */
export function plan(variant: Variant, half: number): Plan {
  const T = variant === 'tired' ? 12 + Math.ceil(half) : 27; const off = half + 1.2;
  const moves: Move[] = []; const cues: Cue[] = [];
  let ms = 0; let near = -1; let start = -off; let cards = T + Math.ceil(half) + 3;
  const move = (t: number, to: number, ease = inOut) => { moves.push({ ms: t, to, ease }); ms += t; };
  const cue = (c: Omit<Cue, 'at'>, shift = 0) => cues.push({ at: ms + shift, ...c });
  const last = () => moves.at(-1)?.to ?? start;
  const wait = (t: number) => move(t, last());
  const jitter = (Math.random() - 0.5) * 0.5;

  switch (variant) {
    case 'normal':
      if (Math.random() < 0.35) near = T - 1;
      move(3700, T + jitter, whip(0.1, 2.3)); cue({ do: 'mood', mood: 'suspicious' }, -1500);
      break;
    case 'creep':
      near = T - 1;
      move(2350, T - 1.75, whip(0.12, 1.5)); cue({ do: 'mood', mood: 'suspicious', look: 0 }, -250);
      move(1450, T - 0.46, lean);
      move(300, T + 0.06, inOut);
      break;
    case 'hop':
      near = T - 1;
      move(2700, T - 1, whip(0.1, 2)); cue({ do: 'jolt' }, -40); cue({ do: 'mood', mood: 'wow' });
      wait(620); cue({ do: 'mood', mood: 'suspicious' }, -260); cue({ do: 'hop' });
      move(230, T, inOut);
      break;
    case 'over':
      near = T + 1;
      move(2900, T + 1.14, whip(0.1, 2)); cue({ do: 'mood', mood: 'wow', look: 0.8 }, -100);
      wait(430); cue({ do: 'mood', mood: 'suspicious', look: -0.7 });
      move(620, T, inOut);
      break;
    case 'sneeze':
      if (Math.random() < 0.35) near = T + 1;
      cue({ do: 'mood', mood: 'sleepy' }); cue({ do: 'say', text: 'Ah…' }, 250);
      move(1050, start + half + 2.4, out);
      cue({ do: 'say', text: 'Ahh…' }); cue({ do: 'mood', mood: 'suspicious' });
      wait(520); cue({ do: 'say', text: 'CHOO' }); cue({ do: 'puff' }); cue({ do: 'mood', mood: 'burp' });
      move(1900, T, whip(0.03, 3.4));
      break;
    case 'hiccup': {
      if (Math.random() < 0.35) near = T - 1;
      const stops = [0.3, 0.52, 0.78, 1].map((f) => Math.round(start + (T - start) * f));
      stops[3] = T;
      stops.forEach((to, i) => {
        cue({ do: 'hop' }); cue({ do: 'mood', mood: i % 2 ? 'burp' : 'wow' }); if (i) cue({ do: 'say', text: 'Hic' });
        move(660, to, whip(0.08, 3)); if (i < 3) wait([330, 190, 420][i]!);
      });
      break;
    }
    case 'tangle': {
      if (Math.random() < 0.35) near = T - 1;
      const knot = Math.round(T * 0.52);
      move(1150, knot, whip(0.14, 1.1)); cue({ do: 'knot' }, -60); cue({ do: 'jolt' }, -40); cue({ do: 'mood', mood: 'wow' });
      for (const d of [0.32, -0.28, 0.36, -0.2]) move(120, knot + d);
      cue({ do: 'mood', mood: 'sulk' });
      move(420, knot - 1.6, inOut); wait(160); cue({ do: 'unknot' }); cue({ do: 'mood', mood: 'suspicious' });
      move(2050, T, whip(0.1, 2.2));
      break;
    }
    case 'tired':
      cue({ do: 'mood', mood: 'sleepy' });
      move(2700, T, whip(0.25, 0.9)); cue({ do: 'sag' }, -300);
      wait(560); cue({ do: 'drop' }); wait(420);
      break;
    case 'wrongway':
      // Out of the wrong side, all the way along backwards.
      near = Math.random() < 0.5 ? half + 5 : -1;
      break;
  }
  if (variant === 'wrongway') {
    const to = Math.ceil(half) + 4; cards = 32; start = cards + half + 0.4;
    if (near > 0) near = to + 1;
    cue({ do: 'mood', mood: 'wow', look: -0.9 });
    move(3600, to - jitter, whip(0.1, 2.2)); cue({ do: 'mood', mood: 'suspicious', look: 0.4 }, -1300);
    return build(variant, to, cards, near, start, moves, cues, move);
  }
  return build(variant, T, cards, near, start, moves, cues, move);
}
function build(variant: Variant, target: number, cards: number, near: number, start: number, moves: Move[], cues: Cue[], move: (t: number, to: number, e?: (x: number) => number) => void): Plan {
  // Every ending settles the card square under the arrow with the same little wobble.
  move(460, target, spring);
  const ms = moves.reduce((n, m) => n + m.ms, 0);
  const at = (t: number) => {
    let from = start;
    for (const m of moves) { if (t < m.ms) return from + (m.to - from) * m.ease(Math.max(0, t) / m.ms); t -= m.ms; from = m.to; }
    return target;
  };
  return { variant, target, cards, near, start, at, ms, cues };
}
