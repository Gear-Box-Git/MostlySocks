import type { BoxDef, BoxId, Rarity, RarityDef } from './types';

/** The one odds table. The engine rolls from it and every screen prints it. */
export const BOXES: Record<BoxId, BoxDef> = {
  soggy: { id: 'soggy', name: 'Soggy Dennis', price: 0, count: 1, mult: 1, odds: [71, 20, 7, 1.9, 0.1], tagline: 'Free, forever. Smells of rain.' },
  nice: { id: 'nice', name: 'Suspiciously Nice Dennis', price: 100, count: 1, mult: 12, odds: [70.9, 19.9, 7, 2, 0.2], tagline: 'Always glows gold. It means nothing.' },
  gamer: { id: 'gamer', name: 'Gamer Dennis', price: 500, count: 10, mult: 5, odds: [65, 22, 9.6, 3.2, 0.2], tagline: 'Ten items. Far too many lights.' },
  corporate: { id: 'corporate', name: 'Corporate Dennis', price: 5000, count: 40, mult: 8, odds: [60, 24, 11.25, 4.5, 0.25], tagline: 'Forty items, after a short meeting.' },
  pity: { id: 'pity', name: 'Pity Dennis', price: 0, count: 1, mult: 1, odds: [0, 0, 0, 90, 10], tagline: 'He feels bad. You earned this by losing.' },
  daily: { id: 'daily', name: 'Daily Dennis', price: 0, count: 1, mult: 1, odds: [71, 20, 7, 1.9, 0.1], tagline: 'The same ten boxes for everybody.' },
};

export const RARITY: Record<Rarity, RarityDef> = {
  sock: { id: 'sock', name: 'Left sock', value: 2, colour: '#ff4f9a', symbol: '●' },
  junk: { id: 'junk', name: 'Junk drawer', value: 8, colour: '#18b7e8', symbol: '■' },
  slaps: { id: 'slaps', name: 'Kinda slaps', value: 40, colour: '#8b5cf0', symbol: '▲' },
  ohno: { id: 'ohno', name: 'Oh no', value: 150, colour: '#e8372c', symbol: '◆' },
  mum: { id: 'mum', name: 'Call your mum', value: 2500, colour: '#ffdd1f', symbol: '★' },
};

export const RIGHT_SOCK = { baseOneIn: 10_000_000, doubleEvery: 500, guaranteedAt: 9000 } as const;
/** Mostly Gloves is the same joke, told faster. */
export const RIGHT_GLOVE = { baseOneIn: 1_000_000, doubleEvery: 60, guaranteedAt: 1080 } as const;
/** Glove designs about at the start of Mostly Gloves, and how many left gloves bring in the next one. Which rarity comes up has nothing to do with it. */
export const GLOVES_FIRST = 6;
export const GLOVES_EVERY = 60;
/** In the socks run, how many left socks bring in the next thing that wasn't about at the start. The last of the 52 comes at 4,680. */
export const KINDS_EVERY = 90;
/** Lint found in the fingers of the first glove, so the second run starts at the top of the shelf. */
export const GLOVE_GIFT = 6000;
/** Presents for Dennis can be bought once this many upgrades are owned. */
export const KEEPSAKES_AFTER = 10;
export const PITY_LIMIT = 100;
export const IDEA = { oneIn: 60, basePrize: 500, maxDepth: 10, deeper: 0.5 } as const;
export const REGRET = { feed: 10, doubleChance: 0.1 } as const;
export const OFFER = { min: 0.5, max: 1.3 } as const;
/** Gamer Dennis installs updates while you open other boxes. Counted in boxes, never by a clock, so one early find can't skip the shelf. */
export const GAMER_UPDATES = 70;
export const BASE_SHELF = 60;
