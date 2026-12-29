import type { JSX } from 'preact';
import type { SockPattern } from '../core/types';
import { C, luma, mix, Svg, type ArtProps } from './base';
import { circle, clip, d, outline, poly, rect, turn, type P } from './geom';

export const ITEM_VB = [-60, -60, 120, 120] as const;

/** The left sock. Toe points right. */
export const SOCK = outline([-29, -40], [
  ['L', 11, -40], ['L', 11, -6], ['C', 11, 3, 15, 7, 22, 9], ['L', 38, 14],
  ['C', 55, 20, 58, 41, 43, 48], ['C', 33, 52.5, 6, 53, -9, 47], ['C', -25, 41, -31, 26, -30, 8],
]);
const SOCK_D = d(SOCK);
const cut = (...shapes: P[][]) => shapes.map((s) => d(clip(SOCK, s))).join('');

const SHADE_D = 'M-29 -40L-14 -40L-14 4C-14 20 -6 32 10 36C24 39.500 40 37 50.500 29.500C51.500 38 49 45.500 43 48C33 52.500 6 53 -9 47C-25 41 -31 26 -30 8Z';
const HEEL = cut(circle(-30, 45, 25, 36, 23));
const TOE = cut(circle(62, 32, 28, 36, 32));
const TOE_SHADE = d(clip(clip(SOCK, circle(62, 32, 28, 36, 32)), rect(20, 37, 50, 30)));
const HEEL_SHADE = d(clip(clip(SOCK, circle(-30, 45, 25, 36, 23)), circle(-40, 52, 28)));

/** A wedge of the foot, fanned from the ankle. */
const fan = (a: number, b: number): P[] => {
  const px = 27, py = -13, r = 95, t = (x: number) => (x * Math.PI) / 180;
  return [[px, py], [px + r * Math.cos(t(a)), py + r * Math.sin(t(a))], [px + r * Math.cos(t(b)), py + r * Math.sin(t(b))]];
};
const star = (cx: number, cy: number, r: number, rot = 0): P[] =>
  turn(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r * 0.46 : r; return [cx + q * Math.cos(a), cy + q * Math.sin(a)] as const; }), rot, cx, cy);
