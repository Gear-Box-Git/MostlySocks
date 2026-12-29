import type { Rarity } from '../core/types';
export type MusicScene = 'title' | 'shelf' | 'table' | 'reel' | 'machine' | 'idea' | 'season' | 'pity' | 'ending' | 'credits' | 'gloves' | 'none';
export const SFX_NAMES = [
  'tap', 'back', 'refuse', 'take', 'shake', 'sniff', 'lick', 'flap', 'tongueOut', 'reelTick', 'reelCreep', 'reelStop',
  'flip', 'flipGlow', 'slam', 'sell', 'sellLots', 'keep', 'favourite', 'raccoon', 'feed', 'lever', 'machineRun', 'machineDing',
  'nestOpen', 'nestSock', 'meeting', 'stamp', 'upgrade', 'setDone', 'achievement', 'level', 'popup', 'dodge', 'poke', 'pity', 'turnAround',
] as const;
export type SfxName = (typeof SFX_NAMES)[number];
export type { Rarity };
