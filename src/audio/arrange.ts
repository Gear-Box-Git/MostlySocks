/** Turns the theme into bars of notes for each scene. Pure: the same scene, seed and bar always give the same notes. */
import type { MusicScene } from './names';
import { SECTIONS, chordAt, chordTones, degree, melodyPitch, type Bar, type Chord, type ModeId, type SectionId } from './theme';

export type Scene = Exclude<MusicScene, 'none'>;
export type Inst =
  | 'bass' | 'tuba' | 'pluck' | 'organ' | 'low' | 'whistle' | 'box'
  | 'brush' | 'thump' | 'tick' | 'clank' | 'drip' | 'snare' | 'puff';
export type Role = 'lead' | 'pair' | 'harmony' | 'counter' | 'bass' | 'comp' | 'perc';
export interface Ev { beat: number; len: number; inst: Inst; midi: number; vel: number; pan: number; role: Role }
type Lead = 'whistle' | 'organ' | 'pluck' | 'box' | 'low' | 'rest';

export interface Arrangement {
  bpm: number;
  beats: 4 | 5;
  /** How late the off-beats fall: 0 straight, 0.17 a full shuffle. */
  swing: number;
  tonic: number;
  mode: ModeId;
  gain: number;
  form: SectionId[];
  /** One is picked per section. The first in the list always opens. */
  leads: Lead[];
  bass: 'two' | 'walk' | 'tiptoe' | 'piston' | 'long' | 'tuba' | 'five' | 'build';
  comp: 'chop' | 'pad' | 'stab' | 'falling' | 'band' | 'five' | 'sneak' | 'build';
  perc: 'brush' | 'light' | 'tiptoe' | 'clank' | 'march' | 'air' | 'five' | 'full' | 'none' | 'build';
  /** Play the missing notes. */
  pairs?: boolean;
  harmony?: boolean;
  counter?: boolean;
  /** 0..1, how much the tune is allowed to wander. */
  vary: number;
  /** Octaves added to the lead. */
  octave?: number;
  /** Pick up where it left off when the scene comes back. */
  resume?: boolean;
}

export const ARRANGEMENTS: Record<Scene, Arrangement> = {
  title: { bpm: 100, beats: 4, swing: 0.15, tonic: 65, mode: 'major', gain: 1, form: ['A1', 'A2', 'B', 'A2'], leads: ['whistle', 'organ', 'pluck'], bass: 'two', comp: 'chop', perc: 'brush', vary: 0.4 },
  shelf: { bpm: 92, beats: 4, swing: 0.16, tonic: 65, mode: 'major', gain: 0.8, form: ['A1', 'B', 'A2', 'B', 'A2'], leads: ['pluck', 'whistle', 'rest', 'organ', 'rest'], bass: 'two', comp: 'chop', perc: 'light', vary: 1, resume: true },
  table: { bpm: 84, beats: 4, swing: 0.17, tonic: 62, mode: 'dorian', gain: 0.9, form: ['A1', 'A2', 'B', 'A2'], leads: ['low', 'pluck', 'rest', 'low'], bass: 'tiptoe', comp: 'sneak', perc: 'tiptoe', vary: 0.8, resume: true },
  reel: { bpm: 126, beats: 4, swing: 0, tonic: 65, mode: 'major', gain: 0.9, form: ['A1'], leads: ['pluck'], bass: 'build', comp: 'build', perc: 'build', vary: 0.2 },
  machine: { bpm: 108, beats: 4, swing: 0, tonic: 60, mode: 'dorian', gain: 0.8, form: ['A1', 'A2', 'B', 'A2'], leads: ['low', 'rest', 'organ', 'pluck'], bass: 'piston', comp: 'stab', perc: 'clank', vary: 0.7, resume: true },
  idea: { bpm: 66, beats: 4, swing: 0.08, tonic: 68, mode: 'major', gain: 0.9, form: ['B', 'A2'], leads: ['box', 'whistle'], bass: 'long', comp: 'falling', perc: 'air', vary: 0.6 },
  season: { bpm: 90, beats: 4, swing: 0, tonic: 58, mode: 'major', gain: 0.8, form: ['A1', 'A2', 'B', 'A2'], leads: ['organ', 'low', 'whistle'], bass: 'tuba', comp: 'band', perc: 'march', harmony: true, vary: 0.4, octave: 1, resume: true },
  pity: { bpm: 58, beats: 4, swing: 0.1, tonic: 62, mode: 'minor', gain: 1, form: ['B', 'A2'], leads: ['whistle', 'box'], bass: 'long', comp: 'pad', perc: 'none', vary: 0.3 },
  ending: { bpm: 96, beats: 4, swing: 0.15, tonic: 65, mode: 'major', gain: 1, form: ['A1', 'A2', 'B', 'A2'], leads: ['whistle', 'organ', 'whistle'], bass: 'walk', comp: 'band', perc: 'full', pairs: true, harmony: true, counter: true, vary: 0 },
  credits: { bpm: 116, beats: 4, swing: 0.16, tonic: 67, mode: 'major', gain: 0.95, form: ['A1', 'A2', 'B', 'A2'], leads: ['organ', 'pluck', 'whistle', 'box'], bass: 'walk', comp: 'chop', perc: 'full', pairs: true, counter: true, vary: 0.3 },
  // A glove has five fingers, so a bar has five beats.
  gloves: { bpm: 138, beats: 5, swing: 0.1, tonic: 63, mode: 'major', gain: 0.85, form: ['A1', 'B', 'A2', 'B', 'A2'], leads: ['organ', 'pluck', 'rest', 'whistle', 'box'], bass: 'five', comp: 'five', perc: 'five', vary: 1, resume: true },
};

