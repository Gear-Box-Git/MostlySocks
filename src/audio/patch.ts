/** Small Web Audio helpers. A Patch is one sound: it owns its nodes, and takes them all away when its last source ends. */
import { material, pluckString, type Material } from './materials';

export const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

type Wave = 'reed' | 'low' | 'bass' | 'tuba' | 'box' | 'throat';
/** Strength of each harmonic. */
const WAVES: Record<Wave, number[]> = {
  reed: [1, 0.42, 0.55, 0.16, 0.24, 0.07, 0.08, 0.03],
  low: [1, 0.12, 0.62, 0.08, 0.34, 0.05, 0.14, 0.03, 0.06],
  bass: [1, 0.55, 0.24, 0.1, 0.05],
  tuba: [1, 0.75, 0.5, 0.3, 0.16, 0.08, 0.04],
  box: [1, 0, 0.05, 0.16, 0, 0.03],
  throat: Array.from({ length: 24 }, (_, i) => 1 / (i + 1) ** 0.9),
};

/** Everything a context needs once: buffers and waves, made on first use and shared. */
export class Kit {
  private bufs = new Map<string, AudioBuffer>();
  private waves = new Map<Wave, PeriodicWave>();
  private strings = new Map<number, { buf: AudioBuffer; hz: number }>();
  constructor(readonly ctx: BaseAudioContext) {}

  private toBuffer(x: Float32Array): AudioBuffer {
    const b = this.ctx.createBuffer(1, x.length, this.ctx.sampleRate);
    b.getChannelData(0).set(x);
    return b;
  }
  buffer(name: Material): AudioBuffer {
    let b = this.bufs.get(name);
    if (!b) this.bufs.set(name, (b = this.toBuffer(material(name, this.ctx.sampleRate))));
    return b;
  }
  wave(name: Wave): PeriodicWave {
    let w = this.waves.get(name);
    if (!w) {
      const im = new Float32Array([0, ...WAVES[name]]);
      this.waves.set(name, (w = this.ctx.createPeriodicWave(new Float32Array(im.length), im)));
    }
    return w;
  }
  /** One string is worked out for every four semitones and stretched to fit. */
  string(midi: number): { buf: AudioBuffer; rate: number } {
    const base = Math.min(96, Math.max(32, Math.round(midi / 4) * 4));
    let s = this.strings.get(base);
    if (!s) {
      const p = pluckString(this.ctx.sampleRate, base);
      this.strings.set(base, (s = { buf: this.toBuffer(p.data), hz: p.hz }));
    }
    return { buf: s.buf, rate: hz(midi) / s.hz };
  }
}

export interface ToneOpts {
  f: number; g: number; dur: number;
  /** Attack in seconds. */
  a?: number;
  /** Where the pitch goes by the end. */
  to?: number;
  /** Seconds the pitch takes to get there. */
  bend?: number;
  type?: OscillatorType; wave?: Wave; detune?: number;
  /** Hold level until `dur`, then let go over `rel`. Otherwise it dies away over `dur`. */
  rel?: number;
  vib?: { rate: number; cents: number; delay?: number };
  into?: AudioNode;
}
export interface NoiseOpts {
  dur: number; f: number; g: number; a?: number; to?: number; q?: number; type?: BiquadFilterType; rel?: number; from?: Material; rate?: number; into?: AudioNode;
}

export class Patch {
  readonly out: GainNode;
  /** When the last source stops. */
  end = 0;
  done = false;
  onDone: (() => void) | null = null;
  private nodes: AudioNode[] = [];
  private sources = new Set<AudioScheduledSourceNode>();

  constructor(readonly kit: Kit, dest: AudioNode, readonly gain = 1, pan = 0) {
    const ctx = kit.ctx;
    this.out = this.own(ctx.createGain());
    this.out.gain.value = gain;
    if (pan && typeof ctx.createStereoPanner === 'function') {
      const p = this.own(ctx.createStereoPanner());
      p.pan.value = Math.max(-1, Math.min(1, pan));
      this.out.connect(p).connect(dest);
    } else this.out.connect(dest);
  }

