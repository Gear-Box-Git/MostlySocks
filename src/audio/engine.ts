/**
 * The mixer and the band. Works on any BaseAudioContext, so the same code plays live and renders offline.
 * Nothing in here knows about the page: see index.ts for unlocking and visibility.
 */
import type { DennisMood } from '../core/types';
import { ARRANGEMENTS, barSeconds, composeBar, nextLine, resumeBar, type Ev, type Scene } from './arrange';
import { FANFARES, FANFARE_SECONDS, TOOTS } from './fanfare';
import { planMumble, speak, type Speaker } from './mumble';
import type { MusicScene, Rarity, SfxName } from './names';
import { Kit, Patch } from './patch';
import { SFX } from './sfx';

export interface SfxOpts {
  /** Frequency multiplier: 1 as written, 2 an octave up. */
  pitch?: number;
  /** -1 left to 1 right. */
  pan?: number;
  /** Seconds from now. */
  delay?: number;
}
export interface Volumes { music: number; sfx: number; voice: number; muted: boolean }

const LOOKAHEAD = 0.6;
const MAX_SFX = 18;
const MAX_SAME = 4;
const clamp = (v: number | undefined, lo: number, hi: number, or: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : or);

/** Trims, set by measuring every sound offline. */
const SFX_GAIN: Partial<Record<SfxName, number>> = { tap: 0.76, back: 0.87, refuse: 0.94, take: 0.82, shake: 1.1, sniff: 0.64, lick: 0.57, flap: 0.86, tongueOut: 0.59, reelTick: 0.88, reelCreep: 0.99, reelStop: 0.78, flip: 0.72, flipGlow: 0.67, slam: 0.68, sell: 0.49, sellLots: 0.49, keep: 0.52, favourite: 0.41, raccoon: 0.65, feed: 0.87, lever: 0.8, machineRun: 0.9, machineDing: 0.61, nestOpen: 0.63, nestSock: 0.82, meeting: 0.87, stamp: 0.74, upgrade: 0.55, setDone: 0.76, achievement: 0.43, level: 0.93, popup: 0.66, dodge: 0.66, poke: 0.93, pity: 0.63, turnAround: 0.77 };
const FANFARE_GAIN: Record<Rarity, number> = { sock: 0.54, junk: 0.54, slaps: 0.61, ohno: 0.52, mum: 0.55 };
const VOICE_GAIN: Record<Speaker, number> = { dennis: 0.8, raccoon: 0.7 };
const SCENE_GAIN: Partial<Record<Scene, number>> = { title: 0.75, shelf: 0.69, table: 0.85, reel: 0.73, machine: 0.82, idea: 0.57, season: 0.55, pity: 0.61, ending: 0.75, credits: 0.75, gloves: 0.83 };
/** Softer attacks may not repeat faster than this, in seconds. */
const GAP: Partial<Record<SfxName, number>> = { reelTick: 0.028, tap: 0.04 };

function play(kit: Kit, dest: AudioNode, e: Ev, t: number, beat: number): Patch {
  const p = new Patch(kit, dest, 1, e.pan), len = e.len * beat, v = e.vel;
  switch (e.inst) {
    case 'bass': p.bass(t, e.midi, len, v * 0.25); break;
    case 'tuba': p.bass(t, e.midi, len, v * 0.2, 'tuba'); break;
    case 'pluck': p.pluck(t, e.midi, v * 0.3, Math.max(0.25, len * 1.6)); break;
    case 'organ': p.reed(t, e.midi, len, v * 0.17, { scoop: e.role === 'lead' && len > 0.3 }); break;
    case 'low': p.reed(t, e.midi, len * 0.8, v * 0.24, { wave: 'low', scoop: true }); break;
    case 'whistle': p.whistle(t, e.midi, len, v * 0.13); break;
    case 'box': p.musicBox(t, e.midi, v * 0.14, Math.max(0.8, len * 1.6)); break;
    case 'brush': p.noise(t, { f: 2600, to: 1700, q: 0.6, g: v * 0.14, a: 0.018, dur: 0.13 }); break;
    case 'tick': p.hit(t, 'tock', v * 0.16, 1.15, 2600); break;
    case 'thump': p.hit(t, 'thump', v * 0.18, 0.9, 900); break;
    case 'snare': p.hit(t, 'flap', v * 0.24, 1.1); p.noise(t, { f: 1900, q: 0.6, g: v * 0.08, dur: 0.1 }); break;
    case 'clank': p.hit(t, 'tin', v * 0.26, 2 ** ((e.midi - 69) / 12), 1700); break;
    case 'drip': { const f = 440 * 2 ** ((e.midi - 69) / 12); p.tone(t, { f: f * 0.8, to: f * 1.5, bend: 0.04, g: v * 0.13, dur: 0.09 }); break; }
    case 'puff': p.noise(t, { f: 1500, to: 600, q: 0.4, g: v * 0.11, a: 0.03, dur: 0.8 }); break;
  }
  return p;
}