// ---------------------------------------------------------------- chance and time

export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const mix = (a: number, b: number): number => Math.imul((a ^ 0x9e3779b9) + b * 0x85ebca6b, 0xc2b2ae35) >>> 0;

export const barSeconds = (s: Scene): number => (60 / ARRANGEMENTS[s].bpm) * ARRANGEMENTS[s].beats;
export const formBars = (s: Scene): number => ARRANGEMENTS[s].form.length * 8;

/** Moves a straight beat onto the shuffle. On-beats never move. */
export function swung(beat: number, swing: number): number {
  const b = Math.floor(beat), f = beat - b;
  return b + (f <= 0.5 ? f * (1 + 2 * swing) : 0.5 + swing + (f - 0.5) * (1 - 2 * swing));
}

/** The first line of a grid at or after `t`. */
export function nextLine(origin: number, step: number, t: number): number {
  if (t <= origin) return origin;
  return origin + Math.ceil((t - origin) / step - 1e-6) * step;
}

/** Bar to come back in on: the start of the section after the one that was interrupted. */
export const resumeBar = (s: Scene, bar: number): number => (ARRANGEMENTS[s].resume ? Math.ceil(bar / 8) * 8 : 0);

export function leadFor(scene: Scene, bar: number, seed: number): Lead {
  const a = ARRANGEMENTS[scene], section = Math.floor(bar / 8);
  if (section < a.leads.length) return a.leads[section]!;
  const pick = (s: number): number => Math.floor(rng(mix(seed, s))() * a.leads.length);
  const now = a.leads[pick(section)]!;
  // Never two quiet sections in a row.
  return now === 'rest' && leadFor(scene, bar - 8, seed) === 'rest' ? a.leads[0]! : now;
}

// ---------------------------------------------------------------- writing a bar

/** Puts a pitch into the octave that starts at `low`. */
const into = (midi: number, low: number): number => low + ((((midi - low) % 12) + 12) % 12);

/** How far the dream has sunk, in semitones. Wraps after six steps, hidden by the falling arpeggio. */
export const dreamDrop = (bar: number, depth: number): number => 0 - 2 * ((Math.floor(bar / 8) + Math.max(0, Math.floor(depth))) % 6);

