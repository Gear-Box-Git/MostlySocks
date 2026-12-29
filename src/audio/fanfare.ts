/** One piece per rarity, from a resigned toot to a parade. */
import type { Rarity } from './names';
import type { Patch } from './patch';

export const FANFARE_SECONDS: Record<Rarity, number> = { sock: 0.9, junk: 1.5, slaps: 2.2, ohno: 3.2, mum: 6 };

type Piece = (p: Patch, t: number) => void;

/** A sock. Another sock. */
export const TOOTS: Piece[] = [
  (p, t) => p.reed(t, 58, 0.34, 0.42, { to: 55, wave: 'low' }),
  (p, t) => { p.reed(t, 60, 0.09, 0.36); p.reed(t + 0.15, 57, 0.32, 0.36, { to: 55.5 }); },
  (p, t) => p.reed(t, 65, 0.42, 0.34, { to: 53, wave: 'low', vib: { rate: 9, cents: 50, delay: 0.3 } }),
  (p, t) => { for (const d of [0, 0.13]) p.reed(t + d, 53, 0.06, 0.38, { wave: 'low' }); p.reed(t + 0.27, 52, 0.24, 0.36, { wave: 'low', to: 50 }); },
  (p, t) => { p.reed(t, 55, 0.2, 0.34, { to: 59 }); p.reed(t + 0.26, 59, 0.22, 0.32, { to: 54 }); },
  (p, t) => { p.whistle(t, 77, 0.3, 0.26, 70); p.reed(t + 0.38, 53, 0.1, 0.34, { wave: 'low' }); },
  (p, t) => { p.noise(t, { f: 500, to: 340, q: 1.5, g: 0.5, a: 0.06, dur: 0.24 }); p.reed(t + 0.2, 50, 0.22, 0.4, { wave: 'low', to: 48 }); },
];

const junk: Piece = (p, t) => {
  for (const [i, d] of [0, 0.13, 0.22, 0.38, 0.47, 0.6].entries()) {
    p.noise(t + d, { f: 900 + ((i * 733) % 1400), q: 0.8, g: 0.6, a: 0.015, dur: 0.12, from: i % 2 ? 'rustle' : 'crinkle' });
    p.hit(t + d + 0.03, i % 3 === 0 ? 'tin' : 'tock', 0.24, 0.55 + ((i * 0.37) % 0.7), 2000);
    if (i % 2) p.hit(t + d, 'thump', 0.35, 1.3 + i * 0.05);
  }
  // Something falls out.
  p.hit(t + 0.92, 'tin', 0.65, 0.62, 1900); p.hit(t + 0.92, 'thump', 0.7, 0.9);
  p.hit(t + 1.09, 'tin', 0.3, 0.74, 1700); p.hit(t + 1.19, 'tin', 0.16, 0.8, 1500);
  p.pluck(t + 0.93, 48, 0.35, 0.4); p.pluck(t + 1.09, 54, 0.25, 0.3);
};

const slaps: Piece = (p, t) => {
  const s = 60 / 108 / 4; // sixteenths, a little lazy
  const at = (i: number): number => t + (i + (i % 2 ? 0.16 : 0)) * s;
  for (const [i, m, l] of [[0, 38, 1.6], [3, 50, 0.6], [4, 48, 0.8], [6, 45, 0.9], [7, 38, 0.7], [9, 50, 0.6], [10, 41, 0.8], [11, 42, 0.8], [12, 43, 1.4]] as const) {
    p.bass(at(i), m, l * s, 0.5); if (m >= 48) p.hit(at(i), 'tock', 0.18, 0.9, 2400);
  }
  for (const i of [4, 12]) { p.hit(at(i), 'flap', 0.65, 0.9); p.hit(at(i) + 0.012, 'flap', 0.35, 1.2); }
  for (const i of [0, 7, 10]) p.hit(at(i), 'thump', 0.6, 0.95);
  for (let i = 0; i < 12; i++) p.noise(at(i), { f: 3200, q: 0.7, g: i % 2 ? 0.07 : 0.12, dur: 0.04, a: 0.003 });
  for (const i of [2, 5, 8]) for (const m of [60, 65, 69]) p.pluck(at(i), m, 0.26, 0.14);
  for (const [i, m] of [[8, 74], [9, 77], [10, 79], [11, 80], [12, 81]] as const) p.pluck(at(i), m, 0.42, i === 12 ? 0.7 : 0.16);
  for (const m of [55, 59, 65]) p.reed(at(12), m, 0.4, 0.13, { scoop: true });
};

