import type { Settings } from './types';

export const DEFAULT_SETTINGS: Settings = {
  music: 0.6, sfx: 0.8, voice: 0.8, muted: false, motion: 'system', subtitles: true,
  quickReveals: false, popups: true, textSize: 'normal', highContrast: false, letterKeys: true,
};

/** Settings are harmless, so anything odd falls back instead of being refused. Unknown keys are dropped. */
export function cleanSettings(x: unknown, fallback: Settings = DEFAULT_SETTINGS): Settings {
  const o = (typeof x === 'object' && x !== null ? x : {}) as Record<string, unknown>;
  const vol = (k: 'music' | 'sfx' | 'voice') => {
    const v = Object.hasOwn(o, k) ? o[k] : undefined;
    return typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : fallback[k];
  };
  const flag = (k: 'muted' | 'subtitles' | 'quickReveals' | 'popups' | 'highContrast' | 'letterKeys') => (typeof o[k] === 'boolean' ? (o[k] as boolean) : fallback[k]);
  const one = <T extends string>(v: unknown, of: readonly T[], or: T): T => (of.includes(v as T) ? (v as T) : or);
  return {
    music: vol('music'), sfx: vol('sfx'), voice: vol('voice'), muted: flag('muted'),
    motion: one(o.motion, ['system', 'reduced', 'full'], fallback.motion),
    subtitles: flag('subtitles'), quickReveals: flag('quickReveals'), popups: flag('popups'),
    textSize: one(o.textSize, ['normal', 'large'], fallback.textSize), highContrast: flag('highContrast'), letterKeys: flag('letterKeys'),
  };
}
