/** Every small sound. One material family: cardboard, paper, cloth, a tongue, one dull biscuit tin. */
import type { SfxName } from './names';
import type { Patch } from './patch';

type Recipe = (p: Patch, t: number, x: number) => void;

/** A paper flap brushing past: soft edge, no click. */
const paper = (p: Patch, t: number, g: number, x = 1): void => {
  p.noise(t, { f: 1100 * x, to: 520 * x, q: 1.1, g: g * 1.3, a: 0.005, dur: 0.05 });
  p.hit(t + 0.003, 'cloth', g * 0.35, 1.5 * x);
};
const whoosh = (p: Patch, t: number, dur: number, g: number, f: number, to: number): void =>
  p.noise(t, { f, to, q: 1.1, g, a: dur * 0.4, dur });
/** Pocket fluff. */
const fluff = (p: Patch, t: number, g: number, x = 1): void => {
  p.noise(t, { f: 900 * x, to: 380 * x, q: 0.5, g, a: 0.02, dur: 0.16, type: 'lowpass' });
  p.noise(t + 0.02, { f: 2600 * x, q: 0.7, g: g * 0.5, a: 0.01, dur: 0.1, from: 'rustle' });
};
const semis = (x: number): number => 12 * Math.log2(x);

/** `x` is the pitch multiplier. */
export const SFX: Record<SfxName, Recipe> = {
  tap: (p, t, x) => { p.hit(t, 'thump', 0.34, 1.9 * x); p.hit(t, 'flap', 0.2, 1.2 * x, 2600); },
  back: (p, t, x) => { p.hit(t, 'thump', 0.3, 1.7 * x); p.hit(t + 0.07, 'thump', 0.3, 1.3 * x); p.hit(t + 0.07, 'flap', 0.12, 0.9 * x, 2000); },
  refuse: (p, t, x) => {
    p.hit(t, 'thump', 0.4, 1.1 * x); p.hit(t + 0.13, 'thump', 0.4, 0.95 * x);
    p.reed(t, 46 + semis(x), 0.07, 0.2, { wave: 'low' }); p.reed(t + 0.13, 45 + semis(x), 0.13, 0.2, { wave: 'low' });
  },
  take: (p, t, x) => {
    p.noise(t, { f: 420 * x, to: 900 * x, q: 0.8, g: 0.5, a: 0.06, dur: 0.24 });
    p.noise(t, { f: 1800, q: 0.6, g: 0.35, a: 0.05, dur: 0.22, from: 'crinkle' });
    p.hit(t + 0.2, 'thump', 0.7, 1.05 * x); p.hit(t + 0.2, 'flap', 0.3, 0.9 * x);
  },
  shake: (p, t, x) => {
    for (const [i, d] of [0, 0.12, 0.23, 0.36].entries()) {
      p.hit(t + d, 'thump', 0.5 - i * 0.05, (i % 2 ? 1.5 : 1.25) * x);
      p.hit(t + d + 0.025, 'tock', 0.16, (i % 2 ? 0.8 : 0.62) * x, 1800);
      p.noise(t + d, { f: 1500, q: 0.7, g: 0.4, a: 0.01, dur: 0.09, from: 'crinkle' });
    }
  },
  sniff: (p, t, x) => {
    for (const [d, g, len] of [[0, 0.35, 0.13], [0.2, 0.5, 0.24]] as const) {
      p.noise(t + d, { f: 900 * x, to: 2300 * x, q: 1.6, g, a: len * 0.7, dur: len, rel: 0.03 });
      p.noise(t + d, { f: 420 * x, to: 700 * x, q: 3, g: g * 0.6, a: len * 0.6, dur: len, rel: 0.03 });
    }
  },
  lick: (p, t, x) => {
    p.noise(t, { f: 380 * x, to: 1500 * x, q: 2.4, g: 0.8, a: 0.1, dur: 0.36, rel: 0.05 });
    p.tone(t, { f: 130 * x, to: 330 * x, bend: 0.36, g: 0.22, a: 0.06, dur: 0.34, rel: 0.05, wave: 'low', vib: { rate: 19, cents: 90, delay: 0.02 } });
    p.tone(t + 0.4, { f: 260 * x, to: 720 * x, bend: 0.045, g: 0.35, a: 0.004, dur: 0.07 });
    p.hit(t + 0.4, 'cloth', 0.3, 1.4);
  },
  flap: (p, t, x) => {
    p.noise(t, { f: 700 * x, to: 1300 * x, q: 5, g: 0.35, a: 0.04, dur: 0.12, from: 'crinkle', rate: 0.7 });
    p.hit(t + 0.08, 'flap', 0.5, 0.75 * x); p.hit(t + 0.085, 'thump', 0.5, 1.25 * x);
    whoosh(p, t + 0.05, 0.18, 0.18, 500, 1400);
  },
  tongueOut: (p, t, x) => {
    p.tone(t, { f: 120 * x, to: 430 * x, bend: 0.3, g: 0.35, a: 0.03, dur: 0.3, rel: 0.05, wave: 'bass', vib: { rate: 15, cents: 60, delay: 0.3 } });
    p.noise(t, { f: 500 * x, to: 1700 * x, q: 1.8, g: 0.45, a: 0.08, dur: 0.32 });
    p.hit(t + 0.32, 'cloth', 0.6, 0.9 * x); p.hit(t + 0.32, 'thump', 0.3, 1.4);
  },
  reelTick: (p, t, x) => paper(p, t, 0.42, x),
  reelCreep: (p, t, x) => {
    p.noise(t, { f: 620 * x, to: 480 * x, q: 3, g: 0.45, a: 0.05, dur: 0.16, from: 'crinkle', rate: 0.6 });
    paper(p, t + 0.12, 0.6, 0.72 * x); p.hit(t + 0.125, 'thump', 0.28, 1.5 * x);
  },
  reelStop: (p, t, x) => {
    p.hit(t, 'flap', 0.4, 0.7 * x); p.hit(t, 'thump', 0.8, 0.9 * x); p.hit(t + 0.02, 'cloth', 0.6, 0.8 * x);
    p.tone(t + 0.03, { f: 150 * x, to: 118 * x, bend: 0.3, g: 0.22, dur: 0.34, a: 0.01, wave: 'bass', vib: { rate: 11, cents: 120, delay: 0.02 } });
  },
  flip: (p, t, x) => {
    p.noise(t, { f: 1100 * x, to: 2100 * x, q: 0.9, g: 0.3, a: 0.05, dur: 0.09 }); // lifted
    p.hit(t + 0.075, 'flap', 0.65, 0.95 * x); // edge over
    p.hit(t + 0.08, 'thump', 0.7, 1.15 * x); // lands
    p.tone(t + 0.08, { f: 135 * x, to: 72 * x, bend: 0.1, g: 0.4, dur: 0.16 });
    p.noise(t + 0.09, { f: 900, to: 420, q: 0.6, g: 0.16, a: 0.01, dur: 0.22 }); // settles
  },
  flipGlow: (p, t, x) => {
    const k = semis(x);
    for (const [i, m] of [65, 69, 72, 76, 79].entries()) { p.musicBox(t + i * 0.075, m + 12 + k, 0.1, 1); p.pluck(t + i * 0.075, m + k, 0.2, 0.7); }
    p.noise(t, { f: 700, to: 2600, q: 0.8, g: 0.16, a: 0.45, dur: 0.95 });
  },
  slam: (p, t, x) => {
    p.hit(t, 'flap', 0.6, 0.55 * x); p.hit(t, 'thump', 0.85, 0.65 * x);
    p.tone(t, { f: 105 * x, to: 42 * x, bend: 0.16, g: 0.6, dur: 0.32, a: 0.003 });
    p.hit(t + 0.06, 'thump', 0.3, 1.1 * x);
    p.noise(t + 0.03, { f: 700, to: 260, q: 0.5, g: 0.3, a: 0.01, dur: 0.4 });
    p.noise(t + 0.05, { f: 1300, q: 0.6, g: 0.3, a: 0.02, dur: 0.35, from: 'rustle' });
  },
  sell: (p, t, x) => {
    const k = semis(x);
    fluff(p, t, 0.7, x); p.pluck(t + 0.06, 69 + k, 0.3, 0.3); p.pluck(t + 0.15, 74 + k, 0.36, 0.5);
  },
  sellLots: (p, t, x) => {
    const k = semis(x);
    for (let i = 0; i < 5; i++) fluff(p, t + i * 0.075, 0.55 - i * 0.05, x * (1 + i * 0.08));
    for (const [i, m] of [62, 65, 69, 72, 77].entries()) p.pluck(t + 0.05 + i * 0.075, m + k, 0.3 + i * 0.02, i === 4 ? 0.7 : 0.35);
    p.noise(t + 0.4, { f: 500, to: 250, type: 'lowpass', g: 0.3, a: 0.05, dur: 0.3 });
  },
  keep: (p, t, x) => {
    p.hit(t, 'cloth', 0.7, 1 * x); p.hit(t + 0.09, 'cloth', 0.45, 1.25 * x); p.pluck(t + 0.05, 65 + semis(x), 0.3, 0.45);
  },
  // Two of the same note. The nearest most things here get to a pair.
  favourite: (p, t, x) => {
    const k = semis(x);
    for (const d of [0, 0.15]) { p.pluck(t + d, 77 + k, 0.34, 0.5); p.musicBox(t + d, 77 + k, 0.09, 0.6); }
    p.hit(t, 'cloth', 0.25, 1.5);
  },
  raccoon: (p, t, x) => {
    for (const [d, f, to] of [[0, 520, 700], [0.085, 640, 480], [0.19, 560, 790], [0.265, 700, 430]] as const)
      p.tone(t + d, { f: f * x, to: to * x, bend: 0.06, g: 0.2, a: 0.012, dur: 0.045, rel: 0.02, wave: 'low' });
    p.hit(t + 0.4, 'tin', 0.35, 0.6 * x, 1500); p.hit(t + 0.4, 'thump', 0.35, 1.1);
  },
  feed: (p, t, x) => {
    p.noise(t, { f: 2200 * x, to: 420 * x, q: 1.4, g: 0.5, a: 0.03, dur: 0.3 });
    p.noise(t, { f: 1600, q: 0.6, g: 0.4, a: 0.02, dur: 0.26, from: 'crinkle' });
    p.hit(t + 0.27, 'cloth', 0.7, 0.85 * x); p.hit(t + 0.28, 'tin', 0.16, 0.5 * x, 900);
  },
  lever: (p, t, x) => {
    for (const [i, d] of [0, 0.09, 0.17].entries()) { p.hit(t + d, 'tock', 0.26, (0.55 + i * 0.07) * x, 1500); p.hit(t + d, 'cloth', 0.35, 1.2); }
    p.tone(t, { f: 92 * x, to: 150 * x, bend: 0.24, g: 0.18, a: 0.05, dur: 0.24, rel: 0.03, wave: 'throat', vib: { rate: 23, cents: 70, delay: 0.02 }, into: muffled(p, 480) });
    const c = t + 0.27; // the chunk
    p.hit(c, 'flap', 0.5, 0.55 * x); p.hit(c, 'thump', 0.8, 0.7 * x); p.hit(c + 0.008, 'tin', 0.4, 0.42 * x, 1300);
    p.tone(c, { f: 120 * x, to: 48 * x, bend: 0.12, g: 0.5, dur: 0.26 });
    p.tone(c + 0.05, { f: 176 * x, to: 150 * x, g: 0.12, dur: 0.5, a: 0.01, wave: 'low', vib: { rate: 13, cents: 110, delay: 0.01 } }); // spring, tired
    p.noise(c + 0.03, { f: 600, to: 250, q: 0.6, g: 0.16, a: 0.02, dur: 0.4 });
  },
  machineRun: (p, t, x) => {
    for (let i = 0; i < 10; i++) {
      const s = t + i * 0.17 + (i % 3 === 2 ? 0.015 : 0);
      p.hit(s, 'thump', i % 2 ? 0.35 : 0.55, (i % 2 ? 1.15 : 0.85) * x);
      if (i % 2) p.hit(s, 'tin', 0.22, (0.5 + (i % 3) * 0.06) * x, 1200);
      p.noise(s + 0.03, { f: (i % 2 ? 900 : 600) * x, q: 0.9, g: 0.22, a: 0.03, dur: 0.11 });
    }
    p.tone(t, { f: 66 * x, to: 84 * x, bend: 1.5, g: 0.16, a: 0.2, dur: 1.6, rel: 0.2, wave: 'tuba', vib: { rate: 5.9, cents: 80, delay: 0.1 } });
  },
  // Done. More of a toaster than a triumph.
  machineDing: (p, t, x) => {
    p.hit(t, 'thump', 0.5, 1.2 * x); p.hit(t, 'tin', 0.42, 0.95 * x, 1900); p.pluck(t + 0.02, 72 + semis(x), 0.22, 0.5);
    p.noise(t + 0.08, { f: 1100, to: 400, q: 0.6, g: 0.18, a: 0.05, dur: 0.4 });
  },
  nestOpen: (p, t, x) => {
    const k = semis(x);
    p.hit(t, 'flap', 0.45, 1.05 * x); p.hit(t + 0.005, 'thump', 0.5, 1.5 * x);
    for (const [i, m] of [84, 81, 77, 72].entries()) p.musicBox(t + 0.08 + i * 0.1, m + k, 0.15 - i * 0.015, 1.1);
    whoosh(p, t + 0.04, 0.5, 0.14, 1500, 400);
  },
  nestSock: (p, t, x) => {
    const k = semis(x);
    p.reed(t, 60 + k, 0.14, 0.24, { wave: 'low' }); p.reed(t + 0.18, 58 + k, 0.4, 0.24, { wave: 'low', to: 51 + k });
    p.hit(t + 0.6, 'cloth', 0.8, 0.8 * x);
  },
  meeting: (p, t, x) => {
    for (const d of [0, 0.17]) { p.noise(t + d, { f: 1700, to: 900, q: 0.7, g: 0.5, a: 0.04, dur: 0.14, from: 'crinkle' }); p.hit(t + d + 0.12, 'flap', 0.22, 0.9 * x); }
    p.hit(t + 0.36, 'thump', 0.45, 1.5 * x); p.hit(t + 0.43, 'thump', 0.4, 1.5 * x); // papers squared on the desk
    p.reed(t + 0.55, 53 + semis(x), 0.16, 0.2); p.reed(t + 0.73, 53 + semis(x), 0.42, 0.2, { wave: 'low' });
  },
  stamp: (p, t, x) => {
    p.hit(t, 'tock', 0.3, 0.6 * x, 1500); p.hit(t + 0.09, 'thump', 0.85, 0.85 * x); p.hit(t + 0.09, 'cloth', 0.6, 1);
    p.tone(t + 0.09, { f: 125 * x, to: 62 * x, bend: 0.07, g: 0.45, dur: 0.14 });
    p.noise(t + 0.24, { f: 1500, q: 0.8, g: 0.3, a: 0.03, dur: 0.12, from: 'crinkle' }); // peeled off the page
  },
  upgrade: (p, t, x) => {
    const k = semis(x);
    for (const [i, d] of [0, 0.14, 0.28].entries()) { p.hit(t + d, 'tock', 0.36, (0.7 + i * 0.06) * x, 2200); p.hit(t + d, 'thump', 0.45, 1.3 * x); }
    for (const [i, m] of [65, 69, 72, 77].entries()) p.pluck(t + 0.44 + i * 0.07, m + k, 0.34, 0.8);
    p.reed(t + 0.65, 65 + k, 0.45, 0.13); p.reed(t + 0.65, 72 + k, 0.45, 0.13);
  },
  setDone: (p, t, x) => {
    const k = semis(x);
    for (const [b, m] of [[0, 72], [1, 69], [1.5, 72], [2, 77], [3, 77]] as const) { p.pluck(t + b * 0.2, m + k, 0.38, 0.8); p.whistle(t + b * 0.2, m + k, 0.13, 0.09); }
    for (const m of [53, 60, 65, 69]) p.reed(t + 0.6, m + k, 0.6, 0.13);
    p.hit(t, 'thump', 0.45, 1); p.hit(t + 0.6, 'thump', 0.55, 0.85); p.noise(t + 0.6, { f: 1700, to: 700, q: 0.5, g: 0.2, a: 0.01, dur: 0.6 });
  },
  achievement: (p, t, x) => {
    const k = semis(x);
    p.hit(t, 'flap', 0.35, 0.9); p.hit(t, 'thump', 0.4, 1.3);
    p.whistle(t + 0.04, 72 + k, 0.1, 0.22); p.whistle(t + 0.2, 77 + k, 0.1, 0.24); p.whistle(t + 0.36, 81 + k, 0.36, 0.24);
    for (const m of [65, 69, 72]) p.pluck(t + 0.36, m + k, 0.24, 0.7);
  },
  level: (p, t, x) => {
    const k = semis(x);
    for (const [i, m] of [70, 74, 77].entries()) p.tone(t + i * 0.11, { f: 440 * 2 ** ((m + k - 69) / 12) * 0.7, to: 440 * 2 ** ((m + k - 69) / 12) * 1.25, bend: 0.05, g: 0.3, dur: 0.12 });
    p.reed(t + 0.36, 58 + k, 0.4, 0.15); p.reed(t + 0.36, 65 + k, 0.4, 0.15); p.hit(t + 0.36, 'thump', 0.5, 0.9); p.hit(t + 0.36, 'cloth', 0.4, 0.8);
  },
  popup: (p, t, x) => {
    p.hit(t, 'flap', 0.45, 0.8 * x); p.hit(t, 'thump', 0.4, 1.35 * x);
    p.tone(t + 0.02, { f: 190 * x, to: 240 * x, bend: 0.3, g: 0.32, a: 0.006, dur: 0.42, wave: 'low', vib: { rate: 14, cents: 260, delay: 0.005 } });
  },
  dodge: (p, t, x) => {
    whoosh(p, t, 0.2, 0.55, 500 * x, 1900 * x);
    p.tone(t + 0.13, { f: 300 * x, to: 560 * x, bend: 0.09, g: 0.14, a: 0.02, dur: 0.09, rel: 0.03, wave: 'low' });
    p.hit(t + 0.2, 'cloth', 0.4, 1.4 * x);
  },
  poke: (p, t, x) => {
    p.hit(t, 'thump', 0.55, 1.45 * x); p.tone(t, { f: 250 * x, to: 150 * x, bend: 0.09, g: 0.32, dur: 0.15, a: 0.006, wave: 'bass' });
    p.noise(t + 0.04, { f: 1300, q: 0.7, g: 0.25, a: 0.02, dur: 0.12, from: 'crinkle' });
  },
  pity: (p, t, x) => {
    const k = semis(x);
    p.whistle(t, 69 + k, 0.36, 0.2); p.whistle(t + 0.5, 65 + k, 0.7, 0.2, 64.6 + k);
    for (const m of [50, 57, 62]) p.reed(t + 0.5, m + k, 0.85, 0.12, { a: 0.12 });
    p.hit(t + 0.5, 'cloth', 0.5, 0.7);
  },
  // The sock turns to face the other way. Played into silence, so it takes its time: one note, then its pair.
  turnAround: (p, t, x) => {
    const k = semis(x);
    p.noise(t, { f: 300, to: 1000, q: 0.8, g: 0.34, a: 0.5, dur: 1.1 });
    p.noise(t + 0.1, { f: 1300, q: 0.7, g: 0.2, a: 0.4, dur: 0.9, from: 'rustle' });
    p.hit(t + 1.05, 'cloth', 0.6, 0.85);
    for (const [i, m] of [53, 60, 65, 69].entries()) p.reed(t + 1.1 + i * 0.12, m + k, 2 - i * 0.12, 0.085, { a: 0.4 });
    p.whistle(t + 1.3, 77 + k, 0.45, 0.17); p.whistle(t + 2.1, 77 + k, 0.95, 0.2);
    p.musicBox(t + 1.3, 89 + k, 0.06, 1); p.musicBox(t + 2.1, 89 + k, 0.08, 1.4);
  },
};

function muffled(p: Patch, f: number): AudioNode {
  const lp = p.own(p.kit.ctx.createBiquadFilter());
  lp.type = 'lowpass'; lp.frequency.value = f;
  lp.connect(p.out);
  return lp;
}
