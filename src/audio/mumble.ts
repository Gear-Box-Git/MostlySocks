/** Dennis talks like a box that swallowed a harmonium. The plan is pure; `speak` plays it. */
import type { DennisMood } from '../core/types';
import type { Patch } from './patch';
import { rng } from './arrange';

export type Speaker = 'dennis' | 'raccoon';
export const MUMBLE_MAX = 2.5;
type Vowel = 'a' | 'e' | 'i' | 'o' | 'u';
export interface Syllable { at: number; dur: number; hz: number; toHz: number; vowel: Vowel; vel: number; tap: boolean }

const FORMANTS: Record<Vowel, readonly [number, number]> = { a: [640, 1080], e: [470, 1600], i: [330, 1950], o: [450, 820], u: [330, 700] };

interface Manner { pitch: number; range: number; rate: number; fall: number; vel: number; wobble: number }
const MOODS: Record<DennisMood, Manner> = {
  meh: { pitch: 1, range: 0.1, rate: 1, fall: 0.86, vel: 0.85, wobble: 8 },
  happy: { pitch: 1.18, range: 0.24, rate: 1.12, fall: 1.06, vel: 0.95, wobble: 14 },
  grin: { pitch: 1.24, range: 0.28, rate: 1.1, fall: 1.12, vel: 1, wobble: 14 },
  wow: { pitch: 1.32, range: 0.36, rate: 1.05, fall: 1.25, vel: 1, wobble: 18 },
  sulk: { pitch: 0.86, range: 0.08, rate: 0.82, fall: 0.74, vel: 0.75, wobble: 6 },
  burp: { pitch: 0.68, range: 0.14, rate: 0.85, fall: 0.8, vel: 1, wobble: 85 },
  suspicious: { pitch: 0.94, range: 0.13, rate: 0.8, fall: 1.18, vel: 0.75, wobble: 8 },
  sleepy: { pitch: 0.8, range: 0.09, rate: 0.68, fall: 0.68, vel: 0.65, wobble: 16 },
  tender: { pitch: 1.04, range: 0.15, rate: 0.78, fall: 0.94, vel: 0.65, wobble: 20 },
};

interface Word { vowels: Vowel[]; pause: number; ask: boolean }
function words(text: string): Word[] {
  const out: Word[] = [];
  for (const raw of text.toLowerCase().normalize('NFKD').split(/[\s\u2014-]+/)) {
    const w = raw.replace(/[^a-z0-9]/g, '');
    if (!w) continue;
    let vowels: Vowel[];
    if (/^\d+$/.test(w)) vowels = [...w.slice(0, 4)].map((d) => 'oueiaieoae'[Number(d)] as Vowel);
    else {
      // A silent e on the end doesn't count, unless it is all there is ("the") or it follows a consonant and l ("little").
      const groups = w.replace(/([^aeiou])y/g, '$1i').match(/[aeiou]+/g) ?? [];
      if (groups.length > 1 && /[^aeiouy]e$/.test(w) && !/[^aeiou]le$/.test(w)) groups.pop();
      vowels = groups.map((g) => g[0] as Vowel);
      if (!vowels.length) vowels = ['u'];
    }
    out.push({ vowels, pause: /[.!?\u2026]["')]*$/.test(raw) ? 0.16 : /[,;:]["')]*$/.test(raw) ? 0.09 : 0.025, ask: /\?["')]*$/.test(raw) });
  }
  return out;
}

export const countSyllables = (text: string): number => words(text).reduce((a, w) => a + w.vowels.length, 0);

