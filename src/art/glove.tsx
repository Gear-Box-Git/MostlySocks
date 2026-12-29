import type { JSX } from 'preact';
import type { SockPattern } from '../core/types';
import { C, luma, mix, Svg, type ArtProps } from './base';
import { circle, clip, d, outline, poly, rect, turn, type P } from './geom';
import { ITEM_VB } from './sock';

export type GloveKind = 'plain' | 'oven' | 'garden' | 'mitten' | 'fingerless' | 'formal' | 'rubber' | 'boxing' | 'goalie' | 'string' | 'puppet' | 'snow' | 'magician' | 'six' | 'damp' | 'nearly';

type Finger = [x: number, top: number, w: number];
/** Fingers up, thumb on the right: a left hand seen from the back. */
function hand(fs: Finger[], crotch: number, o: { left?: number; right?: number; base?: number; thumb?: number } = {}): P[] {
  const { left = -28, right = 19, base = 33, thumb = 1 } = o;
  const segs: Parameters<typeof outline>[1] = [];
  fs.forEach(([x, top, w], i) => {
    const r = w / 2, a = x - r, b = x + r;
    segs.push(['L', a, i ? crotch : crotch + 4], ['L', a, top + r], ['C', a, top - r * 0.35, b, top - r * 0.35, b, top + r], ['L', b, crotch]);
  });
  const t = (n: number) => 19 + (n - 19) * thumb;
  segs.push(['L', right, 4], ['C', t(24), 5, t(27), -1, t(31), -8], ['C', t(36), -17, t(51), -12, t(47), -1], ['C', t(42), 14, t(34), 26, right - 1, base]);
  return outline([left, base], segs, 10);
}
const STD: Finger[] = [[-22.5, -29, 12.5], [-8.5, -43, 13], [6, -45, 13], [19.500, -35, 12.500]];
const MITT = outline([-27, 33], [['L', -30, -8], ['C', -32, -58, 20, -58, 19, -8], ['L', 19, 2], ['C', 24, 3, 27, -2, 31, -9], ['C', 37, -19, 53, -12, 48, 1], ['C', 43, 15, 34, 26, 18, 33]]);
const SHAPES: Record<GloveKind, P[]> = {
  plain: hand(STD, -6),
  oven: outline([-31, 36], [['L', -34, -6], ['C', -36, -62, 21, -62, 20, -8], ['L', 20, 0], ['C', 25, 0, 28, -5, 32, -12], ['C', 38, -23, 57, -14, 52, 1], ['C', 47, 16, 36, 29, 20, 36]]),
  garden: hand([[-22, -26, 14], [-7.5, -39, 14.500], [7.500, -40, 14.500], [21.500, -31, 13]], -4),
  mitten: MITT, string: MITT,
  fingerless: hand([[-21.500, -15, 13], [-8, -20, 13], [6, -21, 13], [19.500, -17, 12.500]], -4),
  formal: turn(hand([[-15, -44, 8], [-6, -54, 8.500], [3, -55, 8.500], [11.500, -48, 8]], -28, { left: -18, right: 11, base: 24, thumb: 0.62 }).map(([x, y]) => [x, y] as const), 0),
  rubber: hand([[-23, -30, 13.500], [-8.500, -44, 14], [6.500, -46, 14], [20.500, -36, 13]], -5),
  boxing: outline([-24, 32], [['C', -42, 18, -44, -8, -36, -26], ['C', -26, -56, 18, -56, 26, -28], ['C', 34, -38, 52, -26, 47, -8], ['C', 43, 8, 34, 22, 20, 32]]),
  goalie: hand([[-27, -32, 17], [-9.500, -46, 17.500], [8.500, -47, 17.500], [26, -37, 16.500]], -8, { left: -33, right: 26, thumb: 1.12 }),
  puppet: outline([-24, 50], [['L', -26, 4], ['C', -46, -8, -44, -48, -10, -48], ['C', 18, -50, 34, -40, 44, -30], ['C', 54, -22, 46, -14, 34, -15], ['L', 6, -12], ['L', 34, -4], ['C', 46, 0, 44, 12, 32, 11], ['C', 24, 10, 20, 14, 19, 22], ['L', 20, 50]]),
  snow: hand([[-24, -27, 15.500], [-8, -39, 16], [8.500, -40, 16], [24, -31, 15]], -4, { left: -31, right: 24, thumb: 1.06 }),
  magician: hand(STD, -6),
  six: hand([[-26.500, -24, 10], [-15.500, -36, 10], [-4, -43, 10.500], [7.500, -44, 10.500], [18.500, -37, 10], [28.500, -27, 9.500]], -4, { left: -31, right: 26, thumb: 1.03 }),
  damp: hand([[-23, -22, 12.500], [-9, -36, 13], [5.500, -37, 13], [19, -28, 12.500]], -4),
  nearly: hand(STD, -6),
};
export const GLOVE_D = `${d(SHAPES.plain)}M-32 32H22V51H-32Z`;
const memo = new Map<string, string>();
const cut = (kind: GloveKind, key: string, shapes: () => P[][]): string => {
  const k = `${kind}|${key}`;
  let v = memo.get(k);
  if (v === undefined) { v = shapes().map((s) => d(clip(SHAPES[kind], s))).join(''); memo.set(k, v); }
  return v;
};
const grid = (dx: number, dy: number, f: (x: number, y: number, i: number) => P[]): P[][] => {
  const o: P[][] = [];
  for (let r = 0, y = -52; y < 56; y += dy, r++) for (let x = -48 + (r % 2 ? dx / 2 : 0); x < 56; x += dx) o.push(f(x, y, r));
  return o;
};
const star = (cx: number, cy: number, r: number): P[] => Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r * 0.46 : r; return [cx + q * Math.cos(a), cy + q * Math.sin(a)] as const; });

