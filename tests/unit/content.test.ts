import { describe, expect, it } from 'vitest';
import {
  ACHIEVEMENTS, CERTIFICATES, CREDITS, GLOVE_SET, GLOVES, KEEPSAKES, MEETING_SHORTS, MUM_CAPTIONS, NEAR_STAMPS, SOCK_HEADLINES, ITEM, ITEMS, ITEMS_BY_RARITY, LINES, MEETINGS, POPUPS, RACCOON_LINES,
  RIGHT_SOCK_ITEM, SEASON, SETS, SPECIALS, STICKERS, UPGRADES,
} from '../../src/content';
import { KEEPSAKE_ART } from '../../src/art/keepsakes';
import { DESK, PHONE } from '../../src/art/room';
import type { GameState, LineTrigger, SockPattern } from '../../src/core/types';

/** Typed as a record so that a new trigger in the contract breaks this file until it is listed. */
const TRIGGERS: Record<LineTrigger, true> = {
  'near-match': true,
  idle: true, greeting: true, return: true, poked: true,
  'pick-soggy': true, 'pick-nice': true, 'pick-gamer': true, 'pick-corporate': true, 'pick-pity': true, 'cant-afford': true, 'shelf-full': true,
  'shake-yes': true, 'shake-no': true, 'sniff-yes': true, 'sniff-no': true, lick: true,
  'offer-low': true, 'offer-high': true, 'sold-unopened': true, 'offer-refused': true,
  opening: true, 'near-miss': true,
  'got-sock': true, 'got-junk': true, 'got-slaps': true, 'got-ohno': true, 'got-mum': true, 'got-new': true, 'got-duplicate': true,
  'bad-streak': true, 'pity-near': true, 'pity-ready': true,
  sold: true, 'sold-lots': true, kept: true, favourite: true,
  'regret-feed': true, 'regret-pull': true, 'regret-two': true, 'idea-found': true, 'idea-deeper': true, 'idea-kept': true, 'idea-sock': true, 'idea-bottom': true,
  'set-done': true, upgrade: true, 'season-level': true, achievement: true, daily: true, gift: true, 'shop-popup': true, 'shop-no': true, 'shop-yes': true,
  'lost-sock': true, 'odds-up': true, ending: true, 'after-ending': true, gloves: true,
};
const ALL = Object.keys(TRIGGERS) as LineTrigger[];

const PATTERNS: SockPattern[] = ['stripes', 'plain', 'dots', 'argyle', 'hoops', 'holes', 'stars', 'zigzag', 'check', 'toe', 'patch', 'flames',
  'waves', 'hearts', 'eyes', 'lint', 'halves', 'grid', 'fluffy', 'invisible'];

const unique = (xs: string[]) => {
  const dup = xs.filter((x, i) => xs.indexOf(x) !== i);
  expect(dup).toEqual([]);
};
/** Every string a player can read, from any export. */
function strings(v: unknown): string[] {
  if (typeof v === 'string') return [v];
  if (Array.isArray(v)) return v.flatMap(strings);
  if (v && typeof v === 'object') return Object.values(v).flatMap(strings);
  return [];
}
const EVERYTHING = strings([ITEMS, SPECIALS, GLOVES, SETS, UPGRADES, ACHIEVEMENTS, SEASON, STICKERS, POPUPS, LINES, RACCOON_LINES, MEETINGS, CERTIFICATES, CREDITS,
  GLOVE_SET, KEEPSAKES, MEETING_SHORTS, MUM_CAPTIONS, NEAR_STAMPS, SOCK_HEADLINES]);

