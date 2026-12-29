/** Hand clipping, so no picture needs an id or <clipPath>. */
export type P = readonly [number, number];
type Seg = ['L', number, number] | ['C', number, number, number, number, number, number];

export function outline(start: P, segs: Seg[], steps = 12): P[] {
  const out: P[] = [start];
  let [x, y] = start;
  for (const s of segs) {
    if (s[0] === 'L') { out.push([s[1], s[2]]); x = s[1]; y = s[2]; continue; }
    const [, a, b, c, d, e, f] = s;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      out.push([u * u * u * x + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * e, u * u * u * y + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * f]);
    }
    x = e; y = f;
  }
  return out;
}

export const d = (p: readonly P[]): string => (p.length < 3 ? '' : `M${p.map(([x, y]) => `${Math.round(x * 100) / 100} ${Math.round(y * 100) / 100}`).join('L')}Z`);

/** The part of `subject` (any shape) inside `clip` (convex). Sutherland-Hodgman. */
export function clip(subject: readonly P[], convex: readonly P[]): P[] {
  let area = 0;
  convex.forEach(([x, y], i) => { const [a, b] = convex[(i + 1) % convex.length]!; area += x * b - a * y; });
  const sign = area >= 0 ? 1 : -1;
  let out = [...subject];
  for (let i = 0; i < convex.length && out.length; i++) {
    const [ax, ay] = convex[i]!, [bx, by] = convex[(i + 1) % convex.length]!;
    const side = ([x, y]: P) => sign * ((bx - ax) * (y - ay) - (by - ay) * (x - ax));
    const next: P[] = [];
    out.forEach((q, j) => {
      const r = out[(j + 1) % out.length]!, sq = side(q), sr = side(r);
      if (sq >= 0) next.push(q);
      if ((sq >= 0) !== (sr >= 0)) { const t = sq / (sq - sr); next.push([q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]); }
    });
    out = next;
  }
  return out;
}

export const circle = (cx: number, cy: number, r: number, n = 24, ry = r): P[] =>
  Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * Math.PI * 2), cy + ry * Math.sin((i / n) * Math.PI * 2)] as const);
export const rect = (x: number, y: number, w: number, h: number): P[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const turn = (p: readonly P[], deg: number, cx = 0, cy = 0): P[] => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return p.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
};
export const poly = (...n: number[]): P[] => { const o: P[] = []; for (let i = 0; i < n.length; i += 2) o.push([n[i]!, n[i + 1]!]); return o; };
/** Radiating wedges as one path. */
export function rays(cx: number, cy: number, r: number, count: number, r0 = 0, share = 0.5, from = 0): string {
  let s = '';
  for (let i = 0; i < count; i++) {
    const a = ((i + from) / count) * Math.PI * 2, b = a + (Math.PI * 2 * share) / count;
    const f = (q: number, t: number) => `${(cx + q * Math.cos(t)).toFixed(2)} ${(cy + q * Math.sin(t)).toFixed(2)}`;
    s += r0 ? `M${f(r0, a)}L${f(r, a)}L${f(r, b)}L${f(r0, b)}Z` : `M${cx} ${cy}L${f(r, a)}L${f(r, b)}Z`;
  }
  return s;
}
