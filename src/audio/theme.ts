/**
 * The Mostly Socks theme, as data. Original, written for this game.
 *
 * The idea behind the tune: nearly every little phrase lands on a note and then leaves a hole where the
 * same note should have come again. One sock, no pair. Those missing notes are written down too (`pair: true`)
 * and stay silent for the whole game, until the ending plays them.
 */
export type ModeId = 'major' | 'minor' | 'dorian';
export const MODES: Record<ModeId, readonly number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
};

export interface Chord {
  /** Scale degree of the root, 0 = home. */
  d: number;
  /** Bends the third by a semitone. Only used in the major mode; minor modes have their own colours. */
  third?: 1 | -1;
  seventh?: boolean;
}
export interface MelNote { at: number; len: number; d: number; acc?: 1 | -1; pair?: boolean }
export interface Bar { chords: [Chord] | [Chord, Chord]; notes: MelNote[] }

const c = (d: number, seventh = false, third?: 1 | -1): Chord => (third ? { d, seventh, third } : { d, seventh });
const n = (at: number, len: number, d: number, acc?: 1 | -1): MelNote => (acc ? { at, len, d, acc } : { at, len, d });
const p = (d: number, at = 3): MelNote => ({ at, len: 0.8, d, pair: true });

const I = c(0), vi = c(5), IV = c(3), V7 = c(4, true), ii7 = c(1, true);
const VI7 = c(5, true, 1), III7 = c(2, true, 1), II7 = c(1, true, 1), iv = c(3, false, -1);

const head: Bar = { chords: [I], notes: [n(0, 0.9, 4), n(1, 0.45, 2), n(1.5, 0.45, 4), n(2, 0.8, 7), p(7)] };
const climb: Bar = { chords: [VI7], notes: [n(0, 0.9, 5), n(1, 0.45, 7, 1), n(1.5, 0.45, 5), n(2, 0.8, 9), p(9)] };
const tumble: Bar = { chords: [ii7, V7], notes: [n(0, 0.9, 8), n(1, 0.45, 7), n(1.5, 0.45, 5), n(2, 0.9, 6), n(3, 0.7, 4)] };

export const SECTIONS = {
  /** A, first time: ends with a question. */
  A1: [
    head,
    { chords: [vi], notes: [n(0, 0.9, 5), n(1, 0.45, 4), n(1.5, 0.45, 5), n(2, 0.8, 2), p(2)] },
    { chords: [IV], notes: [n(0, 0.45, 3), n(0.5, 0.45, 4), n(1, 0.9, 5), n(2, 0.9, 7), n(3, 0.8, 8)] },
    { chords: [V7], notes: [n(0, 1.4, 6), n(1.5, 0.45, 5), n(2, 0.8, 4), p(4)] },
    head,
    climb,
    tumble,
    { chords: [V7], notes: [n(0, 1.4, 1), n(1.5, 0.45, 3), n(2, 0.8, 4), p(4)] },
  ],
  /** A again, wandering further from home and then getting there. */
  A2: [
    head,
    { chords: [III7], notes: [n(0, 0.9, 6), n(1, 0.45, 4, 1), n(1.5, 0.45, 6), n(2, 0.8, 9), p(9)] },
    { chords: [vi], notes: [n(0, 0.9, 9), n(1, 0.45, 8), n(1.5, 0.45, 7), n(2, 0.8, 5), p(5)] },
    { chords: [IV, V7], notes: [n(0, 0.45, 3), n(0.5, 0.45, 5), n(1, 0.9, 7), n(2, 0.9, 8), n(3, 0.8, 6)] },
    head,
    climb,
    tumble,
    { chords: [I], notes: [n(0, 0.8, 7), n(1.5, 0.45, 4), n(2, 0.7, 0), p(0)] },
  ],
  /** B: the part that remembers something. Long notes, one borrowed chord. */
  B: [
    { chords: [IV], notes: [n(0, 1.4, 9), n(1.5, 0.45, 8), n(2, 0.9, 7), n(3, 0.9, 5)] },
    { chords: [iv], notes: [n(0, 1.9, 5, -1), n(2, 0.9, 7), n(3, 0.9, 8)] },
    { chords: [I], notes: [n(0, 1.4, 9), n(1.5, 0.45, 7), n(2, 1.8, 4)] },
    { chords: [VI7], notes: [n(0, 0.9, 5), n(1, 0.9, 7, 1), n(2, 1.8, 9)] },
    { chords: [ii7], notes: [n(0, 1.4, 8), n(1.5, 0.45, 7), n(2, 0.9, 5), n(3, 0.9, 3)] },
    { chords: [II7], notes: [n(0, 0.9, 3, 1), n(1, 0.9, 5), n(2, 1.8, 8)] },
    { chords: [V7], notes: [n(0, 0.9, 10), n(1, 0.45, 9), n(1.5, 0.45, 8), n(2, 0.9, 6), n(3, 0.9, 4)] },
    { chords: [V7], notes: [n(1, 0.45, 4), n(1.5, 0.45, 5), n(2, 0.9, 6), n(3, 0.7, 8)] },
  ],
} satisfies Record<string, Bar[]>;
export type SectionId = keyof typeof SECTIONS;

/** Semitones above the tonic for a scale degree. */
export function degree(d: number, mode: ModeId, acc = 0): number {
  const o = Math.floor(d / 7);
  return o * 12 + MODES[mode][d - o * 7]! + acc;
}

/** Semitones above the tonic for each chord tone: root, third, fifth and maybe seventh. */
export function chordTones(ch: Chord, mode: ModeId): number[] {
  const major = mode === 'major';
  const tones = [degree(ch.d, mode), degree(ch.d + 2, mode, major ? ch.third ?? 0 : 0), degree(ch.d + 4, mode)];
  if (!major && ch.d === 4) tones[1] = degree(6, mode, 1); // the dominant always leans home
  if (ch.seventh) tones.push(degree(ch.d + 6, mode));
  return tones;
}

/** Semitones above the tonic for a melody note, heard over `ch`. */
export function melodyPitch(m: MelNote, ch: Chord, mode: ModeId): number {
  if (mode === 'major') return degree(m.d, mode, m.acc ?? 0);
  return degree(m.d, mode, ch.d === 4 && ((m.d % 7) + 7) % 7 === 6 ? 1 : 0);
}

export const chordAt = (bar: Bar, beat: number): Chord => (bar.chords.length === 2 && beat >= 2 ? bar.chords[1]! : bar.chords[0]);
