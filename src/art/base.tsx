import type { ComponentChildren, CSSProperties, JSX } from 'preact';
import { GLYPHS } from './glyphs';

/** The cut-paper palette. */
export const C = {
  yellow: '#ffdd1f', gold: '#ffc400', pink: '#ff4f9a', pinkDark: '#d93a80', card: '#d79a55', cardShade: '#b87a3a', cardLight: '#efbd7c',
  ink: '#2a1608', cream: '#fff3dc', violet: '#8b5cf0', lime: '#c6f135', blue: '#18b7e8', red: '#e8372c', orange: '#ff9326', white: '#ffffff',
} as const;

export interface ArtProps {
  /** Width: a number of px or any CSS length. Left out, the art fills its parent's width. */
  size?: number | string;
  /** Gives the picture a name for screen readers. Without it the art is hidden from them. */
  title?: string;
  class?: string;
  style?: CSSProperties;
}

interface SvgProps extends ArtProps { vb: readonly [number, number, number, number]; children?: ComponentChildren; par?: string; fill?: boolean }

export function Svg({ vb, size, title, class: cls, style, children, par, fill }: SvgProps) {
  const [x, y, w, h] = vb;
  const dims: { width?: number | string; height?: number | string } = fill || size === undefined ? { width: '100%', height: fill ? '100%' : undefined }
    : typeof size === 'number' ? { width: size, height: Math.round((size * h / w) * 100) / 100 } : { width: size };
  return (
    <svg class={`art${cls ? ` ${cls}` : ''}`} viewBox={`${x} ${y} ${w} ${h}`} preserveAspectRatio={par} style={style} {...dims}
      focusable="false" {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': 'true' as const })}>
      {children}
    </svg>
  );
}

function rgb(c: string): [number, number, number] {
  let h = c.replace('#', '');
  if (h.length === 3) h = [...h].map((x) => x + x).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return Number.isNaN(n) ? [128, 128, 128] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/** Flat mix of two hex colours. t = 0 gives a. */
export function mix(a: string, b: string, t: number): string {
  const p = rgb(a), q = rgb(b);
  return `#${p.map((v, i) => Math.round(v + (q[i]! - v) * t).toString(16).padStart(2, '0')).join('')}`;
}
export const luma = (c: string): number => { const [r, g, b] = rgb(c); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };
/** Small stable number from a string, for picking variety without randomness. */
export const hash = (s: string): number => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };

/** Titan One lettering as outlines. (x, y) is the baseline start, or its middle with `mid`. Unknown letters are skipped. */
export function Letters({ text, x = 0, y = 0, h = 10, mid, fill = C.ink, track = 0 }: { text: string; x?: number; y?: number; h?: number; mid?: boolean; fill?: string; track?: number }) {
  // Cap height is 0.7 em.
  const k = h / 700;
  let at = 0;
  const out: JSX.Element[] = [];
  [...text].forEach((ch, i) => {
    const g = GLYPHS[ch];
    if (!g) { at += 300; return; }
    if (g[1]) out.push(<path key={i} transform={`translate(${at} 0)`} d={g[1]} />);
    at += g[0] + track;
  });
  const w = (at - track) * k;
  return <g transform={`translate(${mid ? x - w / 2 : x} ${y}) scale(${k})`} fill={fill}>{out}</g>;
}
export const lettersWidth = (text: string, h: number, track = 0): number =>
  ([...text].reduce((n, ch) => n + (GLYPHS[ch]?.[0] ?? 300) + track, 0) - track) * (h / 700);