function Pattern({ kind, pattern, accent, base }: { kind: GloveKind; pattern: SockPattern; accent: string; base: string }): JSX.Element | null {
  const p = (key: string, f: () => P[][], fill = accent, opacity?: number) => <path d={cut(kind, key, f)} fill={fill} opacity={opacity} />;
  switch (pattern) {
    case 'stripes': return p('stripes', () => [rect(-60, 4, 78, 8), rect(-60, 18, 80, 8)]);
    case 'hoops': return p('hoops', () => [-44, -28, -12, 4, 20].map((y) => rect(-60, y, 120, 7.500)));
    case 'dots': return p('dots', () => grid(15, 11, (x, y) => circle(x, y, 3.800, 16)));
    case 'check': return <>{p('c1', () => [-50, -34, -18, -2, 14, 30, 46].map((x) => rect(x, -60, 8, 120)), accent, 0.6)}{p('c2', () => [-52, -36, -20, -4, 12, 28].map((y) => rect(-60, y, 120, 8)), accent, 0.6)}</>;
    case 'grid': return p('grid', () => [...Array.from({ length: 13 }, (_, i) => rect(-55 + i * 9, -60, 1.700, 120)), ...Array.from({ length: 13 }, (_, i) => rect(-60, -55 + i * 9, 120, 1.700))], accent, 0.75);
    case 'argyle': return p('argyle', () => grid(21, 14, (x, y) => poly(x, y - 11, x + 7.500, y, x, y + 11, x - 7.500, y)));
    case 'zigzag': return p('zigzag', () => [-30, -14, 2, 18].flatMap((y) => Array.from({ length: 13 }, (_, i) => { const x = -58 + i * 9; return i % 2 ? poly(x, y - 8, x + 9, y, x + 9, y + 6, x, y - 2) : poly(x, y, x + 9, y - 8, x + 9, y - 2, x, y + 6); })));
    case 'waves': return <>{p('w1', () => [rect(-60, 6, 120, 60), ...[-42, -28, -14, 0, 14, 28, 42].map((x) => circle(x, 7, 8, 20))])}{p('w2', () => [rect(-60, 22, 120, 60), ...[-35, -21, -7, 7, 21, 35].map((x) => circle(x, 23, 8, 20))], mix(accent, C.cream, 0.55))}</>;
    case 'halves': return <>{p('half', () => [rect(-60, -60, 55.500, 120)])}<path d="M-4.500 -8V33" stroke={C.ink} stroke-width="1.600" /><path d="M-9 -4H0M-9 5H0M-9 14H0M-9 23H0" stroke={C.ink} stroke-width="2" stroke-linecap="round" /></>;
    case 'stars': return <path fill={accent} d={[star(-16, 8, 7), star(4, 2, 5), star(8, 21, 7), star(-10, 25, 4), star(-8, -28, 4), star(6, -32, 4.500), star(20, -22, 3.500), star(-22, -16, 3.500), star(36, 2, 4.500)].map(d).join('')} />;
    case 'hearts': return <g fill={accent}>{[[-5, -8, 1.900, -6], [-20, -22, 0.7, -14], [10, -30, 0.7, 12], [-18, 18, 0.7, 10], [9, 19, 0.75, -10], [38, -3, 0.7, 20], [-6, -34, 0.6, 0]].map(([x, y, s, r], i) => <path key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} d="M0 8C-11 1 -9 -8 -4 -8C-1.500 -8 0 -6 0 -4.500C0 -6 1.500 -8 4 -8C9 -8 11 1 0 8Z" />)}</g>;
    case 'patch': return <g transform="rotate(-7 -6 10)"><path d="M-19 -2H8V22H-19Z" fill={accent} /><path d="M-19 14H8V22H-19Z" fill={mix(accent, C.ink, 0.14)} /><path d="M-13 -5V1M-5 -5V1M3 -5V1M-13 19V25M-5 19V25M3 19V25M-22 4H-16M-22 13H-16M5 4H11M5 13H11" stroke={C.ink} stroke-width="1.900" stroke-linecap="round" /></g>;
    case 'plain': return <path d="M-17 2V14M-5 -1V14M7 2V14" stroke={mix(base, luma(base) < 0.3 ? C.cream : C.ink, 0.25)} stroke-width="2.600" stroke-linecap="round" />;
    default: return null;
  }
}