export function composeBar(scene: Scene, bar: number, seed: number, depth = 0): Ev[] {
  const a = ARRANGEMENTS[scene];
  if (scene === 'reel') return reelBar(a, bar, seed);
  const r = rng(mix(seed + 17, bar));
  const section = SECTIONS[a.form[Math.floor(bar / 8) % a.form.length]!] as Bar[];
  const src = section[bar % 8]!;
  const inSection = bar % 8;
  const tonic = a.tonic + (scene === 'idea' ? dreamDrop(bar, depth) : 0);
  const out: Ev[] = [];
  const add = (inst: Inst, role: Role, beat: number, len: number, midi: number, vel: number, pan = 0): void => {
    out.push({ inst, role, beat: swung(beat, a.swing), len, midi, vel: vel * (0.92 + r() * 0.16), pan });
  };
  const tones = (ch: Chord): number[] => chordTones(ch, a.mode).map((t) => tonic + t);

  // ---- tune
  const lead = leadFor(scene, bar, seed);
  if (lead !== 'rest') {
    const oct = 12 * (a.octave ?? 0) + (lead === 'low' ? -12 : lead === 'box' ? 12 : 0);
    for (const m of src.notes) {
      if (m.pair && !a.pairs) continue;
      const midi = tonic + oct + melodyPitch(m, chordAt(src, m.at), a.mode);
      const strong = m.at % 1 === 0;
      if (!strong && !m.pair && r() < 0.1 * a.vary) continue;
      // In five, the second half of the bar leans back by a beat's worth of air.
      const at = m.at + (a.beats === 5 && m.at >= 3 ? 0.5 : 0);
      if (strong && !m.pair && !m.acc && lead !== 'low' && r() < 0.13 * a.vary) {
        const below = tonic + oct + degree(m.d - 1, a.mode);
        if (at > 0) add(lead, 'lead', at - 0.16, 0.14, below, 0.45);
      }
      add(lead, m.pair ? 'pair' : 'lead', at, m.len * (lead === 'pluck' ? 1 : 0.95), midi, m.pair ? 0.85 : strong ? 0.95 : 0.75);
      if (a.harmony && strong && !m.pair) {
        // The nearest chord tone at least a third below.
        const t = tones(chordAt(src, m.at)).map((x) => into(x, midi - 14)).filter((x) => midi - x >= 3).sort((x, y) => y - x)[0];
        if (t !== undefined) add('organ', 'harmony', at, m.len * 0.9, t, 0.4, 0.25);
      }
    }
  } else if (r() < 0.75) {
    // Nobody has the tune, so the plucks think out loud.
    const t = tones(src.chords[0]).map((x) => into(x, 69));
    const k = Math.floor(r() * 3);
    for (const [i, b] of ([[0.5, 1, 2.5], [1, 1.5, 3], [0, 2.5, 3]][k]!).entries()) add('pluck', 'comp', b, 0.6, t[(i + k) % t.length]!, 0.5, -0.2);
  }
  if (a.counter && src.chords.length === 1) {
    const t = tones(src.chords[0]);
    add('organ', 'counter', 0, 1.9, into(t[1]!, 65), 0.32, -0.3);
    add('organ', 'counter', 2, 1.8, into(t[t.length - 1]!, 65), 0.3, -0.3);
  }

  // ---- bass
  const low = 36;
  const rootOf = (ch: Chord): number => into(tones(ch)[0]!, low - 2);
  const fifthOf = (ch: Chord): number => into(tones(ch)[2]!, low - 2);
  const c0 = src.chords[0], c1 = chordAt(src, 2);
  switch (a.bass) {
    case 'two':
      add('bass', 'bass', 0, 1.3, rootOf(c0), 0.95);
      add('bass', 'bass', 2, 1.1, c1 === c0 ? fifthOf(c0) : rootOf(c1), 0.8);
      if (r() < 0.35) add('bass', 'bass', 3.5, 0.4, into(tones(c1)[1]!, low - 2), 0.55);
      break;
    case 'walk': {
      const t0 = tones(c0).map((x) => into(x, low - 2));
      const t1 = tones(c1).map((x) => into(x, low - 2));
      add('bass', 'bass', 0, 0.95, t0[0]!, 0.95);
      add('bass', 'bass', 1, 0.9, t0[1]!, 0.7);
      add('bass', 'bass', 2, 0.95, c1 === c0 ? t0[2]! : t1[0]!, 0.85);
      add('bass', 'bass', 3, 0.85, c1 === c0 ? t0[r() < 0.5 ? 1 : 2]! : t1[1]!, 0.7);
      break;
    }
    case 'tiptoe':
      add('bass', 'bass', 0, 0.4, rootOf(c0), 0.95);
      add('bass', 'bass', 1.5, 0.3, fifthOf(c0), 0.6);
      add('bass', 'bass', 2, 0.4, rootOf(c1) + (r() < 0.3 ? 12 : 0), 0.75);
      if (inSection % 2 === 1) add('bass', 'bass', 3.5, 0.3, into(tones(c1)[1]!, low - 2), 0.6);
      break;
    case 'piston':
      for (const [b, v] of [[0, 1], [0.75, 0.6], [2, 0.85], [2.75, 0.6]] as const) add('bass', 'bass', b, 0.5, b < 2 ? rootOf(c0) : b === 2 ? rootOf(c1) : fifthOf(c1), v);
      break;
    case 'long':
      add('bass', 'bass', 0, 3.2, rootOf(c0), 0.8);
      if (c1 !== c0) add('bass', 'bass', 2, 1.8, rootOf(c1), 0.7);
      break;
    case 'tuba':
      add('tuba', 'bass', 0, 0.7, rootOf(c0), 0.95);
      add('tuba', 'bass', 2, 0.7, c1 === c0 ? fifthOf(c0) : rootOf(c1), 0.85);
      if (inSection === 7) add('tuba', 'bass', 3, 0.5, rootOf(c1) + 2, 0.7);
      break;
    case 'five':
      add('bass', 'bass', 0, 1.2, rootOf(c0), 0.95);
      add('bass', 'bass', 2, 0.8, c1 === c0 ? into(tones(c0)[1]!, low - 2) : rootOf(c1), 0.65);
      add('bass', 'bass', 3, 1.1, fifthOf(c1), 0.85);
      if (r() < 0.4) add('bass', 'bass', 4.5, 0.4, into(tones(c1)[1]!, low - 2), 0.5);
      break;
  }

  // ---- chords
  const voiced = (ch: Chord): number[] => tones(ch).slice(ch.seventh ? 1 : 0).map((x) => into(x, 55));
  switch (a.comp) {
    case 'chop':
      for (const b of [1, 3]) for (const [i, m] of voiced(b < 2 ? c0 : c1).entries()) add('pluck', 'comp', b + i * 0.03, 0.5, m, 0.4, -0.3);
      if (bar >= 8 && lead !== 'organ') for (const m of voiced(c0).slice(0, 2)) add('organ', 'comp', 0, src.chords.length === 2 ? 1.8 : 3.6, m, 0.17, 0.3);
      break;
    case 'pad':
      for (const m of voiced(c0)) add('organ', 'comp', 0, src.chords.length === 2 ? 1.95 : 3.8, m, 0.3, 0.15);
      if (c1 !== c0) for (const m of voiced(c1)) add('organ', 'comp', 2, 1.8, m, 0.3, 0.15);
      break;
    case 'stab':
      for (const b of r() < 0.5 ? [1.5, 3.5] : [1.5, 2.5]) for (const m of voiced(b < 2 ? c0 : c1)) add('organ', 'comp', b, 0.28, m, 0.32, 0.25);
      break;
    case 'sneak':
      if (r() < 0.7) for (const m of voiced(c1).slice(0, 2)) add('pluck', 'comp', 2.5, 0.3, m, 0.4, -0.3);
      if (inSection % 4 === 3) for (const m of voiced(c0)) add('organ', 'comp', 3, 0.3, m, 0.28, 0.3);
      break;
    case 'falling': {
      const t = tones(c0).map((x) => into(x, 72));
      const ladder = [...t.map((x) => x + 12), ...t].sort((x, y) => y - x);
      for (let i = 0; i < 6; i++) add('box', 'comp', i * 0.5 + 0.5, 1, ladder[i % ladder.length]!, 0.34 - i * 0.03, i % 2 ? 0.4 : -0.4);
      for (const m of voiced(c0).slice(0, 2)) add('organ', 'comp', 0, 3.9, m, 0.18, 0);
      break;
    }
    case 'band':
      for (const b of [1, 3]) for (const m of voiced(b < 2 ? c0 : c1)) add('organ', 'comp', b, 0.35, m, 0.22, 0.3);
      for (const b of [1, 3]) for (const [i, m] of voiced(b < 2 ? c0 : c1).entries()) add('pluck', 'comp', b + i * 0.03, 0.4, m, 0.3, -0.35);
      break;
    case 'five':
      for (const b of [1, 2, 4]) for (const [i, m] of voiced(b < 2 ? c0 : c1).entries()) if (b !== 2 || i === 0) add('pluck', 'comp', b + i * 0.03, 0.5, m, 0.38, -0.3);
      break;
    case 'build':
      break;
  }

  // ---- paper and cardboard
  const perc = (inst: Inst, beat: number, vel: number, pan = 0, pitch = 60): void => add(inst, 'perc', beat, 0.3, pitch, vel, pan);
  const fill = inSection === 7;
  switch (a.perc) {
    case 'brush':
    case 'full':
      perc('thump', 0, 0.7);
      perc('thump', 2, 0.45);
      for (const b of [1, 3]) perc('brush', b, 0.7, 0.2);
      for (const b of [0.5, 1.5, 2.5, 3.5]) if (r() < 0.8) perc('tick', b, 0.35, -0.3);
      if (a.perc === 'full') { for (const b of [1, 3]) perc('snare', b, 0.45, 0.1); if (inSection === 0) perc('puff', 0, 0.7); }
      if (fill) for (const b of [2.5, 3, 3.5]) perc('snare', b, 0.4 + b * 0.05, 0.1);
      break;
    case 'light':
      perc('thump', 0, 0.45);
      for (const b of [1, 3]) if (r() < 0.9) perc('brush', b, 0.45, 0.2);
      if (r() < 0.4) perc('tick', r() < 0.5 ? 1.5 : 3.5, 0.3, -0.3);
      break;
    case 'tiptoe':
      for (const b of [1, 3]) perc('tick', b, 0.45, b === 1 ? -0.4 : 0.4);
      if (inSection % 4 === 1) { perc('tick', 3.5, 0.3, 0.4); perc('thump', 3.75, 0.25, 0.4); }
      break;
    case 'clank':
      perc('thump', 0, 0.8); perc('thump', 2, 0.65);
      perc('clank', 1, 0.45, 0.35, 57); perc('clank', 3, 0.5, 0.35, 60);
      perc('puff', 3.5, 0.3, -0.4);
      if (r() < 0.45) perc('clank', r() < 0.5 ? 2.75 : 1.75, 0.3, -0.35, 67);
      if (fill) for (const b of [2, 2.5, 3.5]) perc('clank', b, 0.35, 0, 64 - b * 2);
      break;
    case 'march':
      perc('thump', 0, 0.8); perc('thump', 2, 0.65);
      for (const [b, v] of [[1, 0.6], [1.75, 0.3], [3, 0.6]] as const) perc('snare', b, v, 0.15);
      if (fill) for (const b of [3.25, 3.5, 3.75]) perc('snare', b, 0.45, 0.15);
      if (r() < 0.7) perc('drip', Math.floor(r() * 8) / 2, 0.45, r() * 1.2 - 0.6, 74 + Math.floor(r() * 8));
      if (inSection === 0) perc('puff', 0, 0.6);
      break;
    case 'air':
      if (inSection % 2 === 0) perc('puff', 0, 0.3, r() - 0.5);
      if (r() < 0.4) perc('drip', 2 + Math.floor(r() * 4) / 2, 0.22, r() - 0.5, 70);
      break;
    case 'five':
      perc('thump', 0, 0.6); perc('thump', 3, 0.45);
      for (const b of [1, 2, 4]) if (r() < 0.9) perc('brush', b, b === 4 ? 0.55 : 0.4, 0.2);
      for (const b of [0.5, 2.5, 3.5]) if (r() < 0.6) perc('tick', b, 0.3, -0.3);
      break;
    case 'none':
    case 'build':
      break;
  }
  return out.filter((e) => e.beat < a.beats).sort((x, y) => x.beat - y.beat);
}

