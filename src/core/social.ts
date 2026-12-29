import { ITEMS } from '../content';
import { rollRarity } from './box';
import { giftItem, poolOf } from './items';
import { hash, pick, seeded } from './rng';
import { BOXES } from './tables';
import type { ItemId } from './types';

export const DAILY_BOXES = 10;
export const DAILY_PICKS = 5;

export function isDate(x: unknown): x is string {
  if (typeof x !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(x)) return false;
  const t = Date.parse(`${x}T00:00:00Z`);
  return !Number.isNaN(t) && new Date(t).toISOString().startsWith(x);
}

/** The same ten boxes for everybody on that date. They never hold the right sock. */
export function dailyBoxes(date: string): { items: ItemId[] }[] {
  const r = seeded(`daily ${date}`);
  return Array.from({ length: DAILY_BOXES }, () => ({
    items: Array.from({ length: BOXES.daily.count }, () => pick(r, poolOf(rollRarity(r, BOXES.daily.odds), 'socks')).id),
  }));
}

// ---------------------------------------------------------------- gift codes
// SOCKS-<item>-<nonce, 5>-<check, 4>. No 0, O, 1, I or L, so it survives being read aloud.
// The check catches typos. It is not a lock: gifts are worth 0 lint, so there is nothing to forge.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const letters = (n: number, count: number) => {
  let out = '';
  for (let i = 0; i < count; i++, n = Math.floor(n / ALPHABET.length)) out += ALPHABET[n % ALPHABET.length];
  return out;
};
const check = (item: string, nonce: string) => letters(hash(`mostly socks ${item} ${nonce}`), 4);
/** A name for the label: printable, one line, short. Safe to show as text. */
const cleanName = (x: string) => x.replace(/[^\p{L}\p{M}\p{N} .'&-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 24).trim();

/** Not pure: each gift gets a fresh nonce, because a code works once per save. Pass `nonce` in tests. */
export function makeGift(item: ItemId, from = '', nonce = letters(Math.floor(Math.random() * 2 ** 32), 5)): string {
  const def = giftItem(item);
  if (!def) throw new Error('That cannot be gifted.');
  const name = cleanName(from) || 'a friend';
  return `A present from ${name}: ${def.name}.\nOpen it in Mostly Socks, under Gifts:\nSOCKS-${item.toUpperCase()}-${nonce}-${check(item, nonce)}`;
}

export type GiftResult = { ok: true; item: ItemId; from: string; /** What `redeemed` stores. */ key: string } | { ok: false; reason: string };
export function readGift(code: string): GiftResult {
  const no = (reason: string): GiftResult => ({ ok: false, reason });
  if (typeof code !== 'string' || !code.trim()) return no('Paste a gift code first.');
  if (code.length > 2000) return no('That is far too long to be a sock.');
  const from = cleanName(/A present from ([^\n:]{1,60}):/i.exec(code)?.[1] ?? '') || 'a friend';
  const flat = code.replace(/[\u2010-\u2015\u2212]/g, '-').replace(/[\s\u200b-\u200d\u2060\ufeff]+/g, '').toUpperCase();
  let seen = false;
  for (let at = flat.indexOf('SOCKS-'); at >= 0; at = flat.indexOf('SOCKS-', at + 1)) {
    seen = true;
    const rest = flat.slice(at + 6, at + 80);
    for (const { id } of ITEMS) {
      if (!rest.startsWith(`${id.toUpperCase()}-`)) continue;
      const m = /^([2-9A-Z]{5})-([2-9A-Z]{4})/.exec(rest.slice(id.length + 1));
      if (m && check(id, m[1]!) === m[2]) return { ok: true, item: id, from, key: `${id}-${m[1]}` };
    }
  }
  return no(seen ? 'That code has a typo in it. Copy the whole line.' : 'There is no gift code in that.');
}