export function planMumble(text: string, mood: DennisMood = 'meh', who: Speaker = 'dennis'): Syllable[] {
  const m = MOODS[mood] ?? MOODS.meh, ws = words(text);
  let seed = 7;
  for (const ch of text) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0;
  const r = rng(seed);
  const base = (who === 'raccoon' ? 205 : 112) * m.pitch, len = (who === 'raccoon' ? 0.095 : 0.135) / m.rate;
  const out: Syllable[] = [];
  let t = 0;
  for (const w of ws) {
    for (const [i, vowel] of w.vowels.entries()) {
      const hz = base * (1 + (r() * 2 - 1) * m.range + (i === 0 ? m.range * 0.5 : 0));
      const dur = len * (0.8 + r() * 0.45) * (i === w.vowels.length - 1 ? 1.12 : 1);
      out.push({ at: t, dur, hz, toHz: hz * (0.93 + r() * 0.1), vowel, vel: m.vel * (i === 0 ? 1 : 0.8), tap: i === 0 || r() < 0.4 });
      t += dur + 0.012;
    }
    if (w.ask) out[out.length - 1]!.toHz *= 1.4;
    t += w.pause / m.rate;
  }
  const last = out[out.length - 1];
  if (!last) return out;
  if (!ws[ws.length - 1]!.ask) last.toHz = last.hz * m.fall;
  last.dur *= 1.35;
  // Long lines get faster, up to a point. After that he just stops, as he tends to.
  const limit = MUMBLE_MAX - 0.1;
  const total = last.at + last.dur;
  if (total > limit) {
    const k = Math.max(0.62, limit / total);
    for (const s of out) { s.at *= k; s.dur *= k; }
    while (out[out.length - 1]!.at + out[out.length - 1]!.dur > limit) out.pop();
  }
  return out;
}

export function speak(p: Patch, t: number, plan: Syllable[], mood: DennisMood, who: Speaker): void {
  const last = plan[plan.length - 1];
  if (!last) return;
  const ctx = p.kit.ctx, m = MOODS[mood] ?? MOODS.meh, small = who === 'raccoon';
  const voice = p.own(ctx.createGain()); // opened and closed for each syllable
  const [f1, f2] = [p.own(ctx.createBiquadFilter()), p.own(ctx.createBiquadFilter())];
  const box = p.own(ctx.createBiquadFilter()), g2 = p.own(ctx.createGain()), lid = p.own(ctx.createBiquadFilter());
  f1.type = f2.type = 'bandpass'; f1.Q.value = 3.2; f2.Q.value = small ? 7 : 5; g2.gain.value = small ? 0.9 : 0.5;
  // Cardboard: a hollow hump down low and a lid on top.
  box.type = 'peaking'; box.frequency.value = small ? 520 : 230; box.Q.value = 1.4; box.gain.value = 7;
  lid.type = 'lowpass'; lid.frequency.value = small ? 3200 : 1900;
  voice.connect(f1).connect(box); voice.connect(f2).connect(g2).connect(box); box.connect(lid).connect(p.out);
  voice.gain.setValueAtTime(0, t);
  const end = last.at + last.dur + 0.05;
  const osc = p.tone(t, { f: plan[0]!.hz, g: 1, dur: end, a: 0.005, rel: 0.02, wave: 'throat', into: voice, vib: { rate: mood === 'burp' ? 24 : 6, cents: m.wobble, delay: 0.05 } });
  const up = small ? 1.35 : 1;
  for (const [i, s] of plan.entries()) {
    const a = t + s.at, [v1, v2] = FORMANTS[s.vowel];
    osc.frequency.setValueAtTime(s.hz, a);
    osc.frequency.linearRampToValueAtTime(s.toHz, a + s.dur);
    // The mouth starts nearly shut and opens into the vowel.
    if (i === 0) { f1.frequency.setValueAtTime(260 * up, t); f2.frequency.setValueAtTime(700 * up, t); }
    f1.frequency.setTargetAtTime(v1 * up, a, 0.022); f2.frequency.setTargetAtTime(v2 * up, a, 0.028);
    f1.frequency.setTargetAtTime(280 * up, a + s.dur * 0.75, 0.02);
    voice.gain.setValueAtTime(0, a);
    voice.gain.linearRampToValueAtTime(s.vel, a + Math.min(0.025, s.dur * 0.3));
    voice.gain.linearRampToValueAtTime(s.vel * 0.7, a + s.dur * 0.65);
    voice.gain.linearRampToValueAtTime(0, a + s.dur);
    if (s.tap) p.noise(a, { f: small ? 1900 : 900, q: 0.8, g: 0.12 * s.vel, a: 0.004, dur: 0.035 });
  }
}