const zero = { soggy: 0, nice: 0, gamer: 0, corporate: 0, pity: 0, daily: 0 };
const run = () => ({
  phase: 'shelf', lint: 0, box: null, tray: [], trayFrom: null, revealing: false, idea: null, ideaNext: null, shelf: [],
  pity: 0, pityBoxes: 0, socksFound: 0, rightFound: false, finished: false,
});
const state = (over: object = {}): GameState => ({
  version: 1, createdAt: 0, rng: [1, 2, 3, 4], nextUid: 1, run: 'socks', runs: { socks: run(), gloves: null },
  album: {}, setsDone: [], upgrades: [], achievements: [], season: { damp: 0, level: 0, fancy: false }, stickers: [], smallDennis: false,
  daily: null, redeemed: [], seen: [],
  stats: {
    opened: { ...zero }, found: { sock: 0, junk: 0, slaps: 0, ohno: 0, mum: 0 }, soldItems: 0, soldUnopened: 0, lintEarned: 0, lintSpent: 0,
    shakes: 0, sniffs: 0, licks: 0, trades: 0, tradeDoubles: 0, ideasFound: 0, ideasDeepest: 0, ideasLost: 0, pityBoxes: 0, popupsSeen: 0,
    popupsYes: 0, popupsNo: 0, gifts: 0, giftsMade: 0, dailies: 0, meetings: 0, pokes: 0, bestSale: 0, longestDry: 0, playMs: 0,
  },
  settings: { music: 1, sfx: 1, voice: 1, muted: false, motion: 'system', subtitles: true, quickReveals: false, popups: true, textSize: 'normal', highContrast: false, letterKeys: true },
  ...over,
}) as unknown as GameState;

