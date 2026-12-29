/** sfc32. The four words live in the save, so reloading never re-rolls. Every function advances `r` in place. */
export type Rng = [number, number, number, number];

export function next(r: Rng): number {
  const [a, b, c, d] = r;
  const t = (a + b + d) | 0;
  r[0] = (b ^ (b >>> 9)) >>> 0;
  r[1] = (c + (c << 3)) >>> 0;
  r[2] = (((c << 21) | (c >>> 11)) + t) >>> 0;
  r[3] = (d + 1) >>> 0;
  return (t >>> 0) / 4294967296;
}

export const int = (r: Rng, n: number) => Math.floor(next(r) * n);
export const pick = <T>(r: Rng, list: readonly T[]): T => list[int(r, list.length)]!;

/** FNV-1a with a final mix. Used for seeds and checksums, not for secrets. */
export function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

export function seeded(seed: string | number): Rng {
  const r: Rng = [hash(`a${seed}`), hash(`b${seed}`), hash(`c${seed}`), 1];
  for (let i = 0; i < 12; i++) next(r);
  return r;
}