  own<T extends AudioNode>(node: T): T { this.nodes.push(node); return node; }

  private run(src: AudioScheduledSourceNode, t: number, stop: number, offset?: number): void {
    this.sources.add(src);
    this.own(src);
    src.onended = () => { this.sources.delete(src); if (this.sources.size === 0) this.dispose(); };
    if (offset !== undefined) (src as AudioBufferSourceNode).start(t, offset); else src.start(t);
    src.stop(stop);
    this.end = Math.max(this.end, stop);
  }

  /** Attack, then either a fade over `dur` or a hold and release. Returns the time it reaches zero. */
  private shape(p: AudioParam, t: number, g: number, a: number, dur: number, rel?: number): number {
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(g, t + a);
    if (rel !== undefined) {
      const off = Math.max(t + a, t + dur);
      p.setValueAtTime(g, off);
      p.linearRampToValueAtTime(g * 0.25, off + rel * 0.4);
      p.linearRampToValueAtTime(0, off + rel);
      return off + rel;
    }
    const e = Math.max(t + a + 0.01, t + dur);
    p.exponentialRampToValueAtTime(Math.max(1e-5, g * 0.002), e);
    p.linearRampToValueAtTime(0, e + 0.006);
    return e + 0.006;
  }

  tone(t: number, o: ToneOpts): OscillatorNode {
    const ctx = this.kit.ctx, osc = ctx.createOscillator(), amp = this.own(ctx.createGain());
    if (o.wave) osc.setPeriodicWave(this.kit.wave(o.wave)); else osc.type = o.type ?? 'sine';
    if (o.detune) osc.detune.value = o.detune;
    osc.frequency.setValueAtTime(Math.max(20, o.f), t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + (o.bend ?? o.dur));
    const end = this.shape(amp.gain, t, o.g, o.a ?? 0.004, o.dur, o.rel);
    osc.connect(amp).connect(o.into ?? this.out);
    if (o.vib) {
      const lfo = ctx.createOscillator(), depth = this.own(ctx.createGain());
      lfo.frequency.value = o.vib.rate;
      depth.gain.setValueAtTime(0, t);
      depth.gain.linearRampToValueAtTime(o.vib.cents, t + (o.vib.delay ?? 0.25));
      lfo.connect(depth).connect(osc.detune);
      this.run(lfo, t, end);
    }
    this.run(osc, t, end);
    return osc;
  }

  noise(t: number, o: NoiseOpts): void {
    const ctx = this.kit.ctx, src = ctx.createBufferSource(), f = this.own(ctx.createBiquadFilter()), amp = this.own(ctx.createGain());
    src.buffer = this.kit.buffer(o.from ?? 'noise');
    src.loop = true;
    if (o.rate) src.playbackRate.value = o.rate;
    f.type = o.type ?? 'bandpass';
    f.Q.value = o.q ?? 0.8;
    f.frequency.setValueAtTime(o.f, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + o.dur);
    const end = this.shape(amp.gain, t, o.g, o.a ?? 0.003, o.dur, o.rel);
    src.connect(f).connect(amp).connect(o.into ?? this.out);
    this.run(src, t, end, Math.random() * (src.buffer.duration - 0.05));
  }

  /** Something solid, once. `rate` makes it smaller or bigger; `cut` puts a cloth over it. */
  hit(t: number, what: Material, g: number, rate = 1, cut?: number): void {
    const ctx = this.kit.ctx, src = ctx.createBufferSource(), amp = this.own(ctx.createGain());
    src.buffer = this.kit.buffer(what);
    src.playbackRate.value = rate;
    amp.gain.value = g;
    if (cut) {
      const f = this.own(ctx.createBiquadFilter());
      f.type = 'lowpass'; f.frequency.value = cut; f.Q.value = 0.4;
      src.connect(f).connect(amp);
    } else src.connect(amp);
    amp.connect(this.out);
    this.run(src, t, t + src.buffer.duration / rate);
  }