/** The orchestra has seen it too. */
const ohno: Piece = (p, t) => {
  // Everybody scrambles up a ladder that isn't tuned.
  for (let i = 0; i < 10; i++) p.pluck(t + i * 0.045, 57 + i * 2 + (i % 3 === 1 ? 1 : 0), 0.3, 0.16);
  const gasp = t + 0.5;
  for (const m of [50, 56, 59, 65, 68]) p.reed(gasp, m, 0.16, 0.19, { a: 0.012 });
  p.hit(gasp, 'thump', 0.8, 0.7); p.hit(gasp, 'tin', 0.3, 0.7, 1500);
  for (const [i, m] of [68, 67, 66, 65].entries()) { // tiptoeing backwards
    p.reed(t + 0.86 + i * 0.12, m, 0.05, 0.24); p.reed(t + 0.86 + i * 0.12, m - 6, 0.05, 0.2); p.hit(t + 0.86 + i * 0.12, 'tock', 0.18, 0.7 - i * 0.04, 1600);
  }
  const again = t + 1.4;
  for (const m of [49, 55, 58, 64, 67]) p.reed(again, m, 0.2, 0.19, { a: 0.012 });
  p.hit(again, 'thump', 0.85, 0.6);
  for (let i = 0; i < 6; i++) p.hit(t + 1.68 + i * 0.075, 'thump', 0.5 - i * 0.05, 1.5 - i * 0.14); // someone drops the drum
  // Oh. No.
  p.reed(t + 2.2, 62, 0.22, 0.34, { wave: 'low' }); p.reed(t + 2.2, 53, 0.22, 0.24, { wave: 'low' });
  p.reed(t + 2.52, 58, 0.5, 0.36, { wave: 'low', to: 55, vib: { rate: 6, cents: 60, delay: 0.2 } }); p.reed(t + 2.52, 46, 0.5, 0.3, { wave: 'tuba', to: 43 });
  p.hit(t + 2.52, 'cloth', 0.6, 0.7);
};

/** Ring her. */
const mum: Piece = (p, t) => {
  const b = 60 / 132, crash = (at: number, g: number): void => { p.hit(at, 'thump', 0.6, 0.62); p.noise(at, { f: 2600, to: 900, q: 0.4, g: g * 0.34, a: 0.004, dur: 0.9 }); };
  const brass = (at: number, len: number, m: number, under: number[]): void => {
    p.reed(at, m, len, 0.25, { a: 0.018, scoop: len > 0.3, ...(len > 0.5 ? { vib: { rate: 5.5, cents: 18, delay: 0.3 } } : {}) });
    p.whistle(at, m + 12, len, 0.05);
    for (const u of under) p.reed(at, u, len, 0.095, { a: 0.02 });
  };
  // Run up
  for (const [i, m] of [60, 62, 64, 65, 67, 69, 70].entries()) { p.reed(t + i * 0.055, m, 0.03, 0.2); p.hit(t + i * 0.055, 'flap', 0.12 + i * 0.02, 1.1); }
  const s = t + 0.42;
  // The head of the theme, with its missing notes put back in
  const F = [65, 60, 57], D = [66, 62, 57], G = [67, 62, 58], C = [64, 60, 58];
  for (const [at, len, m, u] of [
    [0, 0.8, 72, F], [1, 0.38, 69, []], [1.5, 0.38, 72, []], [2, 0.8, 77, F], [3, 0.8, 77, F],
    [4, 0.8, 74, D], [5, 0.38, 78, []], [5.5, 0.38, 74, []], [6, 0.8, 81, D], [7, 0.8, 81, D],
    [8, 0.8, 79, G], [9, 0.38, 77, []], [9.5, 0.38, 74, []], [10, 0.8, 76, C], [11, 0.3, 79, C],
  ] as [number, number, number, number[]][]) brass(s + at * b * 0.84, len * b * 0.84, m, u);
  const q = b * 0.84;
  for (const [at, m] of [[0, 41], [1, 48], [2, 45], [3, 41], [4, 38], [5, 45], [6, 42], [7, 38], [8, 43], [9, 38], [10, 36], [11, 40]] as const) p.bass(s + at * q, m, q * 0.8, 0.42, 'tuba');
  for (const at of [1, 3, 5, 7, 9, 11]) { p.hit(s + at * q, 'flap', 0.42, 0.95); p.noise(s + at * q, { f: 2200, q: 0.6, g: 0.16, dur: 0.1 }); }
  for (const at of [2, 6, 10]) p.hit(s + at * q, 'thump', 0.5, 0.8);
  crash(s, 0.9); crash(s + 4 * q, 0.6);
  // It could stop here. It does not.
  const e = s + 12 * q;
  crash(e, 1); brass(e, 0.5, 77, [69, 65, 60]); p.bass(e, 41, 0.4, 0.5, 'tuba');
  for (let i = 0; i < 5; i++) p.hit(e + 0.28 + i * 0.06, 'thump', 0.25 + i * 0.05, 1.2);
  const f = e + 0.6;
  crash(f, 1); brass(f, 0.72, 81, [77, 72, 65]); p.bass(f, 41, 0.75, 0.5, 'tuba'); p.bass(f, 29, 0.75, 0.3, 'tuba');
  for (const [i, m] of [77, 81, 84, 89].entries()) p.musicBox(f + 0.08 + i * 0.07, m, 0.08, 0.8);
  p.reed(t + 5.72, 53, 0.09, 0.34, { wave: 'low' }); // the sock, from the back
};

export const FANFARES: Record<Exclude<Rarity, 'sock'>, Piece> = { junk, slaps, ohno, mum };