const drop = (x: number, y: number, s = 1, fill = '#5cc6ee') => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -7C4 -1 5 1 5 3.500A5 5 0 0 1 -5 3.500C-5 1 -4 -1 0 -7Z" fill={fill} />;

function Cuff({ fill, y = 32, l = -32, r = 22, h = 19, ribs = true }: { fill: string; y?: number; l?: number; r?: number; h?: number; ribs?: boolean }) {
  const sh = mix(fill, C.ink, 0.18), n = Math.floor((r - l) / 10);
  return <><rect x={l} y={y} width={r - l} height={h} rx="6" fill={fill} /><path d={`M${l} ${y + h - 7}H${r}V${y + h - 6}A6 6 0 0 1 ${r - 6} ${y + h}H${l + 6}A6 6 0 0 1 ${l} ${y + h - 6}Z`} fill={sh} />
    {ribs && <path d={Array.from({ length: n - 1 }, (_, i) => `M${l + (i + 1) * ((r - l) / n)} ${y + 5}V${y + h - 5}`).join('')} stroke={sh} stroke-width="2.600" stroke-linecap="round" />}</>;
}

export function GloveShape({ base, accent, pattern, kind = 'plain', mirrored, laminated, glow }: { base: string; accent: string; pattern: SockPattern; kind?: GloveKind; mirrored?: boolean; laminated?: boolean; glow?: boolean }) {
  const S = SHAPES[kind];
  const trim = luma(base) > 0.86 ? accent : '#fffaf0';
  const shade = cut(kind, 'shade', () => [kind === 'formal' ? rect(-60, -60, 47, 120) : rect(-60, -60, kind === 'puppet' ? 30 : 37, 120)]);
  return (
    <g transform={mirrored ? 'scale(-1 1)' : undefined}>
      {glow && <path d="M-44 -34L-37 -29M-50 -8H-42M34 -42L30 -35M52 -28L46 -23M50 24L43 20M-46 22L-39 18" stroke={C.yellow} stroke-width="4" stroke-linecap="round" />}
      {kind === 'string' && <><path d="M-4 48C-10 62 -44 58 -42 40C-40 26 -56 26 -53 12" fill="none" stroke={mix(base, C.ink, 0.25)} stroke-width="4" stroke-linecap="round" /><path d="M-53 12L-57 5M-53 12L-52 3M-53 12L-47 6" stroke={mix(base, C.ink, 0.25)} stroke-width="2" stroke-linecap="round" /></>}
      {kind === 'magician' && <g transform="rotate(38 30 -20)"><rect x="26" y="-52" width="7" height="56" rx="2" fill="#4a3a6a" /><rect x="26" y="-52" width="7" height="11" rx="2" fill={C.white} /></g>}
      {kind === 'formal' && <path d="M-18 -4L-25 54H16L12 -4Z" fill={base} />}
      <path d={d(S)} fill={base} />
      {kind === 'puppet' || kind === 'formal' ? null : <Pattern kind={kind} pattern={pattern} accent={accent} base={base} />}
      <path d={shade} fill={C.ink} opacity="0.13" />
      {kind === 'formal' ? (
        <>
          <path d="M-18 -4L-25 54H-14L-13 -4Z" fill={C.ink} opacity="0.13" />
          <path d="M-19 12Q-6 16 0 11M-20 24Q-8 28 -2 23M-22 38Q-10 42 -3 37" fill="none" stroke={mix(base, C.cream, 0.22)} stroke-width="2.600" stroke-linecap="round" />
          {[2, 14, 26, 38].map((y) => <circle key={y} cx="6" cy={y} r="2.800" fill={accent} />)}
          <rect x="-30" y="46" width="51" height="9" rx="4.500" fill={mix(base, C.white, 0.42)} /><path d="M-30 51H21A4.500 4.500 0 0 1 16.500 55H-25.500A4.500 4.500 0 0 1 -30 51Z" fill={mix(base, C.white, 0.22)} />
        </>
      ) : kind === 'oven' ? (
        <>
          <path d="M-6 50C-6 62 8 62 8 50" fill="none" stroke={accent} stroke-width="4" />
          <Cuff fill={accent} y={33} l={-36} r={25} h={18} ribs={false} />
          <path d="M-17 -36C-10 -42 2 -40 3 -33C4 -27 -4 -25 -9 -27C-16 -26 -22 -31 -17 -36Z" fill="#6b3416" opacity="0.8" />
        </>
      ) : kind === 'rubber' ? (
        <>
          <path d="M-31 30L-37 50H27L21 30Z" fill={base} /><path d="M-31 30L-37 50H-22L-19 30Z" fill={C.ink} opacity="0.13" />
          <rect x="-40" y="45" width="70" height="9" rx="4.500" fill={accent} />
          <path d="M-5 -34V-14M10 -37V-22" stroke={C.white} stroke-width="3.400" stroke-linecap="round" opacity="0.8" />
          {drop(-23, -39, 0.9)}{drop(47, 14, 1)}{drop(52, 32, 0.7)}
          <g fill="none" stroke="#5cc6ee" stroke-width="2.200"><circle cx="-44" cy="-14" r="6" /><circle cx="-50" cy="2" r="3.500" /></g>
        </>
      ) : kind === 'boxing' ? (
        <>
          <path d="M26 -28C22 -20 20 -12 21 -2" fill="none" stroke={mix(base, C.ink, 0.35)} stroke-width="3" stroke-linecap="round" />
          <path d="M-22 -34C-14 -42 0 -42 8 -36" fill="none" stroke={mix(base, C.white, 0.5)} stroke-width="4.500" stroke-linecap="round" />
          <Cuff fill={accent} y={29} l={-28} r={24} h={23} ribs={false} />
          <path d="M-9 33L5 39M5 33L-9 39M-9 41L5 47M5 41L-9 47" stroke={C.red} stroke-width="2.400" stroke-linecap="round" />
        </>
      ) : kind === 'goalie' ? (
        <>
          <Cuff fill={accent} y={29} l={-37} r={30} h={23} ribs={false} />
          <path d="M-37 36H14V45H-37Z" fill={C.white} /><path d="M6 36H14V45H6Z" fill={C.red} />
        </>
      ) : kind === 'puppet' ? (
        <>
          <path d="M6 -12L34 -15C38 -14.500 42 -14.700 44.500 -15.500C42 -9 42 -6 42.500 -1C40 -3 37 -3.300 34 -4Z" fill={C.ink} />
          <path d="M6 -12L30 -7C26 -4 16 -7 6 -12Z" fill={C.pink} />
          <path d="M-34 -36C-42 -44 -40 -52 -36 -54C-35 -48 -31 -46 -28 -46C-31 -54 -26 -60 -20 -59C-22 -52 -18 -50 -14 -49C-14 -56 -8 -60 -2 -57C-6 -53 -5 -49 -2 -47L-20 -38Z" fill={accent} />
          <circle cx="-5" cy="-34" r="11" fill={C.white} /><circle cx="-1" cy="-31" r="5" fill={C.ink} />
          <circle cx="17" cy="-36" r="9.500" fill={C.white} /><circle cx="16" cy="-40" r="4.400" fill={C.ink} />
          <path d="M-23 20H18M-23 30H19" stroke={accent} stroke-width="4" />
          <Cuff fill={accent} y={42} l={-29} r={25} h={12} />
        </>
      ) : (
        <Cuff fill={kind === 'fingerless' || kind === 'nearly' ? mix(base, C.ink, 0.25) : kind === 'garden' ? accent : trim} l={kind === 'snow' ? -36 : kind === 'six' ? -35 : -32} r={kind === 'snow' || kind === 'six' ? 28 : 22} />
      )}
      {kind === 'fingerless' && <g>{([[-21.500, -13], [-8, -18], [6, -19], [19.500, -15]] as const).map(([x, y]) => <g key={x}><rect x={x - 7.500} y={y - 5} width="15" height="7" rx="3.500" fill={accent} /><ellipse cx={x} cy={y - 3.500} rx="5" ry="2" fill={C.ink} /></g>)}<g transform="translate(43 -11) rotate(28)"><rect x="-9" y="-3" width="18" height="7" rx="3.500" fill={accent} /><ellipse cy="-1.500" rx="6" ry="2" fill={C.ink} /></g></g>}
      {kind === 'garden' && <><path d="M-15 -34C-13 -42 -2 -42 -.5 -33C-4 -30 -7 -34 -9 -31C-11 -29 -13 -33 -15 -34Z" fill="#6b4020" /><path d="M0 -35C2 -43 13 -43 15 -34C11 -32 9 -36 6 -32C4 -30 2 -34 0 -35Z" fill="#6b4020" /><path d="M36 -13C42 -18 51 -13 48 -4C44 -4 44 -9 40 -8Z" fill="#6b4020" /><path d="M7 -40C7 -48 8 -52 10 -55" fill="none" stroke="#7cc242" stroke-width="3" stroke-linecap="round" /><path d="M9 -52C2 -60 -5 -57 -6 -55C-2 -50 4 -49 9 -52ZM10 -53C12 -61 20 -60 22 -57C19 -52 14 -51 10 -53Z" fill="#7cc242" /></>}
      {kind === 'snow' && <><path d="M-34 32C-32 27 -26 27 -24 30C-20 25 -12 26 -10 30C-5 25 4 26 6 30C10 26 19 26 22 30C27 28 30 31 28 36H-34Z" fill={C.white} /><path d="M28 44L42 34" stroke={C.ink} stroke-width="2" /><g transform="rotate(16 46 42)"><rect x="37" y="32" width="18" height="24" rx="3" fill={C.orange} /><path d="M40 47L45 39L48 43L50 41L53 47Z" fill={C.white} /><path d="M41 51H51" stroke={C.ink} stroke-width="2" /></g></>}
      {kind === 'magician' && <><g fill={C.yellow}><path d="M47 -56L49.500 -50L56 -48L49.500 -45.500L47 -39L44.500 -45.500L38 -48L44.500 -50ZM-46 -30L-44.500 -26L-40 -24.500L-44.500 -23L-46 -18L-47.500 -23L-52 -24.500L-47.500 -26Z" /></g><circle cx="46" cy="24" r="9" fill="#d99a12" /><circle cx="45" cy="23" r="8" fill={C.yellow} /><path d="M45 18V28" stroke="#d99a12" stroke-width="2.500" stroke-linecap="round" /></>}
      {kind === 'damp' && <>{drop(-40, 6, 0.9)}{drop(-44, 34, 1.1)}{drop(38, 34, 1.200)}{drop(46, 14, 0.7)}<path d="M-34 52C-30 48 24 48 30 52C38 58 -44 60 -34 52Z" fill="#5cc6ee" opacity="0.7" /></>}
      {kind === 'nearly' && <><path d="M-26 -46C-40 -50 -52 -36 -48 -22" fill="none" stroke={C.ink} stroke-width="3" stroke-linecap="round" stroke-dasharray="6 5" /><path d="M-54 -24L-47 -16L-42 -26Z" fill={C.ink} /></>}
      {laminated && <><path d={cut(kind, 'sheen', () => [poly(-60, 0, 0, -60, 14, -60, -60, 14), poly(-60, 22, 22, -60, 28, -60, -60, 28), poly(-20, 60, 60, -20, 60, -6, -6, 60)])} fill={C.white} opacity="0.5" /><path d="M46 -46L48.500 -39.500L55 -37L48.500 -34.500L46 -28L43.500 -34.500L37 -37L43.500 -39.500Z" fill={C.white} /></>}
    </g>
  );
}

export interface GloveProps extends ArtProps { base: string; accent: string; pattern: SockPattern; mirrored?: boolean; laminated?: boolean; kind?: GloveKind }
/** Square, 1:1. A left glove; `mirrored` makes it a right one. */
export function Glove({ base, accent, pattern, mirrored, laminated, kind, ...rest }: GloveProps) {
  return <Svg vb={ITEM_VB} {...rest}><GloveShape base={base} accent={accent} pattern={pattern} kind={kind} mirrored={mirrored} laminated={laminated} /></Svg>;
}