  pluck(t: number, midi: number, g: number, len = 1): void {
    const ctx = this.kit.ctx, src = ctx.createBufferSource(), amp = this.own(ctx.createGain()), s = this.kit.string(midi);
    src.buffer = s.buf;
    src.playbackRate.value = s.rate;
    const natural = s.buf.duration / s.rate, hold = Math.min(natural, Math.max(0.06, len));
    amp.gain.setValueAtTime(g, t);
    amp.gain.setValueAtTime(g, t + hold * 0.8);
    amp.gain.linearRampToValueAtTime(0, t + hold);
    src.connect(amp).connect(this.out);
    this.run(src, t, t + hold);
  }

  reed(t: number, midi: number, dur: number, g: number, o: { wave?: Wave; to?: number; a?: number; scoop?: boolean; vib?: ToneOpts['vib'] } = {}): void {
    const f = hz(midi), wave = o.wave ?? 'reed';
    const base = { g: g * 0.5, dur, a: o.a ?? 0.03, rel: 0.09, wave, ...(o.vib ? { vib: o.vib } : {}) };
    const move = o.to !== undefined ? { to: hz(o.to), bend: dur } : o.scoop ? { to: f, bend: 0.06 } : {};
    const from = o.scoop ? f * 0.965 : f;
    this.tone(t, { ...base, f: from, detune: -6, ...move });
    this.tone(t, { ...base, f: from, detune: 7, ...move });
  }

  whistle(t: number, midi: number, dur: number, g: number, to?: number): void {
    const f = hz(midi);
    const o: ToneOpts = { f: to === undefined ? f * 0.975 : f, to: to === undefined ? f : hz(to), bend: to === undefined ? 0.07 : dur, g, dur, a: 0.045, rel: 0.12 };
    this.tone(t, dur > 0.35 ? { ...o, vib: { rate: 5.1, cents: 16, delay: Math.min(0.5, dur * 0.7) } } : o);
    this.noise(t, { f: f * 1.01, q: 9, g: g * 0.5, dur, a: 0.03, rel: 0.1 });
  }

  musicBox(t: number, midi: number, g: number, dur = 1.4): void {
    this.tone(t, { f: hz(midi), g, dur, a: 0.002, wave: 'box' });
    this.tone(t, { f: hz(midi) * 2.76, g: g * 0.12, dur: 0.09, a: 0.002 });
  }

  bass(t: number, midi: number, dur: number, g: number, wave: Wave = 'bass'): void {
    const f = hz(midi);
    const o: ToneOpts = { f: f * 1.03, to: f, bend: 0.04, g, dur: Math.max(0.16, dur), a: 0.008, wave };
    if (wave !== 'bass') { this.tone(t, { ...o, rel: 0.09 }); return; }
    // Plucked, so it is always dying away. Shorter notes are damped with the palm.
    this.tone(t, { ...o, g: g * 1.15, dur: Math.max(0.35, dur * 1.7) });
    this.hit(t, 'thump', g * 0.35, 1.25, 700);
  }

  /** Fade out quickly and let go. */
  stop(now: number, fade = 0.015): void {
    if (this.done) return;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setValueAtTime(this.gain, now);
    this.out.gain.linearRampToValueAtTime(0, now + fade);
    for (const s of this.sources) try { s.stop(now + fade + 0.005); } catch { /* already over */ }
  }

  /** Silence every source at `at` without a fade, for when something downstream is already doing the fading. */
  halt(at: number): void {
    for (const s of this.sources) try { s.stop(at); } catch { /* already over */ }
  }

  dispose(): void {
    if (this.done) return;
    this.done = true;
    for (const s of this.sources) { s.onended = null; try { s.stop(); } catch { /* never started */ } }
    this.sources.clear();
    for (const x of this.nodes) x.disconnect();
    this.nodes.length = 0;
    this.onDone?.();
  }
}
