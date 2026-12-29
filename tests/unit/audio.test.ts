import { afterEach, describe, expect, it, vi } from 'vitest';
import { ARRANGEMENTS, composeBar, dreamDrop, formBars, leadFor, nextLine, resumeBar, swung, type Scene } from '../../src/audio/arrange';
import { Engine } from '../../src/audio/engine';
import { TOOTS } from '../../src/audio/fanfare';
import { material, pluckString, type Material } from '../../src/audio/materials';
import { MUMBLE_MAX, countSyllables, planMumble } from '../../src/audio/mumble';
import { SFX_NAMES } from '../../src/audio/names';
import { SFX } from '../../src/audio/sfx';
import { MODES, SECTIONS, chordAt, chordTones, melodyPitch, type Bar } from '../../src/audio/theme';

const scenes = Object.keys(ARRANGEMENTS) as Scene[];
const bars: [string, Bar][] = Object.entries(SECTIONS).flatMap(([k, s]) => (s as Bar[]).map((b, i): [string, Bar] => [`${k}${i + 1}`, b]));

// ---------------------------------------------------------------- a pretend AudioContext that counts

class FakeParam {
  value = 0;
  private check(...n: number[]): void { for (const x of n) if (!Number.isFinite(x) || x < 0 && n.indexOf(x) === 1) throw new Error(`bad automation ${n}`); }
  setValueAtTime(v: number, t: number): this { this.check(v, t); return this; }
  linearRampToValueAtTime(v: number, t: number): this { this.check(v, t); return this; }
  exponentialRampToValueAtTime(v: number, t: number): this { this.check(v, t); if (v <= 0) throw new Error('exponential ramp to zero'); return this; }
  setTargetAtTime(v: number, t: number): this { this.check(v, t); return this; }
  cancelScheduledValues(): this { return this; }
}
class FakeContext {
  currentTime = 0;
  sampleRate = 8000;
  destination = {};
  connected = new Set<object>();
  running = new Map<{ onended: (() => void) | null }, number>();
  private node(extra: object = {}): any {
    const me: any = {
      gain: new FakeParam(), frequency: new FakeParam(), detune: new FakeParam(), Q: new FakeParam(), pan: new FakeParam(), playbackRate: new FakeParam(), onended: null,
      connect: (to: any) => { this.connected.add(me); return to; },
      disconnect: () => { this.connected.delete(me); },
      setPeriodicWave: () => undefined,
      start: (t = 0) => { if (t < this.currentTime - 1e-9) throw new Error('started in the past'); this.running.set(me, Infinity); },
      stop: (t = 0) => { if (this.running.has(me)) this.running.set(me, t); },
      ...extra,
    };
    return me;
  }
  createGain = (): any => this.node(); createOscillator = (): any => this.node(); createBufferSource = (): any => this.node();
  createBiquadFilter = (): any => this.node(); createStereoPanner = (): any => this.node(); createWaveShaper = (): any => this.node(); createConvolver = (): any => this.node();
  createPeriodicWave = (): object => ({});
  createBuffer = (_: number, n: number, sr: number): any => { const d = new Float32Array(n); return { duration: n / sr, getChannelData: () => d }; };
  advance(to: number, each: () => void): void {
    while (this.currentTime < to) {
      this.currentTime = Math.min(to, this.currentTime + 0.1);
      for (const [n, end] of [...this.running]) if (end <= this.currentTime) { this.running.delete(n); n.onended?.(); }
      each();
    }
  }
}
const setup = () => {
  const ctx = new FakeContext(), engine = new Engine(ctx as unknown as BaseAudioContext, { seed: 3 });
  engine.setVolumes({ music: 1, sfx: 1, voice: 1, muted: false }, true);
  return { ctx, engine, idle: ctx.connected.size, run: (secs: number) => ctx.advance(ctx.currentTime + secs, () => engine.tick()) };
};