/** One scene being played. */
class Player {
  readonly out: GainNode;
  readonly beat: number;
  readonly bar: number;
  private queue: { t: number; e: Ev }[] = [];
  private live = new Set<Patch>();
  /** Start of the latest bar written, and its number. */
  mark: number;
  barNo: number;
  private next: number;
  dieAt = Infinity;

  constructor(private kit: Kit, dest: AudioNode, readonly scene: Scene, readonly startAt: number, private firstBar: number, private seed: number) {
    const a = ARRANGEMENTS[scene];
    this.beat = 60 / a.bpm;
    this.bar = barSeconds(scene);
    this.out = kit.ctx.createGain();
    this.out.gain.value = this.level;
    this.out.connect(dest);
    this.mark = this.next = startAt;
    this.barNo = firstBar;
  }
  get level(): number { return ARRANGEMENTS[this.scene].gain * (SCENE_GAIN[this.scene] ?? 1); }

  pump(now: number, until: number, depth: number): void {
    if (this.next < now - 0.05) { // timers were asleep, or the music was turned off: carry on from here
      this.next = now + 0.05;
      this.queue.length = 0;
    }
    while (this.next < Math.min(until, this.dieAt)) {
      this.mark = this.next;
      this.barNo = this.firstBar++;
      for (const e of composeBar(this.scene, this.barNo, this.seed, depth)) this.queue.push({ t: this.next + e.beat * this.beat, e });
      this.next += this.bar;
    }
    let i = 0;
    for (; i < this.queue.length; i++) {
      const { t, e } = this.queue[i]!;
      if (t >= until || t >= this.dieAt) break;
      if (t < now) continue;
      const p = play(this.kit, this.out, e, t, this.beat);
      this.live.add(p);
      p.onDone = () => this.live.delete(p);
    }
    if (i) this.queue.splice(0, i);
  }

  /** The first bar or beat line at or after `t`. */
  line(t: number, step: number): number {
    if (this.startAt >= t) return this.startAt;
    // `mark` may be up to a lookahead in the future.
    const origin = this.mark > t ? this.mark - Math.ceil((this.mark - t) / this.bar) * this.bar : this.mark;
    return nextLine(origin, step, t);
  }

  fadeFrom(t: number, secs: number): void {
    this.out.gain.setValueAtTime(this.level, t);
    this.out.gain.linearRampToValueAtTime(0, t + secs);
    this.dieAt = t + secs;
  }
  /** Only while the fade has not begun. */
  unfade(now: number): void {
    this.out.gain.cancelScheduledValues(now);
    this.dieAt = Infinity;
  }
  halt(at: number): void {
    this.dieAt = Math.min(this.dieAt, at);
    this.queue.length = 0;
    for (const p of this.live) p.halt(at);
  }
  dispose(): void {
    for (const p of [...this.live]) p.dispose();
    this.live.clear();
    this.out.disconnect();
  }
  get voices(): number { return this.live.size; }
}

export class Engine {
  readonly kit: Kit;
  private readonly fx: GainNode;
  private readonly band: GainNode;
  private readonly duckNode: GainNode;
  private readonly gate: GainNode;
  private readonly talk: GainNode;
  private volumes: Volumes = { music: 0.7, sfx: 0.8, voice: 0.8, muted: false };

  private wanted: MusicScene = 'none';
  private current: Player | null = null;
  /** The next scene, waiting for its bar line. */
  private pending: Player | null = null;
  private leaving: Player[] = [];
  private bars = new Map<Scene, number>();
  private quietUntil = 0;
  private depth = 0;
  private depthGiven = false;
  private seed: number;

  private sounds: { name: SfxName; p: Patch }[] = [];
  private lastAt = new Map<SfxName, number>();
  private fanfareNow: Patch | null = null;
  private mumbleNow: Patch | null = null;
  private lastToot = -1;
  private duckEnd = 0;
  private duckLevel = 1;

