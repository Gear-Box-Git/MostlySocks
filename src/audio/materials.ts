/** Cardboard, paper, cloth and tin, worked out as plain sample arrays the first time each is needed. Pure maths, no Web Audio. */
import { rng } from './arrange';

const TAU = Math.PI * 2;
interface Mode { f: number; decay: number; g: number }

function normalise(x: Float32Array, peak = 1): Float32Array {
  let m = 0, dc = 0;
  for (const v of x) dc += v;
  dc /= x.length;
  for (let i = 0; i < x.length; i++) { x[i] = x[i]! - dc; m = Math.max(m, Math.abs(x[i]!)); }
  const k = m > 0 ? peak / m : 0;
  // The last few milliseconds always reach zero.
  const tail = Math.min(x.length, 256);
  for (let i = 0; i < x.length; i++) x[i] = x[i]! * k * Math.min(1, (x.length - 1 - i) / tail);
  return x;
}

/** Something solid being struck: a few dying tones plus a burst of filtered noise. */
function struck(sr: number, secs: number, modes: Mode[], burst: { g: number; decay: number; cut: number }, seed: number): Float32Array {
  const x = new Float32Array(Math.floor(sr * secs)), r = rng(seed);
  const a = 1 - Math.exp((-TAU * burst.cut) / sr);
  let l1 = 0, l2 = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / sr, attack = Math.min(1, t / 0.0015);
    l1 += a * (r() * 2 - 1 - l1);
    l2 += a * (l1 - l2);
    let v = l2 * burst.g * Math.exp(-t / burst.decay);
    for (const m of modes) v += Math.sin(TAU * m.f * t) * m.g * Math.exp(-t / m.decay);
    x[i] = v * attack;
  }
  return normalise(x);
}

/** Many tiny folds and creases. */
function crackle(sr: number, secs: number, rate: number, seed: number): Float32Array {
  const x = new Float32Array(Math.floor(sr * secs)), r = rng(seed);
  let env = 0, lp = 0, hp = 0;
  for (let i = 0; i < x.length; i++) {
    if (r() < rate / sr) env = Math.max(env, 0.15 + r() ** 3);
    env *= Math.exp(-1 / (sr * 0.0022));
    const w = (r() * 2 - 1) * env;
    lp += 0.45 * (w - lp);
    hp += 0.06 * (lp - hp);
    const edge = Math.min(1, i / (sr * 0.01));
    x[i] = (lp - hp) * edge;
  }
  return normalise(x);
}

function plucked(sr: number, midi: number): { data: Float32Array; hz: number } {
  const want = 440 * 2 ** ((midi - 69) / 12);
  const N = Math.max(8, Math.round(sr / want - 0.5)), hz = sr / (N + 0.5);
  const len = Math.floor(sr * (midi < 60 ? 1.1 : 0.8)), x = new Float32Array(len), r = rng(midi * 77 + 3);
  // A soft thumb: the starting noise is smoothed, and plucked near the middle so it sounds woody.
  const line = new Float32Array(N);
  let s = 0;
  for (let i = 0; i < N; i++) { s += 0.2 * (r() * 2 - 1 - s); line[i] = s; }
  const pick = Math.floor(N * 0.38), src = line.slice();
  for (let i = 0; i < N; i++) line[i] = src[i]! - 0.8 * src[(i + pick) % N]!;
  const loss = Math.exp(-6.9 / (hz * (midi < 60 ? 0.9 : 0.55)));
  // A cloth over the lot, looser for high strings.
  const dull = 1 - Math.exp((-TAU * Math.min(3400, 1500 + want * 1.6)) / sr);
  let i0 = 0, d1 = 0, d2 = 0;
  for (let i = 0; i < len; i++) {
    const v = line[i0]!, i1 = i0 + 1 === N ? 0 : i0 + 1;
    line[i0] = 0.5 * (v + line[i1]!) * loss;
    i0 = i1;
    const t = i / sr;
    // The box the string is stretched over.
    d1 += dull * (v - d1); d2 += dull * (d1 - d2);
    x[i] = d2 * Math.min(1, t / 0.0015) + 0.06 * Math.sin(TAU * 190 * t) * Math.exp(-t / 0.018);
  }
  return { data: normalise(x), hz };
}

export type Material = 'noise' | 'thump' | 'flap' | 'crinkle' | 'rustle' | 'tin' | 'tock' | 'cloth' | 'room';

const MAKE: Record<Material, (sr: number) => Float32Array> = {
  noise: (sr) => { const r = rng(9), x = new Float32Array(sr * 2); for (let i = 0; i < x.length; i++) x[i] = r() * 2 - 1; return x; },
  // A mostly empty box, hit with the flat of a hand.
  thump: (sr) => struck(sr, 0.5, [{ f: 78, decay: 0.09, g: 1 }, { f: 151, decay: 0.05, g: 0.7 }, { f: 233, decay: 0.03, g: 0.45 }, { f: 391, decay: 0.016, g: 0.3 }], { g: 2.2, decay: 0.014, cut: 1500 }, 21),
  flap: (sr) => struck(sr, 0.18, [{ f: 320, decay: 0.012, g: 0.3 }, { f: 570, decay: 0.008, g: 0.25 }], { g: 2.6, decay: 0.017, cut: 2600 }, 33),
  crinkle: (sr) => crackle(sr, 1.2, 190, 41),
  rustle: (sr) => crackle(sr, 1.5, 60, 57),
  // A biscuit tin with a sock in it. Rings briefly and wrongly.
  tin: (sr) => struck(sr, 0.6, [{ f: 410, decay: 0.09, g: 1 }, { f: 677, decay: 0.07, g: 0.6 }, { f: 1093, decay: 0.045, g: 0.4 }, { f: 1711, decay: 0.025, g: 0.22 }], { g: 1.2, decay: 0.01, cut: 2400 }, 65),
  tock: (sr) => struck(sr, 0.25, [{ f: 520, decay: 0.03, g: 1 }, { f: 1240, decay: 0.014, g: 0.3 }], { g: 0.7, decay: 0.006, cut: 2200 }, 71),
  cloth: (sr) => struck(sr, 0.3, [{ f: 95, decay: 0.03, g: 0.4 }], { g: 5, decay: 0.045, cut: 700 }, 83),
  // The inside of a cupboard, for the reverb.
  room: (sr) => {
    const r = rng(97), x = new Float32Array(Math.floor(sr * 0.55));
    let lp = 0, e = 0;
    for (let i = 0; i < x.length; i++) {
      const t = i / sr;
      lp += (0.5 * Math.exp(-t * 4) + 0.04) * (r() * 2 - 1 - lp);
      x[i] = lp * Math.exp(-t / 0.11) * Math.min(1, t / 0.006);
    }
    normalise(x);
    for (const v of x) e += v * v;
    const k = 1 / Math.sqrt(e);
    for (let i = 0; i < x.length; i++) x[i] = x[i]! * k;
    return x;
  },
};

export const material = (name: Material, sr: number): Float32Array => MAKE[name](sr);
export const pluckString = plucked;