describe('the theme', () => {
  it('has an A and a B part, at least 16 bars', () => {
    expect(bars.length).toBeGreaterThanOrEqual(16);
    expect(new Set(ARRANGEMENTS.title.form)).toEqual(new Set(['A1', 'A2', 'B']));
  });
  it('is in key, except where the chord bends it', () => {
    for (const mode of ['major', 'dorian', 'minor'] as const) for (const [name, b] of bars) for (const m of b.notes) {
      const c = chordAt(b, m.at), p = melodyPitch(m, c, mode), pc = ((p % 12) + 12) % 12;
      const inKey = MODES[mode].includes(pc), inChord = chordTones(c, mode).some((t) => (t - p) % 12 === 0);
      expect(inKey || inChord, `${name} beat ${m.at} ${mode}`).toBe(true);
    }
  });
  it('lands on the chord at the start of nearly every bar', () => {
    const good = bars.filter(([, b]) => chordTones(b.chords[0], 'major').some((t) => (t - melodyPitch(b.notes[0]!, b.chords[0], 'major')) % 12 === 0));
    expect(good.length / bars.length).toBeGreaterThan(0.9);
  });
  it('never overlaps itself or leaves the bar', () => {
    for (const [name, b] of bars) for (const [i, m] of b.notes.entries()) expect(m.at + m.len, name).toBeLessThanOrEqual(b.notes[i + 1]?.at ?? 4);
  });
  it('writes each missing note as a twin of the one before', () => {
    let pairs = 0;
    for (const [, b] of bars) for (const [i, m] of b.notes.entries()) if (m.pair) { pairs++; expect(m.d).toBe(b.notes[i - 1]!.d); }
    expect(pairs).toBeGreaterThan(8);
  });
});

describe('arrangements', () => {
  it('give the same bar for the same seed, and vary with the seed', () => {
    expect(composeBar('shelf', 9, 4)).toEqual(composeBar('shelf', 9, 4));
    const all = (seed: number) => JSON.stringify(Array.from({ length: 40 }, (_, i) => composeBar('shelf', i, seed)));
    expect(all(1)).not.toBe(all(2));
  });
  it.each(scenes)('%s: every bar has sane notes', (scene) => {
    const a = ARRANGEMENTS[scene];
    for (let bar = 0; bar < 96; bar++) {
      const ev = composeBar(scene, bar, 11);
      expect(ev.length).toBeGreaterThan(1);
      expect(ev.length).toBeLessThan(75);
      for (const e of ev) {
        expect(e.beat).toBeGreaterThanOrEqual(0); expect(e.beat).toBeLessThan(a.beats);
        expect(e.midi).toBeGreaterThan(24); expect(e.midi).toBeLessThan(110);
        expect(e.vel).toBeGreaterThan(0); expect(e.vel).toBeLessThan(1.2); expect(e.len).toBeGreaterThan(0); expect(Math.abs(e.pan)).toBeLessThanOrEqual(1);
      }
    }
  });
  it('saves the missing notes for the ending and the credits', () => {
    const has = (s: Scene) => Array.from({ length: formBars(s) }, (_, b) => composeBar(s, b, 1)).flat().some((e) => e.role === 'pair');
    expect(scenes.filter(has).sort()).toEqual(['credits', 'ending']);
  });
  it('gives gloves five beats, and a different key from the socks', () => {
    expect(ARRANGEMENTS.gloves.beats).toBe(5);
    expect(ARRANGEMENTS.gloves.tonic % 12).not.toBe(ARRANGEMENTS.title.tonic % 12);
  });
  it('sinks as the idea goes deeper', () => {
    expect(dreamDrop(0, 0)).toBe(0); expect(dreamDrop(0, 3)).toBe(-6); expect(dreamDrop(8, 0)).toBe(-2); expect(dreamDrop(80, 10)).toBeGreaterThanOrEqual(-10);
  });
  it('never leaves the shelf without a tune for two sections running', () => {
    for (let seed = 0; seed < 20; seed++) for (let s = 6; s < 60; s++) expect(leadFor('shelf', s * 8, seed) === 'rest' && leadFor('shelf', s * 8 - 8, seed) === 'rest').toBe(false);
  });
});