/** The reel: the head of the tune climbs a step a bar over a bass note that refuses to move, and more paper joins in. */
function reelBar(a: Arrangement, bar: number, seed: number): Ev[] {
  const r = rng(mix(seed + 5, bar));
  const out: Ev[] = [];
  const heat = Math.min(1, bar / 7);
  const step = bar < 8 ? bar : 4 + (bar % 4);
  const add = (inst: Inst, role: Role, beat: number, len: number, midi: number, vel: number, pan = 0): void => {
    out.push({ inst, role, beat, len, midi, vel: vel * (0.92 + r() * 0.16), pan });
  };
  const pedal = a.tonic - 29; // the dominant, low
  for (let i = 0; i < 8; i++) add('bass', 'bass', i / 2, 0.35, pedal + (i % 4 === 3 ? 12 : 0), i % 2 ? 0.45 : 0.75);
  const at = (d: number): number => a.tonic + degree(d, a.mode);
  for (const [b, d] of [[0, 4], [1, 2], [1.5, 4], [2, 7]] as const) add('pluck', 'lead', b, 0.5, at(d + step - 2), 0.85);
  if (bar >= 1) for (const d of [0, 2, 4]) for (let b = 0; b < 4; b += bar >= 3 ? 0.5 : 1) add('organ', 'comp', b, 0.3, at(d + step - 7), 0.14 + heat * 0.1, 0.2);
  if (bar >= 4) add('whistle', 'counter', 0, 3.6, at(step + 4), 0.3 + heat * 0.15);
  add('thump', 'perc', 0, 0.3, 60, 0.7);
  add('thump', 'perc', 2, 0.3, 60, 0.5 + heat * 0.2);
  const every = bar < 2 ? 1 : bar < 5 ? 0.5 : 0.25;
  for (let b = 0; b < 4; b += every) add('brush', 'perc', b, 0.2, 64, (b % 1 === 0 ? 0.35 : 0.2) + heat * 0.15, b % 1 ? 0.3 : -0.2);
  return out.sort((x, y) => x.beat - y.beat);
}