describe('items', () => {
  it('has the promised number of each rarity', () => {
    expect(Object.fromEntries(Object.entries(ITEMS_BY_RARITY).map(([k, v]) => [k, v.length]))).toEqual({ sock: 40, junk: 30, slaps: 24, ohno: 16, mum: 12 });
    expect(ITEMS).toHaveLength(122);
    expect(GLOVES).toHaveLength(16);
  });
  it('has unique ids, names, blurbs and alts', () => {
    const all = [...ITEMS, ...SPECIALS, ...GLOVES];
    for (const k of ['id', 'name', 'blurb', 'alt'] as const) unique(all.map((i) => i[k]));
    for (const i of all) {
      expect(i.id).toMatch(/^[a-z]+(-[a-z]+)*$/);
      expect(ITEM[i.id]).toBe(i);
      expect(i.blurb.length).toBeLessThanOrEqual(90);
      expect(i.alt.length).toBeLessThanOrEqual(80);
    }
  });
  it('draws every sock and glove, and no two socks alike', () => {
    const socks = [...ITEMS_BY_RARITY.sock, ...GLOVES];
    for (const i of socks) {
      expect(i.sock!.base).toMatch(/^#[0-9a-f]{6}$/);
      expect(i.sock!.accent).toMatch(/^#[0-9a-f]{6}$/);
      expect(PATTERNS).toContain(i.sock!.pattern);
    }
    unique(ITEMS_BY_RARITY.sock.map((i) => JSON.stringify(i.sock)));
    expect(new Set(ITEMS_BY_RARITY.sock.map((i) => i.sock!.pattern)).size).toBe(PATTERNS.length);
    expect(ITEMS.filter((i) => i.sock && i.rarity !== 'sock')).toEqual([]);
  });
  it('makes the right sock the pair of the first one', () => {
    expect(RIGHT_SOCK_ITEM.sock).toEqual(ITEM['plain-left']!.sock);
  });
});

describe('sets and upgrades', () => {
  it('has 12 sets of real items', () => {
    expect(SETS).toHaveLength(12);
    unique(SETS.map((s) => s.id));
    const ids = SETS.flatMap((s) => s.items);
    unique(ids);
    for (const id of ids) expect(ITEMS.some((i) => i.id === id), id).toBe(true);
    expect(SETS[0]!.perk).toEqual({ kind: 'sellBonus', rarity: 'junk', amount: 0.1 });
  });
  it('states each perk number in words', () => {
    for (const s of SETS) expect(s.perkText).toContain(String(s.perk.amount < 1 ? Math.round(s.perk.amount * 100) : s.perk.amount));
  });
  it('has 15 upgrades in ascending price order', () => {
    expect(UPGRADES).toHaveLength(15);
    unique(UPGRADES.map((u) => u.id));
    const p = UPGRADES.map((u) => u.price);
    expect(p[0]).toBe(40);
    expect(p.at(-1)).toBe(120000);
    for (let i = 1; i < p.length; i++) expect(p[i]!).toBeGreaterThan(p[i - 1]!);
    UPGRADES.forEach((u, i) => {
      if (u.needs) expect(UPGRADES.slice(0, i).some((x) => x.id === u.needs)).toBe(true);
    });
    const kinds = new Set(UPGRADES.map((u) => u.effect.kind));
    for (const k of ['reelSpeed', 'extraClue', 'shelfSpace', 'bulkSell', 'autoSort', 'bulkFeed', 'sockDrawer', 'offerFloor', 'cosmetic']) expect(kinds).toContain(k);
    expect(UPGRADES.filter((u) => u.effect.kind === 'extraClue')).toHaveLength(2);
  });
});

describe('achievements', () => {
  it('has 40, all unearned in a new game', () => {
    expect(ACHIEVEMENTS).toHaveLength(40);
    unique(ACHIEVEMENTS.map((a) => a.id));
    unique(ACHIEVEMENTS.map((a) => a.name));
    for (const a of ACHIEVEMENTS) expect(a.test(state()), a.id).toBe(false);
  });
  it('can all be earned', () => {
    const big = (o: object) => Object.fromEntries(Object.keys(o).map((k) => [k, 1e9]));
    const base = state();
    const shelf = [
      ...['rock-normal', 'soup-lid', 'container-nolid'], ...ITEMS_BY_RARITY.sock.slice(0, 5).map((i) => i.id),
    ].map((item, uid) => ({ uid, item, mult: 1, fav: true }));
    const full = state({
      album: Object.fromEntries(ITEMS.map((i) => [i.id, 1])), upgrades: UPGRADES.map((u) => u.id), setsDone: SETS.map((x) => x.id),
      season: { damp: 1e6, level: 50, fancy: true },
      runs: { socks: { ...run(), shelf, rightFound: true }, gloves: { ...run(), rightFound: true } },
      stats: { ...big(base.stats), opened: big(base.stats.opened), found: big(base.stats.found), ideasDeepest: 3 },
    });
    for (const a of ACHIEVEMENTS) expect(a.test(full), a.id).toBe(true);
  });
});

describe('season and shop', () => {
  it('has 50 levels with real rewards', () => {
    expect(SEASON.map((l) => l.level)).toEqual(Array.from({ length: 50 }, (_, i) => i + 1));
    for (const r of SEASON.flatMap((l) => [l.free, l.fancy])) {
      if (r.kind === 'sock') expect(ITEM[r.item]?.rarity).toBe('sock');
      else if (r.kind === 'sticker') expect(STICKERS.some((s) => s.id === r.id), r.id).toBe(true);
      else expect(r.amount).toBeGreaterThan(0);
    }
  });
  it('gives every sticker away exactly once', () => {
    const given = [
      ...SEASON.flatMap((l) => [l.free, l.fancy]).flatMap((r) => (r.kind === 'sticker' ? [r.id] : [])),
      ...POPUPS.flatMap((p) => (p.gives.kind === 'sticker' ? [p.gives.id] : [])),
    ];
    expect(given.sort()).toEqual(STICKERS.map((s) => s.id).sort());
  });
  it('is honest in the small print', () => {
    expect(POPUPS.length).toBeGreaterThanOrEqual(24);
    unique(POPUPS.map((p) => p.id));
    unique(POPUPS.map((p) => p.title));
    for (const p of POPUPS) {
      if (p.price > 0) expect(p.small, p.id).toContain(`Costs ${p.price} lint`);
      else expect(p.small, p.id).toContain('Free.');
      if (p.gives.kind === 'lint') {
        expect(p.price).toBe(0);
        expect(p.gives.amount).toBeLessThanOrEqual(60);
        expect(p.small, p.id).toContain(`${p.gives.amount} lint`);
      }
      if (p.gives.kind === 'sock') {
        const item = ITEM[p.gives.item]!;
        expect(item.rarity).toBe('sock');
        expect(p.small, p.id).toContain(item.name);
      }
      expect(p.title.length).toBeLessThanOrEqual(26);
      expect(p.yes.length).toBeLessThanOrEqual(24);
      expect(p.no.length).toBeLessThanOrEqual(26);
      for (const l of p.lines) expect(l.length).toBeLessThanOrEqual(50);
    }
  });
  it('keeps the wording from the brief', () => {
    const text = strings(POPUPS).join('\n');
    for (const s of ['LAST CHANCE EVER*', 'Was 5, now 900', '*same offer again in 40 seconds', 'Yes, I am weak']) expect(text).toContain(s);
  });
});

describe('lines', () => {
  it('has enough, with nothing said twice', () => {
    expect(LINES.length).toBeGreaterThanOrEqual(380);
    unique(LINES.map((l) => l.id));
    for (const l of LINES) { if (l.needs) expect(UPGRADES.map((u) => u.id)).toContain(l.needs); if (l.popup) expect(POPUPS.map((p) => p.id)).toContain(l.popup); }
    unique(LINES.map((l) => l.text.toLowerCase()));
    unique(RACCOON_LINES.map((l) => l.text.toLowerCase()));
    expect(RACCOON_LINES.length).toBeGreaterThanOrEqual(60);
  });
  it('covers every trigger', () => {
    const count = (t: LineTrigger) => LINES.filter((l) => l.on === t).length;
    for (const t of ALL) expect(count(t), t).toBeGreaterThanOrEqual(4);
    for (const t of ['idle', 'opening', 'got-sock', 'got-junk', 'near-miss', 'sold', 'poked'] as const) expect(count(t), t).toBeGreaterThanOrEqual(15);
    expect(count('lost-sock')).toBeGreaterThanOrEqual(25);
  });
  it('always has something to say at the start of either run', () => {
    for (const t of ALL) {
      const usable = (r: 'socks' | 'gloves') => LINES.filter((l) => l.on === t && (!l.run || l.run === r) && !l.after).length;
      if (t !== 'gloves') expect(usable('socks'), t).toBeGreaterThanOrEqual(1);
      if (t !== 'lost-sock') expect(usable('gloves'), t).toBeGreaterThanOrEqual(2);
    }
  });
  it('tells the story of his sock in order', () => {
    const story = LINES.filter((l) => l.on === 'lost-sock');
    const after = story.map((l) => l.after!);
    expect(after[0]).toBe(0);
    // Half of players have the sock by 6,800, so it has to be told by then.
    expect(after.at(-1)).toBeGreaterThanOrEqual(5500);
    expect(after.at(-1)).toBeLessThanOrEqual(6000);
    for (let i = 1; i < after.length; i++) expect(after[i]!).toBeGreaterThan(after[i - 1]!);
    for (const l of story) expect(l.run).toBe('socks');
  });
  it('tells the story of the raccoon\u2019s glove in order, in the gloves run only', () => {
    const story = LINES.filter((l) => l.on === 'gloves' && l.after !== undefined);
    expect(story.length).toBeGreaterThanOrEqual(8);
    const after = story.map((l) => l.after!);
    expect(after[0]).toBe(0);
    expect(after.at(-1)).toBeLessThanOrEqual(600);
    expect(after).toEqual([...after].sort((a, b) => a - b));
    for (const l of LINES.filter((x) => x.on === 'gloves')) expect(l.run).toBe('gloves');
  });
  it('has a pool big enough for what is said most', () => {
    const count = (t: LineTrigger) => LINES.filter((l) => l.on === t && l.run !== 'gloves').length;
    expect(count('pick-soggy')).toBeGreaterThanOrEqual(35);
    expect(count('near-match')).toBeGreaterThanOrEqual(12);
    for (const t of ['pick-nice', 'pick-gamer', 'pick-corporate'] as const) expect(count(t)).toBeGreaterThanOrEqual(16);
  });
  it('keeps to a length that fits a speech bubble', () => {
    for (const l of [...LINES, ...RACCOON_LINES, ...KEEPSAKES.flatMap((k) => [...k.moment, ...(k.later ?? [])])]) expect(l.text.length, l.text).toBeLessThanOrEqual(105);
    const long = LINES.filter((l) => l.text.length > 90).length;
    expect(long / LINES.length).toBeLessThan(0.05);
  });
});

describe('extras', () => {
  it('has eight presents for Dennis, each a bit dearer than the last', () => {
    expect(KEEPSAKES).toHaveLength(8);
    unique(KEEPSAKES.map((k) => k.id));
    KEEPSAKES.forEach((k, i) => {
      expect(k.price).toBeGreaterThan(KEEPSAKES[i - 1]?.price ?? 25_000);
      expect(k.price).toBeLessThanOrEqual(180_000);
      for (const m of [k.moment, k.later ?? k.moment]) { expect(m.length).toBeGreaterThanOrEqual(2); expect(m.length).toBeLessThanOrEqual(3); }
      expect(UPGRADES.some((u) => u.id === k.id)).toBe(false);
    });
  });
  it('draws every present, and has a place for it in both rooms', () => {
    expect(Object.keys(KEEPSAKE_ART).sort()).toEqual(KEEPSAKES.map((k) => k.id).sort());
    for (const p of [DESK, PHONE]) {
      expect([...p.gifts.map(([id]) => id), 'night-light', 'tissue-paper'].sort()).toEqual(KEEPSAKES.map((k) => k.id).sort());
    }
  });
  it('has headlines, stamps and captions', () => {
    expect(SOCK_HEADLINES.length).toBeGreaterThanOrEqual(30);
    unique(SOCK_HEADLINES.map((h) => h.text));
    expect(SOCK_HEADLINES[0]).toEqual({ text: 'Left sock. Again.' });
    const first = SOCK_HEADLINES.filter((h) => h.first);
    expect(first.length).toBeGreaterThanOrEqual(8);
    for (const h of first) expect(h.text).not.toMatch(/again|another|usual|still|more|last|knew/i);
    for (const h of SOCK_HEADLINES) expect(h.text.length).toBeLessThanOrEqual(28);
    expect(NEAR_STAMPS[0]).toBe('SO CLOSE');
    unique(NEAR_STAMPS); unique(MUM_CAPTIONS); unique(MEETING_SHORTS);
    expect(MUM_CAPTIONS.length).toBeGreaterThanOrEqual(10);
    expect(MEETING_SHORTS).toHaveLength(20);
    expect(GLOVE_SET.items).toHaveLength(16);
  });
  it('has meetings, certificates and credits', () => {
    expect(MEETINGS).toHaveLength(26);
    unique(MEETINGS.map((m) => m.title));
    for (const m of MEETINGS) expect(m.beats).toHaveLength(3);
    expect(Object.keys(CERTIFICATES).sort()).toEqual(ITEMS_BY_RARITY.mum.map((i) => i.id).sort());
    expect(strings(CREDITS).join(' ')).toContain('Made for its owner, by Claude');
  });
});

describe('house rules', () => {
  const banned = (re: RegExp) => expect(EVERYTHING.filter((s) => re.test(s))).toEqual([]);
  it('uses no gambling words', () =>
    banned(/\b(spin(s|ning)?|spun|jackpots?|bets?|betting|slots?|casinos?|rolls?|rolled|rolling|gambl\w*|dice|wager\w*|poker|roulette|payouts?)\b/i));
  it('never promises that a box is due or that mood matters', () =>
    banned(/\b(overdue|due (for|a)|you're due|hot streak|cold streak|feeling lucky|luck(ier)? (is )?(turning|changing))\b/i));
  it('uses Australian spelling', () =>
    banned(/\b(color\w*|favorite\w*|gray|mom|organize\w*|realize\w*|apologize\w*|recognize\w*|center|neighbor\w*|honor|license to|pajamas)\b/i));
  it('opens quotes the right way round', () => banned(/(^|[\s(“])’|‘(\s|$)|(^|[\s(])”/));
  it('uses curly punctuation and tidy spacing', () => banned(/['"]|  |^\s|\s$/));
});