describe('timing', () => {
  it('swings the off-beat only', () => {
    expect(swung(2, 0.16)).toBe(2); expect(swung(2.5, 0.16)).toBeCloseTo(2.66); expect(swung(1.5, 0)).toBe(1.5);
    let last = -1; for (let b = 0; b < 4; b += 0.05) { const s = swung(b, 0.17); expect(s).toBeGreaterThan(last); last = s; }
  });
  it('finds the next line on a grid', () => {
    expect(nextLine(1, 2, 0)).toBe(1); expect(nextLine(1, 2, 1)).toBe(1); expect(nextLine(1, 2, 1.1)).toBe(3); expect(nextLine(1, 2, 3)).toBeCloseTo(3);
  });
  it('comes back at the start of a section', () => {
    expect(resumeBar('shelf', 3)).toBe(8); expect(resumeBar('shelf', 8)).toBe(8); expect(resumeBar('title', 12)).toBe(0);
  });
});

describe('mumbling', () => {
  it('counts syllables', () => {
    for (const [w, n] of [['sock', 1], ['the', 1], ['little', 2], ['nice', 1], ['raccoon', 2], ['cardboard box', 3], ['silly', 2], ['yes', 1], ['hmm', 1], ['', 0], ['...', 0]] as const) expect(countSyllables(w), w).toBe(n);
  });
  it('makes one noise per syllable, in order', () => {
    const p = planMumble('It is a left sock.', 'meh');
    expect(p).toHaveLength(5);
    for (const [i, s] of p.entries()) if (i) expect(s.at).toBeGreaterThanOrEqual(p[i - 1]!.at + p[i - 1]!.dur);
  });
  it('stops within its limit however long the line is', () => {
    for (const mood of ['meh', 'happy', 'wow', 'sulk', 'burp', 'suspicious', 'sleepy', 'tender'] as const) for (const who of ['dennis', 'raccoon'] as const) {
      const last = planMumble('Another regrettable sock appears. '.repeat(20), mood, who).at(-1)!;
      expect(last.at + last.dur).toBeLessThanOrEqual(MUMBLE_MAX);
    }
  });
  it('is higher when amazed than when sulking, and asks questions upwards', () => {
    const mean = (m: 'wow' | 'sulk') => { const p = planMumble('one more left sock then', m); return p.reduce((a, s) => a + s.hz, 0) / p.length; };
    expect(mean('wow')).toBeGreaterThan(mean('sulk') * 1.2);
    const ask = planMumble('Socks?').at(-1)!, tell = planMumble('Socks.').at(-1)!;
    expect(ask.toHz).toBeGreaterThan(ask.hz); expect(tell.toHz).toBeLessThan(tell.hz);
  });
});

describe('materials', () => {
  it.each(['noise', 'thump', 'flap', 'crinkle', 'rustle', 'tin', 'tock', 'cloth', 'room'] as Material[])('%s is clean', (name) => {
    const x = material(name, 22050);
    let peak = 0, sum = 0;
    for (const v of x) { peak = Math.max(peak, Math.abs(v)); sum += v; }
    expect(Number.isFinite(sum)).toBe(true); expect(peak).toBeGreaterThan(0.05); expect(peak).toBeLessThanOrEqual(1.001); expect(Math.abs(sum / x.length)).toBeLessThan(0.02);
  });
  it('tunes its strings', () => {
    for (const m of [40, 60, 84]) { const s = pluckString(44100, m); expect(Math.abs(12 * Math.log2(s.hz / (440 * 2 ** ((m - 69) / 12))))).toBeLessThan(0.5); }
  });
});

