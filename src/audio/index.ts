/**
 * `audio`: all the game's music, sounds and mumbling, made on the spot with Web Audio.
 *
 * Every method can be called at any time, in any order: before unlock, with no Web Audio at all, in a hidden tab.
 * Call `unlock()` from a tap, click or key press. Calling it again is free.
 */
import type { DennisMood, Settings } from '../core/types';
import { Engine, type SfxOpts, type Volumes } from './engine';
import type { Speaker } from './mumble';
import type { MusicScene, Rarity, SfxName } from './names';

export { SFX_NAMES } from './names';
export type { MusicScene, SfxName, Rarity } from './names';
export type { SfxOpts } from './engine';
export type { Speaker } from './mumble';

const TICK_MS = 120;
/** A sound asked for this soon after the first unlock still plays, although the context is only just waking up. */
const WAKING_MS = 500;

let ctx: AudioContext | null = null;
let engine: Engine | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let failed = false;
/** The game asked for quiet with suspend(). */
let asleep = false;
let unlockedAt = -Infinity;
let volumes: Volumes | null = null;
let scene: MusicScene = 'none';
let depth: number | undefined;

/** Sound is never worth breaking the game for. */
function safely(f: () => void): void {
  try { f(); } catch (e) { if (import.meta.env?.DEV) console.warn('[audio]', e); }
}
const hidden = (): boolean => typeof document !== 'undefined' && document.visibilityState === 'hidden';
const running = (): boolean => !!ctx && (ctx.state === 'running' || (!asleep && !hidden() && ctx.state === 'suspended' && performance.now() - unlockedAt < WAKING_MS));

function wake(): void {
  if (ctx && !asleep && !hidden() && ctx.state !== 'running' && ctx.state !== 'closed') void ctx.resume().catch(() => undefined);
}
function pause(): void {
  if (ctx?.state === 'running') void ctx.suspend().catch(() => undefined);
}
function setTimer(on: boolean): void {
  if (on && timer === null) timer = setInterval(() => safely(() => { if (ctx?.state === 'running') engine?.tick(); }), TICK_MS);
  else if (!on && timer !== null) { clearInterval(timer); timer = null; }
}

function start(): void {
  if (engine || failed || typeof window === 'undefined') return;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) { failed = true; return; }
  try {
    // Mix with whatever the player is already listening to, and respect the mute switch.
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'ambient';
  } catch { /* not supported */ }
  try {
    ctx = new Ctor();
    engine = new Engine(ctx);
  } catch {
    failed = true; engine = null;
    void ctx?.close().catch(() => undefined);
    ctx = null;
    return;
  }
  unlockedAt = performance.now();
  // iOS only opens up once something has been played from inside a gesture.
  const blip = ctx.createBufferSource();
  blip.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
  blip.connect(ctx.destination);
  blip.start();
  if (volumes) engine.setVolumes(volumes, true);

  const sync = (): void => safely(() => { setTimer(ctx?.state === 'running'); if (ctx?.state === 'running') engine?.tick(); });
  ctx.addEventListener?.('statechange', sync);
  document.addEventListener('visibilitychange', () => safely(() => { if (hidden()) pause(); else wake(); }));
  // A phone call, or Siri, can stop the context. The next touch brings it back.
  for (const type of ['pointerup', 'touchend', 'keydown']) window.addEventListener(type, wake, { passive: true, capture: true });
  sync();
}

export const audio = {
  unlock(): void {
    safely(() => { const fresh = !engine; start(); wake(); if (fresh && scene !== 'none') engine?.music(scene, depth === undefined ? {} : { depth }); });
  },
  setVolumes(settings: Pick<Settings, 'music' | 'sfx' | 'voice' | 'muted'>): void {
    volumes = { music: settings.music, sfx: settings.sfx, voice: settings.voice, muted: settings.muted };
    safely(() => engine?.setVolumes(volumes!));
  },
  /** Scenes change on a bar line. Asking for the current scene does nothing. `depth` is for the idea: each step sinks it a tone. */
  music(next: MusicScene, opts: { depth?: number } = {}): void {
    scene = next; depth = opts.depth;
    safely(() => engine?.music(next, opts));
  },
  sfx(name: SfxName, opts: SfxOpts = {}): void {
    safely(() => { if (running()) engine?.sfx(name, opts); });
  },
  fanfare(rarity: Rarity): void {
    safely(() => { if (running()) engine?.fanfare(rarity); });
  },
  /** Replaces whatever was being mumbled. */
  mumble(text: string, mood: DennisMood = 'meh', who: Speaker = 'dennis'): void {
    safely(() => { if (running()) engine?.mumble(text, mood, who); });
  },
  /** Stops the music dead, for at least `ms`. It comes back when a scene is next asked for. */
  cutMusic(ms: number): void {
    scene = 'none';
    safely(() => engine?.cutMusic(ms));
  },
  suspend(): void { asleep = true; safely(pause); },
  resume(): void { asleep = false; safely(wake); },
};
export type GameAudio = typeof audio;
