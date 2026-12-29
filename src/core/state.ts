import { seeded } from './rng';
import { DEFAULT_SETTINGS } from './settings';
import type { GameState, RunState, Stats } from './types';

export const SAVE_VERSION = 1;

export const newRun = (): RunState => ({
  phase: 'shelf', lint: 0, box: null, tray: [], trayFrom: null, revealing: false, idea: null, ideaNext: null, shelf: [],
  pity: 0, pityBoxes: 0, socksFound: 0, rightFound: false, finished: false,
});

export const newStats = (): Stats => ({
  opened: { soggy: 0, nice: 0, gamer: 0, corporate: 0, pity: 0, daily: 0 },
  found: { sock: 0, junk: 0, slaps: 0, ohno: 0, mum: 0 },
  soldItems: 0, soldUnopened: 0, lintEarned: 0, lintSpent: 0, shakes: 0, sniffs: 0, licks: 0, trades: 0, tradeDoubles: 0,
  ideasFound: 0, ideasDeepest: 0, ideasLost: 0, pityBoxes: 0, popupsSeen: 0, popupsYes: 0, popupsNo: 0,
  gifts: 0, giftsMade: 0, dailies: 0, meetings: 0, pokes: 0, bestSale: 0, longestDry: 0, playMs: 0,
});

export const newGame = (seed: number = Math.floor(Math.random() * 2 ** 32), now: number = Date.now()): GameState => ({
  version: SAVE_VERSION, createdAt: now, rng: seeded(seed), nextUid: 1,
  run: 'socks', runs: { socks: newRun(), gloves: null },
  album: {}, setsDone: [], upgrades: [], keepsakes: [], achievements: [],
  season: { damp: 0, level: 0, fancy: false },
  stickers: [], smallDennis: false, daily: null, redeemed: [], stats: newStats(), settings: { ...DEFAULT_SETTINGS },
  popupAt: 0, seen: [],
});