  constructor(readonly ctx: BaseAudioContext, opts: { seed?: number } = {}) {
    this.seed = opts.seed ?? Math.floor(Math.random() * 1e9);
    this.kit = new Kit(ctx);
    const gain = (v = 1): GainNode => { const g = ctx.createGain(); g.gain.value = v; return g; };
    this.fx = gain(); this.band = gain(); this.duckNode = gain(); this.gate = gain(); this.talk = gain();

    // Everything meets here. The curve is a straight line until it is loud, then leans over, and can't pass 0.85.
    const sum = gain(0.5), floor = ctx.createBiquadFilter(), soft = ctx.createWaveShaper();
    floor.type = 'highpass'; floor.frequency.value = 28; floor.Q.value = 0.5;
    const curve = new Float32Array(4097);
    for (let i = 0; i < curve.length; i++) {
      const x = (i / 2048 - 1) * 2, m = Math.abs(x);
      curve[i] = m < 0.6 ? x : Math.sign(x) * (0.6 + 0.25 * Math.tanh((m - 0.6) / 0.25));
    }
    soft.curve = curve;
    floor.connect(sum).connect(soft).connect(ctx.destination);

    this.gate.connect(this.duckNode).connect(this.band);
    const room = ctx.createConvolver(), wetMusic = gain(0.2), wetFx = gain(0.16), wetTalk = gain(0.1);
    room.normalize = false;
    room.buffer = this.kit.buffer('room');
    room.connect(floor);
    for (const [bus, wet] of [[this.band, wetMusic], [this.fx, wetFx], [this.talk, wetTalk]] as const) { bus.connect(floor); bus.connect(wet).connect(room); }
    this.setVolumes(this.volumes, true);
  }

  // ---------------------------------------------------------------- levels

  setVolumes(v: Volumes, now = false): void {
    this.volumes = { music: clamp(v.music, 0, 1, 0.7), sfx: clamp(v.sfx, 0, 1, 0.8), voice: clamp(v.voice, 0, 1, 0.8), muted: !!v.muted };
    const t = this.ctx.currentTime;
    for (const [node, x] of [[this.band, this.volumes.music], [this.fx, this.volumes.sfx], [this.talk, this.volumes.voice]] as const) {
      const g = this.volumes.muted ? 0 : x ** 1.5;
      if (now) node.gain.value = g; else { node.gain.cancelScheduledValues(t); node.gain.setTargetAtTime(g, t, 0.02); }
    }
  }
  private silent(bus: 'music' | 'sfx' | 'voice'): boolean { return this.volumes.muted || this.volumes[bus] === 0; }

  private duck(level: number, t: number, secs: number): void {
    if (t < this.duckEnd) { level = Math.min(level, this.duckLevel); secs = Math.max(secs, this.duckEnd - t); }
    this.duckLevel = level;
    this.duckEnd = t + secs;
    const g = this.duckNode.gain;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(level, t, 0.04);
    g.setTargetAtTime(1, t + secs, 0.3);
  }

  // ---------------------------------------------------------------- music

  /** Ask for a scene. It comes in on the next bar line (the next beat for the reel and the ending, which can't wait). */
  music(scene: MusicScene, opts: { depth?: number } = {}): void {
    if (scene !== 'none' && !ARRANGEMENTS[scene]) return;
    if (opts.depth !== undefined) { this.depth = clamp(opts.depth, 0, 99, 0); this.depthGiven = true; }
    if (scene === this.wanted) return;
    this.wanted = scene;
    if (scene === 'idea' && opts.depth === undefined) { this.depth = 0; this.depthGiven = false; }

    const now = this.ctx.currentTime;
    if (this.pending && now >= this.pending.startAt - 0.01) this.promote();
    if (this.pending) { // changed our mind before anyone heard it
      this.pending.halt(now); this.pending.dispose(); this.pending = null;
      this.current?.unfade(now);
    }
    if (this.current?.scene === scene) return;

    let at = Math.max(now + 0.05, this.quietUntil);
    if (this.current && this.current.startAt > now) { this.current.halt(now); this.current.dispose(); this.current = null; } // not heard yet either
    const old = this.current;
    if (old) {
      const hurry = scene === 'reel' || scene === 'ending' || scene === 'none';
      at = old.line(at, hurry ? old.beat : old.bar);
      this.bars.set(old.scene, resumeBar(old.scene, old.barNo + 1));
      old.fadeFrom(at, scene === 'none' ? 0.9 : 0.4);
    }
    if (scene === 'none') { if (old) { this.leaving.push(old); this.current = null; } }
    else {
      const p = new Player(this.kit, this.gate, scene, at, this.bars.get(scene) ?? 0, this.seed);
      if (old) this.pending = p; else this.current = p;
    }
    this.tick();
  }

  private promote(): void {
    if (!this.pending) return;
    if (this.current) this.leaving.push(this.current);
    this.current = this.pending;
    this.pending = null;
  }