const heart = (cx: number, cy: number, s: number, rot = 0) =>
  <path transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${s})`} d="M0 8C-11 1 -9 -8 -4 -8C-1.500 -8 0 -6 0 -4.500C0 -6 1.500 -8 4 -8C9 -8 11 1 0 8Z" />;
const diamond = (cx: number, cy: number, w: number, h: number): P[] => poly(cx, cy - h, cx + w, cy, cx, cy + h, cx - w, cy);
const zig = (y: number, h: number): P[][] => {
  const o: P[][] = [];
  for (let i = 0; i < 11; i++) { const x = -34 + i * 9, up = i % 2 === 0; o.push(up ? poly(x, y, x + 9, y - 8, x + 9, y - 8 + h, x, y + h) : poly(x, y - 8, x + 9, y, x + 9, y + h, x, y - 8 + h)); }
  return o;
};
const line = (x1: number, y1: number, x2: number, y2: number, w: number): P[] => {
  const l = Math.hypot(x2 - x1, y2 - y1), nx = (-(y2 - y1) / l) * w / 2, ny = ((x2 - x1) / l) * w / 2;
  return poly(x1 + nx, y1 + ny, x2 + nx, y2 + ny, x2 - nx, y2 - ny, x1 - nx, y1 - ny);
};

const G = {
  stripes: cut(rect(-40, -24, 60, 8.5), rect(-40, -8, 60, 8.5)),
  hoops: cut(rect(-40, -30, 60, 7), rect(-40, -16, 60, 7), rect(-40, -2, 40, 0.1), fan(151, 161), fan(130, 141), fan(107, 119), fan(84, 96), fan(62, 73)),
  dots: cut(...[[-20, -28], [0, -28], [-10, -15], [9, -14], [-21, -2], [0, -1], [-10, 12], [10, 13], [-22, 24], [-1, 26], [19, 25], [9, 40], [29, 40], [-9, 41], [33, 18]].map(([x, y]) => circle(x!, y!, 5, 18))),
  argyle: cut(diamond(-9, -24, 11, 15), diamond(-9, 6, 11, 15), diamond(-24, -9, 4, 6), diamond(6, -9, 4, 6), diamond(12, 31, 14, 12), diamond(40, 31, 14, 12)),
  argyleLines: cut(line(-33, -58, 26, 23, 1.5), line(15, -58, -44, 23, 1.5), line(-29, 0, 30, 60, 1.5), line(24, 3, -14, 47, 1.5), line(8, 8, 60, 52, 1.5), line(54, 10, 14, 52, 1.5)),
  check: [cut(...[-29, -13, 3].map((x) => rect(x, -60, 8, 130)), rect(19, 0, 8, 60), rect(35, 0, 8, 60)), cut(...[-34, -18, -2, 14, 30, 46].map((y) => rect(-60, y, 130, 8)))] as const,
  zigzag: cut(...zig(-26, 5.5), ...zig(-13, 5.5), ...zig(0, 5.5), ...zig(15, 5.5), ...zig(28, 5.5), ...zig(41, 5.5)),
  waves: cut(rect(-60, 13, 130, 60), ...[-28, -14, 0, 14, 28, 42].map((x) => circle(x, 14, 8, 20))),
  waves2: cut(rect(-60, 30, 130, 60), ...[-21, -7, 7, 21, 35, 49].map((x) => circle(x, 31, 8, 20))),
  halves: cut(poly(-60, -60, -9, -60, -9, 70, -60, 70), poly(-9.500, 14, 8, 60, -20, 60)),
  grid: cut(...[-22, -13, -4, 5, 14, 23, 32, 41].map((x) => rect(x - 0.6, -60, 1.2, 130)), ...[-30, -21, -12, -3, 6, 15, 24, 33, 42].map((y) => rect(-60, y - 0.6, 130, 1.2))),
  flames: 'M-30 8C-31 26 -25 41 -9 47C6 53 33 52.500 43 48C50 44.500 53 38 52 31C47 37 42 36 41 30C40 24 43 20 39 15C32 19 33 30 26 32C19 34 17 26 20 19C10 21 12 33 3 32C-6 31 -1 16 -6 4C-12 10 -12 18 -17 17C-23 16 -18 2 -23 -8C-28 -2 -30 2 -30 8Z',
  flames2: 'M-27 26C-23 37 -17 43.500 -9 47C6 53 33 52.500 43 48C46 46.500 48.500 44 50 41C44 44 38 42 35 37C32 42 25 43 20 38C15 43 6 43 0 37C-5 40 -10 36 -13 28C-17 33 -23 32 -27 26Z',
} as const;

function Pattern({ pattern, accent, base }: { pattern: SockPattern; accent: string; base: string }): JSX.Element | null {
  switch (pattern) {
    case 'plain': return <path d="M-8 -20L-4 -14L0 -20M-8 -11L-4 -5L0 -11" fill="none" stroke={mix(base, C.ink, 0.22)} stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />;
    case 'stripes': return <path d={G.stripes} fill={accent} />;
    case 'hoops': return <path d={G.hoops} fill={accent} />;
    case 'dots': return <path d={G.dots} fill={accent} />;
    case 'argyle': return <><path d={G.argyle} fill={accent} /><path d={G.argyleLines} fill={mix(base, C.cream, 0.75)} /></>;
    case 'check': return <g fill={accent}><path d={G.check[0]} opacity="0.55" /><path d={G.check[1]} opacity="0.55" /></g>;
    case 'zigzag': return <path d={G.zigzag} fill={accent} />;
    case 'stars': return <path fill={accent} d={[star(-16, -24, 7, 10), star(1, -13, 5.5, -8), star(-17, -4, 5, 20), star(-6, 13, 8, -6), star(17, 24, 6.5, 12), star(8, 40, 5, 0), star(-23, 14, 3.5, 0), star(29, 40, 4.5, 20), star(3, -29, 3.5, 0)].map(d).join('')} />;
    case 'hearts': return <g fill={accent}>{heart(-16, -23, 0.85, -10)}{heart(2, -11, 0.7, 12)}{heart(-17, 0, 0.7, 8)}{heart(-3, 17, 0.95, -12)}{heart(19, 26, 0.8, 10)}{heart(8, 41, 0.55, 0)}{heart(30, 40, 0.55, -10)}</g>;
    case 'waves': return <><path d={G.waves} fill={accent} /><path d={G.waves2} fill={mix(accent, C.cream, 0.6)} /></>;
    case 'flames': return <><path d={G.flames} fill={accent} /><path d={G.flames2} fill={mix(accent, C.yellow, 0.75)} /></>;
    case 'halves': return <><path d={G.halves} fill={accent} /><path d="M-9 -38V14L4 48" fill="none" stroke={C.ink} stroke-width="1.6" /><path d="M-13 -31H-5M-13 -22H-5M-13 -13H-5M-13 -4H-5M-13 5H-5M-11 17L-3 13M-7 26L1 22M-4 35L4 31" stroke={C.ink} stroke-width="2" stroke-linecap="round" /></>;
    case 'grid': return <path d={G.grid} fill={accent} opacity="0.55" />;
    case 'holes': return <g>{[[-15, -21, 7, 8, 8], [1, 0, 6, 7, -20], [-14, 18, 9, 7.5, 20], [16, 28, 8, 6, 15], [4, -30, 3.5, 3, 0], [3, 40, 4, 3.2, 0]].map(([x, y, a, b, r], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><ellipse rx={a! + 2} ry={b! + 2} fill={accent} /><ellipse rx={a} ry={b} fill={C.ink} /><path d={`M${-a! - 1} -1L${a! * 0.2} 1M${a! + 1} 2L${a! * 0.2} 3`} stroke={accent} stroke-width="1.300" /></g>))}</g>;
    case 'patch': return <g transform="rotate(-9 -8 -6)"><path d="M-23 -20H6V6H-23Z" fill={accent} /><path d="M-19 -16H2V2H-19Z" fill={mix(accent, C.cream, 0.3)} /><path d="M-17 -23V-17M-9 -23V-17M-1 -23V-17M-17 3V9M-9 3V9M-1 3V9M-26 -13H-20M-26 -4H-20M3 -13H9M3 -4H9" stroke={C.ink} stroke-width="2" stroke-linecap="round" /></g>;
    case 'eyes': return <g>{[[-17, -23, 7.5, 2], [2, -20, 6, -2], [-9, -3, 8, 1], [-20, 14, 5.5, 2], [1, 19, 7.5, -2], [20, 28, 7, 2], [6, 39, 5, 0]].map(([x, y, r, o], i) => (
      <g key={i}><circle cx={x} cy={y} r={r} fill={C.white} /><circle cx={x! + o!} cy={y! + (i % 2 ? 1.500 : -1)} r={r! * 0.48} fill={C.ink} />{i % 3 === 2 && <path d={`M${x! - r! - 0.6} ${y}A${r! + 0.600} ${r! + 0.6} 0 0 1 ${x! + r! + 0.6} ${y}Z`} fill={accent} />}</g>))}</g>;
    case 'lint': return <g>{[[-20, -20, 8], [4, -6, 7], [-14, 10, 9], [10, 26, 8], [32, 22, 7], [-2, -30, 5], [-6, 38, 7], [24, 42, 6], [-31, -2, 5], [12, -26, 4]].map(([x, y, r], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${i * 47})`} fill={i % 2 ? accent : mix(accent, C.cream, 0.35)}><circle r={r! * 0.7} /><circle cx={r! * 0.55} cy={r! * 0.2} r={r! * 0.5} /><circle cx={-r! * 0.5} cy={r! * 0.3} r={r! * 0.55} /><circle cx={r! * 0.05} cy={-r! * 0.55} r={r! * 0.5} /><path d={`M${r! * 0.8} 0Q${r! * 1.6} ${-r! * 0.8} ${r! * 1.3} ${-r!}`} fill="none" stroke={mix(accent, C.ink, 0.25)} stroke-width="1.2" stroke-linecap="round" /></g>))}</g>;
    default: return null;
  }
}