describe('the engine', () => {
  it('has a recipe for every name, five or more toots, and cleans up after all of them', () => {
    const { ctx, engine, idle, run } = setup();
    expect(Object.keys(SFX).sort()).toEqual([...SFX_NAMES].sort());
    expect(TOOTS.length).toBeGreaterThanOrEqual(5);
    for (const n of SFX_NAMES) { engine.sfx(n, { pitch: 1.2, pan: 0.3 }); run(5); expect(engine.voices, n).toBe(0); expect(ctx.connected.size, n).toBe(idle); }
    for (let i = 0; i < TOOTS.length; i++) { engine.fanfare('sock', i); run(2); }
    for (const r of ['junk', 'slaps', 'ohno', 'mum'] as const) { engine.fanfare(r); run(8); }
    engine.mumble('Hello. I am a box.', 'happy'); engine.mumble('Oh.', 'sulk', 'raccoon'); run(4);
    expect(engine.voices).toBe(0); expect(ctx.connected.size).toBe(idle); expect(ctx.running.size).toBe(0);
  });
  it('limits voices when everything happens at once', () => {
    const { ctx, engine, idle, run } = setup();
    for (let i = 0; i < 400; i++) { engine.sfx(SFX_NAMES[i % SFX_NAMES.length]!); if (i % 9 === 0) { engine.fanfare('mum'); engine.mumble('again and again', 'wow'); } if (i % 4 === 0) run(0.02); expect(engine.voices).toBeLessThanOrEqual(20); }
    run(10);
    expect(ctx.connected.size).toBe(idle);
  });
  it('survives nonsense options', () => {
    const { engine, run } = setup();
    engine.sfx('tap', { pitch: NaN, pan: Infinity, delay: -4 }); engine.sfx('nope' as never); engine.fanfare('nope' as never); engine.music('nope' as never);
    engine.mumble('', 'meh'); engine.mumble('hm', 'nope' as never); engine.cutMusic(NaN); run(3);
    expect(engine.voices).toBe(0);
  });
  it('changes scene cleanly, however often it is asked', () => {
    const { ctx, engine, idle, run } = setup();
    for (let i = 0; i < 120; i++) { engine.music(scenes[(i * 7) % scenes.length]!); run([0.02, 0.4, 3][i % 3]!); }
    engine.music('none'); run(12);
    expect(engine.playing).toBe(false); expect(engine.voices).toBe(0); expect(ctx.connected.size).toBe(idle);
  });
  it('cuts the music dead, then waits to be asked', () => {
    const { engine, run } = setup();
    engine.music('reel'); run(5); expect(engine.voices).toBeGreaterThan(0);
    engine.cutMusic(3000); run(0.5); expect(engine.voices).toBe(0);
    engine.music('ending'); run(1.5); expect(engine.voices).toBe(0);
    run(2); expect(engine.voices).toBeGreaterThan(0);
  });
  it('carries on after a long sleep without a pile-up', () => {
    const { ctx, engine, run } = setup();
    engine.music('shelf'); run(4);
    ctx.advance(200, () => undefined);
    run(4); expect(engine.voices).toBeGreaterThan(0); expect(engine.voices).toBeLessThan(40);
  });
  it('writes no music while muted, and starts again after', () => {
    const { engine, run } = setup();
    const v = { music: 1, sfx: 1, voice: 1, muted: true };
    engine.setVolumes(v); engine.music('title'); engine.sfx('tap'); engine.fanfare('mum'); run(6); expect(engine.voices).toBe(0);
    engine.setVolumes({ ...v, muted: false }); run(3); expect(engine.voices).toBeGreaterThan(0);
  });
});

describe('audio, with no audio', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
  const everything = async () => {
    const { audio } = await import('../../src/audio/index');
    audio.sfx('tap'); audio.music('title'); audio.unlock(); audio.unlock();
    audio.setVolumes({ music: 1, sfx: 1, voice: 1, muted: false }); audio.music('shelf'); audio.sfx('flip', { pitch: 1.1, pan: -1, delay: 0.1 });
    for (const r of ['sock', 'junk', 'slaps', 'ohno', 'mum'] as const) audio.fanfare(r);
    audio.mumble('Hello.', 'happy', 'raccoon'); audio.cutMusic(500); audio.suspend(); audio.resume(); audio.music('none');
  };
  it('does nothing, quietly, outside a browser', async () => { await expect(everything()).resolves.toBeUndefined(); });
  it('does nothing in a browser without Web Audio', async () => { vi.stubGlobal('window', {}); await expect(everything()).resolves.toBeUndefined(); });
  it('gives up politely if the context will not open', async () => {
    vi.stubGlobal('window', { AudioContext: class { constructor() { throw new Error('no'); } }, addEventListener: () => undefined });
    await expect(everything()).resolves.toBeUndefined();
  });
});