  /** Stop the band mid-note. It stays quiet for `ms`, and after that until a scene is asked for. */
  cutMusic(ms: number): void {
    const now = this.ctx.currentTime, g = this.gate.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(1, now);
    g.linearRampToValueAtTime(0, now + 0.012);
    g.setValueAtTime(1, now + 0.7); // once the last of the old notes are gone
    for (const p of [this.current, this.pending, ...this.leaving]) if (p) { p.halt(now + 0.03); if (!this.leaving.includes(p)) this.leaving.push(p); }
    this.current = this.pending = null;
    this.wanted = 'none';
    this.quietUntil = now + Math.max(0.7, clamp(ms, 0, 60000, 0) / 1000);
  }

  /** Write whatever is due. Call often; each call costs almost nothing when there is nothing to do. */
  tick(until = this.ctx.currentTime + LOOKAHEAD): void {
    const now = this.ctx.currentTime;
    if (this.pending && now >= this.pending.startAt) this.promote();
    if (this.leaving.length) this.leaving = this.leaving.filter((p) => { if (now > p.dieAt + 0.2) { p.dispose(); return false; } return true; });
    if (this.silent('music')) return;
    for (const p of this.leaving) if (p.dieAt > now) p.pump(now, until, this.depth);
    this.current?.pump(now, until, this.depth);
    this.pending?.pump(now, until, this.depth);
  }

  get playing(): boolean { return !!(this.current || this.pending || this.leaving.length); }
  /** For tests: how many sounds are alive. */
  get voices(): number {
    return this.sounds.length + (this.fanfareNow ? 1 : 0) + (this.mumbleNow ? 1 : 0) + [this.current, this.pending, ...this.leaving].reduce((a, p) => a + (p?.voices ?? 0), 0);
  }
  get scene(): MusicScene { return this.wanted; }

  // ---------------------------------------------------------------- sounds

  sfx(name: SfxName, opts: SfxOpts = {}): void {
    const recipe = SFX[name];
    // Each box inside a box sinks the music a step, unless the screen is saying how deep it is.
    if (name === 'nestOpen' && this.wanted === 'idea' && !this.depthGiven) this.depth++;
    if (!recipe || this.silent('sfx')) return;
    const now = this.ctx.currentTime;
    const t = now + 0.004 + clamp(opts.delay, 0, 30, 0);
    if (Math.abs(t - (this.lastAt.get(name) ?? -9)) < (GAP[name] ?? 0.05)) return;
    this.lastAt.set(name, t);
    const same = this.sounds.filter((s) => s.name === name);
    if (same.length >= MAX_SAME) this.steal(same[0]!, now);
    if (this.sounds.length >= MAX_SFX) this.steal(this.sounds[0]!, now);
    const entry = { name, p: new Patch(this.kit, this.fx, SFX_GAIN[name] ?? 1, clamp(opts.pan, -1, 1, 0)) };
    this.sounds.push(entry);
    entry.p.onDone = () => { this.sounds = this.sounds.filter((s) => s !== entry); };
    recipe(entry.p, t, clamp(opts.pitch, 0.25, 4, 1));
  }
  private steal(s: { p: Patch }, now: number): void {
    this.sounds = this.sounds.filter((x) => x !== s);
    s.p.stop(now);
  }

  fanfare(rarity: Rarity, variant?: number): void {
    if (this.silent('sfx') || !(rarity in FANFARE_GAIN)) return;
    const now = this.ctx.currentTime, t = now + 0.01;
    this.fanfareNow?.stop(now, 0.03);
    const p = new Patch(this.kit, this.fx, FANFARE_GAIN[rarity]);
    this.fanfareNow = p;
    p.onDone = () => { if (this.fanfareNow === p) this.fanfareNow = null; };
    if (rarity === 'sock') {
      let k = variant ?? Math.floor(Math.random() * (TOOTS.length - 1));
      if (variant === undefined && k >= this.lastToot && this.lastToot >= 0) k++;
      this.lastToot = k % TOOTS.length;
      TOOTS[this.lastToot]!(p, t);
    } else FANFARES[rarity](p, t);
    this.duck(rarity === 'sock' ? 0.55 : rarity === 'mum' ? 0.03 : 0.2, t, FANFARE_SECONDS[rarity]);
  }

  mumble(text: string, mood: DennisMood, who: Speaker = 'dennis'): void {
    const now = this.ctx.currentTime;
    this.mumbleNow?.stop(now, 0.02);
    this.mumbleNow = null;
    if (this.silent('voice')) return;
    const plan = planMumble(String(text ?? ''), mood, who), last = plan[plan.length - 1];
    if (!last) return;
    const p = new Patch(this.kit, this.talk, VOICE_GAIN[who] ?? 0.8, who === 'raccoon' ? 0.2 : 0);
    this.mumbleNow = p;
    p.onDone = () => { if (this.mumbleNow === p) this.mumbleNow = null; };
    speak(p, now + 0.02, plan, mood, who);
    this.duck(0.6, now, last.at + last.dur);
  }
}