/** Fluff along the edge for the bed sock. */
const FLUFF = SOCK.filter((_, i) => i % 3 === 0).flatMap(([x, y], i, a) => { const [u, v] = a[(i + 1) % a.length]!; const n = Math.max(1, Math.round(Math.hypot(u - x, v - y) / 9)); return Array.from({ length: n }, (_, k) => [x + ((u - x) * k) / n, y + ((v - y) * k) / n] as const); });

/** The sock itself, no <svg>, drawn in -60 -60 120 120. */
export function SockShape({ base, accent, pattern, mirrored, laminated, glow }: { base: string; accent: string; pattern: SockPattern; mirrored?: boolean; laminated?: boolean; glow?: boolean }) {
  // Toe, heel and cuff are cream unless the sock itself is pale.
  const pale = luma(base) > 0.84;
  const trim = pattern === 'plain' ? accent : pale ? (luma(accent) < 0.84 ? accent : '#e9cfa0') : '#fffaf0';
  const trimShade = mix(trim, '#b08a5a', 0.38);
  const invisible = pattern === 'invisible', fluffy = pattern === 'fluffy';
  return (
    <g transform={mirrored ? 'scale(-1 1)' : undefined}>
      {glow && <path d="M-42 -54L-34 -50M-46 -36H-38M20 -54L16 -48M56 4L50 8M62 24H56" stroke={C.yellow} stroke-width="4" stroke-linecap="round" />}
      {invisible ? (
        <>
          <path d={SOCK_D} fill={base} opacity="0.22" />
          <path d={`${SOCK_D}M-32 -53H14V-40H-32Z`} fill="none" stroke={mix(accent, C.ink, 0.35)} stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M22 -34L30 -42M27 -26H37M17 -44V-53" stroke={mix(accent, C.ink, 0.35)} stroke-width="3" stroke-linecap="round" />
        </>
      ) : (
        <>
          {fluffy && <g fill={mix(base, C.ink, 0.12)}>{FLUFF.map(([x, y], i) => <circle key={i} cx={x} cy={y + 1.500} r={i % 2 ? 6.5 : 5} />)}</g>}
          {fluffy && <g fill={base}>{FLUFF.map(([x, y], i) => <circle key={i} cx={x * 0.98} cy={y - 0.5} r={i % 2 ? 6 : 4.6} />)}</g>}
          <path d={SOCK_D} fill={base} />
          <Pattern pattern={pattern} accent={accent} base={base} />
          {pattern !== 'toe' && <><path d={TOE} fill={trim} /><path d={TOE_SHADE} fill={trimShade} /></>}
          {pattern !== 'flames' && pattern !== 'waves' && <><path d={HEEL} fill={trim} /><path d={HEEL_SHADE} fill={trimShade} /></>}
          <path d={SHADE_D} fill={C.ink} opacity="0.13" />
          {fluffy && <path d="M-16 -22q4 -6 8 0M-2 -8q4 -6 8 0M-18 2q4 -6 8 0M0 16q4 -6 8 0M16 28q4 -6 8 0M-8 34q4 -6 8 0" fill="none" stroke={accent} stroke-width="3" stroke-linecap="round" />}
          {pattern === 'toe' && (
            <>
              <path d="M31 17C38 12 53 21 52 32C51 42 42 45 35 41C27 37 25 22 31 17Z" fill={C.ink} />
              <path d="M30 22C40 14 60 18 60 31C60 44 40 45 31 38C26 34 26 26 30 22Z" fill="#ffb48f" />
              <path d="M48 23C55 22 59 26 59 31C59 34 56 36 51 35Z" fill="#ffe3d3" />
              <path d="M37 27q-3 4 0 8" fill="none" stroke="#e08d6a" stroke-width="2" stroke-linecap="round" />
              <path d="M28 15L36 19L31 23L37 28L30 31L35 37L28 42" fill={base} stroke={base} stroke-width="3" stroke-linejoin="round" />
            </>
          )}
          {/* ribbed cuff */}
          <rect x="-34" y="-54" width="50" height="17" rx="6" fill={trim} />
          <path d="M-34 -43H16V-43A6 6 0 0 1 10 -37H-28A6 6 0 0 1 -34 -43Z" fill={trimShade} />
          <path d="M-24 -50V-42M-14.500 -50V-42M-5 -50V-42M4.500 -50V-42" stroke={trimShade} stroke-width="2.600" stroke-linecap="round" />
        </>
      )}
      {laminated && <Sheen />}
    </g>
  );
}

/** Plastic pouch and hard diagonal shine. */
const SHEEN = cut(poly(-34, -10, 16, -60, 30, -60, -34, 4), poly(-34, 12, 28, -50, 34, -50, -34, 18), poly(-6, 60, 60, -6, 60, 10, 10, 60), poly(20, 60, 60, 20, 60, 26, 26, 60));
function Sheen() {
  return <><path d={SHEEN} fill={C.white} opacity="0.5" /><path d="M40 -46L42.500 -39.500L49 -37L42.500 -34.500L40 -28L37.500 -34.500L31 -37L37.500 -39.500Z" fill={C.white} /><path d="M-41 26L-39.500 30.500L-35 32L-39.500 33.500L-41 38L-42.500 33.500L-47 32L-42.500 30.500Z" fill={C.white} /></>;
}

export interface SockProps extends ArtProps { base: string; accent: string; pattern: SockPattern; mirrored?: boolean; laminated?: boolean }
/** Square, 1:1. */
export function Sock({ base, accent, pattern, mirrored, laminated, ...rest }: SockProps) {
  return <Svg vb={ITEM_VB} {...rest}><SockShape base={base} accent={accent} pattern={pattern} mirrored={mirrored} laminated={laminated} /></Svg>;
}
