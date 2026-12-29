import type { JSX } from 'preact';
import type { DennisMood } from '../core/types';
import { C, mix, Svg, type ArtProps } from './base';
import { d, turn, type P } from './geom';
import { StickerShape } from './stickers';

export type DennisSkin = 'soggy' | 'nice' | 'gamer' | 'corporate' | 'idea' | 'pity' | 'tiny';

interface Skin { front: string; side: string; lid: string; lidIn: string; line: string; tape: string; eyelid: string; dark: string; print: string }
const SKINS: Record<DennisSkin, Skin> = {
  soggy: { front: '#d79a55', side: '#b87a3a', lid: '#efbd7c', lidIn: '#c98b48', line: C.ink, tape: '#f9e3c1', eyelid: '#b87a3a', dark: C.ink, print: '#b87a3a' },
  pity: { front: '#cf9f6c', side: '#a97a4c', lid: '#e8c193', lidIn: '#bd8d5b', line: C.ink, tape: '#f9e3c1', eyelid: '#a97a4c', dark: C.ink, print: '#a97a4c' },
  nice: { front: '#fffdf6', side: '#e2d8c4', lid: '#ffffff', lidIn: '#ece3d0', line: C.ink, tape: C.gold, eyelid: '#e9dcc0', dark: '#8a5a00', print: '#e2d8c4' },
  gamer: { front: '#35275a', side: '#1e1236', lid: C.lime, lidIn: '#9ccc1f', line: C.ink, tape: '#c9bfdc', eyelid: '#5a4591', dark: '#120a22', print: '#1e1236' },
  corporate: { front: '#8f9bad', side: '#66717f', lid: '#b9c3d0', lidIn: '#7b8797', line: C.ink, tape: '#ece4d2', eyelid: '#66717f', dark: C.ink, print: '#66717f' },
  idea: { front: C.yellow, side: '#ffc928', lid: '#fff07a', lidIn: '#ffd21a', line: C.ink, tape: '#fff6c4', eyelid: '#f2b90f', dark: C.ink, print: '#f2b90f' },
  tiny: { front: '#ff5fa3', side: '#d93a80', lid: C.lime, lidIn: '#9ccc1f', line: C.ink, tape: '#ffd9ea', eyelid: '#c42f70', dark: C.ink, print: '#d93a80' },
};

interface Face {
  /** Eye radii. */ rx: number; ry: number;
  /** Upper lid height at [outer, inner] of each eye, -1 open to 1 shut. */ l?: [number, number]; r?: [number, number];
  /** Raised lower lids, 0..1. */ cheek?: number;
  /** Eyebrows: [height above the eye, tilt] with + tilt = worried, - = cross. */ bl?: [number, number]; br?: [number, number];
  pupil: number; px?: number; py?: number;
  /** Flap angle in degrees when shut (lift) and when open (extra). */ shut: number; open: number;
}
const FACES: Record<DennisMood, Face> = {
  meh: { rx: 23, ry: 20, l: [0.02, -0.08], r: [-0.12, 0.02], pupil: 8.5, py: 4, shut: 0, open: -8 },
  happy: { rx: 23, ry: 23, cheek: 0.42, bl: [31, 6], br: [31, 6], pupil: 10, py: -2, shut: 7, open: 4 },
  /** Plain delight: wide eyes, no brows, a mouth like half a plate. */
  grin: { rx: 23, ry: 25.5, pupil: 9, shut: 14, open: 10 },
  wow: { rx: 23, ry: 27, bl: [35, 5], br: [37, 5], pupil: 8, shut: 17, open: 14 },
  sulk: { rx: 22, ry: 20, l: [0.18, -0.42], r: [0.18, -0.42], bl: [22, 16], br: [22, 16], pupil: 8.5, px: -5, py: 7, shut: -3, open: -30 },
  burp: { rx: 0, ry: 0, bl: [20, -10], br: [20, -10], pupil: 0, shut: 24, open: 20 },
  suspicious: { rx: 23, ry: 21, l: [0.2, 0.3], r: [-0.55, -0.3], bl: [17, -8], br: [31, 9], pupil: 8, px: 7, py: 2, shut: 0, open: -4 },
  sleepy: { rx: 22, ry: 20, l: [0.62, 0.52], r: [0.68, 0.6], pupil: 8, py: 12, shut: -2, open: -36 },
  tender: { rx: 23, ry: 23.5, l: [-0.62, -0.95], r: [-0.62, -0.95], bl: [29, 14], br: [29, 14], pupil: 14, py: 1, shut: 4, open: 0 },
};

/** The part of an ellipse above (or below) a slanted line. a and b are heights at its left and right edge. */
function cap(cx: number, cy: number, rx: number, ry: number, a: number, b: number, below = false): string {
  const x = (t: number) => Math.sqrt(Math.max(0, 1 - t * t)) * rx, m = (a + b) / 2, big = below ? m < 0 : m > 0;
  return `M${cx - x(a)} ${cy + a * ry}A${rx} ${ry} 0 ${big ? 1 : 0} ${below ? 0 : 1} ${cx + x(b)} ${cy + b * ry}Z`;
}

const EYE = { l: -35, r: 29, y: -17 } as const;

function Eye({ side, f, s, look, skin }: { side: 'l' | 'r'; f: Face; s: Skin; look: number; skin: DennisSkin }) {
  const cx = EYE[side], cy = EYE.y, m = side === 'l' ? 1 : -1;
  const k = skin === 'tiny' ? 1.14 : 1, rx = f.rx * k, ry = f.ry * k, lid = f[side];
  const a = lid ? (m > 0 ? lid[0] : lid[1]) : 0, b = lid ? (m > 0 ? lid[1] : lid[0]) : 0;
  if (!rx) { // squeezed shut
    return <path d={`M${cx - 15 * m} ${cy - 13}L${cx + 13 * m} ${cy}L${cx - 15 * m} ${cy + 12}`} fill="none" stroke={skin === 'gamer' ? C.cream : s.line} stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />;
  }
  const px = Math.max(-1, Math.min(1, look)) * (rx - f.pupil * k - 2) + (look ? 0 : (f.px ?? 0) + m * 2);
  return (
    <g>
      {(skin === 'nice' || skin === 'idea') && <ellipse cx={cx} cy={cy + 1} rx={rx + 2.5} ry={ry + 2.5} fill={skin === 'nice' ? '#e9dcc0' : '#f2b90f'} />}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={C.white} />
      <g class="a-look" style={{ transform: `translate(${px.toFixed(1)}px, ${f.py ?? 0}px)` }}>
        <circle cx={cx} cy={cy} r={f.pupil * k} fill={C.ink} />
        <circle cx={cx + f.pupil * 0.32} cy={cy - f.pupil * 0.36} r={f.pupil * (f.pupil > 12 ? 0.36 : 0.28)} fill={C.white} />
        {f.pupil > 12 && <circle cx={cx - f.pupil * 0.36} cy={cy + f.pupil * 0.4} r={f.pupil * 0.18} fill={C.white} />}
      </g>
      {f.cheek && <path d={cap(cx, cy, rx + 0.8, ry + 0.8, f.cheek, f.cheek, true)} fill={s.front} />}
      {f.cheek && <path d={`M${cx - rx * 0.9} ${cy + ry * f.cheek + 1}Q${cx} ${cy + ry * f.cheek - 5} ${cx + rx * 0.9} ${cy + ry * f.cheek + 1}V${cy + ry * f.cheek + 5}H${cx - rx * 0.9}Z`} fill={s.front} />}
      {lid && <path d={cap(cx, cy, rx + 0.8, ry + 0.8, a, b)} fill={s.eyelid} />}
      {lid && a + b > 0.9 && <path d={`M${cx - rx * 0.72} ${cy + ry * 0.72}l-4 5M${cx} ${cy + ry}v6M${cx + rx * 0.72} ${cy + ry * 0.72}l4 5`} stroke={s.line} stroke-width="3" stroke-linecap="round" />}
      <g class={`a-blink${side === 'r' ? ' a-blink-r' : ''}`}>
        <ellipse cx={cx} cy={cy} rx={rx + 0.8} ry={ry + 0.8} fill={s.eyelid} />
        <path d={`M${cx - rx} ${cy + 4}Q${cx} ${cy + ry * 0.7 + 4} ${cx + rx} ${cy + 4}`} fill="none" stroke={s.line} stroke-width="4" stroke-linecap="round" />
      </g>
    </g>
  );
}

function Brow({ side, at, line }: { side: 'l' | 'r'; at: [number, number]; line: string }) {
  const cx = EYE[side], m = side === 'l' ? 1 : -1, y = EYE.y - at[0], t = at[1] * 0.5;
  return <path d={`M${cx - 15 * m} ${y + t}Q${cx} ${y - (at[1] < 0 ? 0 : 5)} ${cx + 15 * m} ${y - t}`} fill="none" stroke={line} stroke-width="6" stroke-linecap="round" />;
}

const MX = -3;
/** Mouths hang from y = 28 or so, around x = -3. */
function Mouth({ mood, line, talking, tongue, skin }: { mood: DennisMood; line: string; talking?: boolean; tongue?: boolean; skin: DennisSkin }): JSX.Element {
  if (tongue) {
    return <g><path d={`M${MX - 37} 14Q${MX} 6 ${MX + 37} 14Q${MX + 43} 36 ${MX + 36} 44H${MX - 36}Q${MX - 43} 36 ${MX - 37} 14Z`} fill="#1c0d03" />
      <path d={`M${MX - 27} 28Q${MX} 20 ${MX + 27} 28Q${MX + 36} 62 ${MX + 62} 104H${MX - 62}Q${MX - 36} 62 ${MX - 27} 28Z`} fill={C.pink} />
      <path d={`M${MX} 30V104`} stroke={C.pinkDark} stroke-width="5" stroke-linecap="round" /></g>;
  }
  if (talking) {
    const smile = mood === 'happy' || mood === 'grin' || mood === 'wow' || mood === 'tender';
    return <g transform={`translate(${MX} 24)`}><g class="a-talk">{smile
      ? <><path d="M-28 0Q0 5 28 0Q30 34 0 36Q-30 34 -28 0Z" fill="#1c0d03" /><path d="M-17 27Q0 13 17 27Q9 35 0 36Q-9 35 -17 27Z" fill={C.pink} /></>
      : <><path d="M-22 6Q-20 -2 0 -2Q20 -2 22 6Q24 30 0 31Q-24 30 -22 6Z" fill="#1c0d03" /><path d="M-13 25Q0 14 13 25Q7 30.500 0 31Q-7 30.500 -13 25Z" fill={C.pink} /></>}</g></g>;
  }
  const lip = skin === 'gamer' ? C.cream : line;
  const stroke = { fill: 'none', stroke: lip, 'stroke-width': 6.5, 'stroke-linecap': 'round' as const, 'stroke-linejoin': 'round' as const };
  switch (mood) {
    case 'happy': return <g><path d="M-37 23Q-3 31 31 23Q33 60 -3 62Q-39 60 -37 23Z" fill="#1c0d03" /><path d="M-32 25.500Q-3 31.500 26 25.500L25 32Q-3 37 -31 32Z" fill={C.white} /><path d="M-23 52Q-3 36 17 52Q9 61.500 -3 62Q-15 61.500 -23 52Z" fill={C.pink} /></g>;
    case 'grin': return <g><path d="M-37 21Q-38 16 -32 16.500Q-3 21 26 16.500Q32 16 31 21Q32 65 -3 66Q-38 65 -37 21Z" fill="#1c0d03" /><path d="M-24 56Q-3 34 18 56Q10 65.500 -3 66Q-16 65.500 -24 56Z" fill={C.pink} /></g>;
    case 'wow': return <g><path d="M-34 27Q-32 14 -3 14Q26 14 28 27Q36 68 -3 70Q-42 68 -34 27Z" fill="#1c0d03" /><path d="M-26 60Q-3 38 20 60Q12 69 -3 70Q-18 69 -26 60Z" fill={C.pink} /></g>;
    case 'sulk': return <g><path d="M-27 43Q-3 20 21 43" {...stroke} /><path d="M-13 51Q-3 46 7 51" {...stroke} stroke-width="4.500" /></g>;
    case 'burp': return <g><path d="M-25 34C-27 16 21 16 19 34C24 60 -30 60 -25 34Z" fill="#1c0d03" /><path d="M-15 47Q-3 36 9 47Q-3 57 -15 47Z" fill={C.pink} />
      <g class="a-puff"><path d="M40 46C26 46 26 28 40 29C40 14 60 12 64 24C78 16 90 32 80 42C88 56 68 64 61 55C54 63 40 60 40 46Z" fill="#e3ecae" /><path d="M50 42q6 -8 12 0" fill="none" stroke="#a9b765" stroke-width="4" stroke-linecap="round" /><circle cx="29" cy="24" r="6" fill="#e3ecae" /><circle cx="93" cy="24" r="5" fill="#e3ecae" /></g></g>;
    case 'suspicious': return <path d="M-28 38C-17 29 -10 42 0 35C8 29 14 34 21 27" {...stroke} />;
    case 'sleepy': return <g><path d="M-14 35Q-3 27 8 35Q9 46 -3 46Q-15 46 -14 35Z" fill="#1c0d03" /><path d="M6 41C6 48 13 50 11 57C9 62 3 60 4 54C5 49 3 47 3 43Z" fill="#8bd8f5" /></g>;
    case 'tender': return <g><path d="M-22 32Q-3 48 16 32" {...stroke} /><path d="M-26 34Q-24 30 -21 29M20 34Q18 30 15 29" {...stroke} stroke-width="4.500" /></g>;
    default: return <path d="M-32 41Q-10 27 26 39" {...stroke} />;
  }
}

/** One lid flap. Drawn for the left side with its hinge on (0,0); the right is a mirror. The hinge edge stays put and the free edge swings. */
function Flap({ s, open, angle, right, skin, plain }: { s: Skin; open?: boolean; angle: number; right?: boolean; skin: DennisSkin; plain?: boolean }) {
  const dash = skin === 'idea' ? { stroke: C.ink, 'stroke-width': 4, 'stroke-dasharray': '10 7', 'stroke-linejoin': 'round' as const, 'stroke-linecap': 'round' as const } : {};
  const edge = mix(s.lid, C.white, 0.45), fancy = !plain && skin !== 'idea';
  const A: P = [0, 0], B: P = [29, -19], [O, Q] = turn([[-54, -45], [35, -68]], angle, 14, -10) as [P, P];
  /** u runs along the hinge, v from hinge to free edge. */
  const at = (u: number, v: number): P => { const x0 = A[0] + (B[0] - A[0]) * u, y0 = A[1] + (B[1] - A[1]) * u, x1 = O[0] + (Q[0] - O[0]) * u, y1 = O[1] + (Q[1] - O[1]) * u; return [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v]; };
  const mark = (u: number, w: number) => { const [a, b] = [at(u, 0.62), at(w, 0.62)]; return `M${a.join(' ')}L${b.join(' ')}`; };
  return (
    <g transform={right ? 'translate(100 -70) scale(-1 1)' : 'translate(-100 -70)'}>
      <g class={right ? 'a-flap a-flap-r' : 'a-flap'}>
        {open ? (
          <g class="a-flap-pop">
            <path d={d([A, B, Q, O])} fill={s.lid} {...dash} />
            {fancy && <><path d={d([A, B, at(1, 0.2), at(0, 0.24)])} fill={s.lidIn} /><path d={d([at(0, 0.9), at(1, 0.9), Q, O])} fill={edge} />
              <path d={mark(0.26, 0.44) + mark(0.58, 0.76)} stroke={s.lidIn} stroke-width="4" stroke-linecap="round" /></>}
          </g>
        ) : (
          <g transform={`rotate(${-angle})`}>
            <path d={right ? 'M0 0L15 -24L97 -15L99.500 0Z' : 'M0 0L17 -21L98 -15L99.500 0Z'} fill={s.lid} {...dash} />
            {fancy && <><path d={right ? 'M15 -24L97 -15L97.500 -11L13 -20Z' : 'M17 -21L98 -15L98.500 -11L14.500 -17Z'} fill={edge} /><path d="M0 0L2.500 -4H99L99.500 0Z" fill={s.lidIn} /></>}
          </g>
        )}
      </g>
    </g>
  );
}

const TIE = <><path d="M-24 66L-3 74L18 66L20 84H-26Z" fill={C.white} /><path d="M-24 66L-3 74L-14 84L-28 78ZM18 66L-3 74L8 84L22 78Z" fill="#e6e9ee" /><path d="M-10 72H4L6 79L-3 84L-12 79Z" fill="#b3202a" /><path d="M-9 80L3 80L11 104L-3 114L-17 104Z" fill={C.red} /><path d="M-13 93L5 85.500L7.500 92L-15.500 101Z" fill="#b3202a" /></>;

export interface DennisFigureProps { skin: DennisSkin; mood: DennisMood; open?: boolean; /** Shut, but not quite: the lids lift and light gets out. */ ajar?: boolean; look?: number; talking?: boolean; tongue?: boolean; stickers?: readonly string[]; tie?: boolean; plain?: boolean; shadow?: boolean }

const SLOTS: [number, number, number, number][] = [[-77, 59, 1, -10], [79, 38, 0.82, 6], [-81, -14, 0.8, 9], [79, -6, 0.82, -8], [42, 66, 0.86, 8], [80, -48, 0.76, 5], [-82, -51, 0.72, -14], [79, 68, 0.7, -5]];

/** Dennis with no <svg>. Body from (-100,-70) to (100,84); open flaps reach (-150,-135). */
export function DennisFigure({ skin, mood, open, ajar: lifted, look = 0, talking, tongue, stickers, tie, plain, shadow = true }: DennisFigureProps): JSX.Element {
  const s = SKINS[skin] ?? SKINS.soggy;
  let f = FACES[mood] ?? FACES.meh;
  // The office never quite leaves his face.
  if (skin === 'corporate' && (mood === 'meh' || mood === 'suspicious')) f = { ...f, bl: [21, -13], br: [21, -13], l: f.l ?? [0, 0], r: [0.05, 0.05] };
  const ajar = lifted && !open; const lift = ajar ? 21 : f.shut;
  const cardboard = skin === 'soggy' || skin === 'pity';
  const browInk = skin === 'gamer' ? C.cream : s.line;
  const body = skin === 'soggy' ? 'M-100 -70H100L97 62Q99 82 88 84L-70 84.500Q-94 87 -103 80Q-97 70 -97.500 56Z'
    : skin === 'pity' ? 'M-100 -70H100L96 84H-96L-97.500 34L-91 26L-98.500 16Z' : 'M-100 -70H100L96 84H-96Z';
  return (
    <g>
      {shadow && (skin === 'soggy'
        ? <><ellipse cx="2" cy="85" rx="122" ry="11" fill={C.ink} opacity="0.22" /><path d="M-122 86C-124 78 -98 80 -80 82C-60 84 -52 92 -62 95C-80 99 -118 97 -122 86Z" fill="#8bc9e0" /></>
        : <ellipse cx="2" cy="85" rx="120" ry="11" fill={C.ink} opacity="0.22" />)}
      <g transform="translate(0 84)"><g class="a-breathe"><g transform="translate(0 -84)">
        {skin === 'nice' && !plain && !ajar && (open
          ? <g class="a-glow" fill={C.gold}><path d="M-52 -92L-64 -134L-44 -138ZM-28 -92L-30 -141H-10L-14 -92ZM8 -92L14 -141H34L26 -92ZM48 -92L52 -136L70 -130Z" /></g>
          : <g class="a-glow" fill={C.gold}><path d="M-6 -88L-12 -128L-1 -128ZM5 -88L6 -124L16 -122ZM-16 -87L-38 -116L-28 -120ZM16 -88L30 -120L40 -114Z" /></g>)}
        {/* the dark inside */}
        <path d="M-100 -70L-72 -90H72L100 -70Z" fill={skin === 'nice' ? '#ffc400' : s.dark} />
        {ajar && <><path d="M-99 -70L-18 -112H18L99 -70Z" fill="#ffb800" /><path d="M-84 -70L-14 -112H14L84 -70Z" fill="#fff0a0" /></>}
        {open && skin !== 'idea' && !plain && <path d="M-72 -90H72L76 -87H-76Z" fill={s.side} />}
        <Flap s={s} open={open} angle={open ? f.open : Math.max(lift, 0)} skin={skin} plain={plain} />
        <Flap s={s} open={open} angle={open ? f.open + (mood === 'meh' ? -6 : 0) : Math.max(ajar ? lift : lift * 0.8, 0)} right skin={skin} plain={plain} />
        <path d={body} fill={s.front} {...(skin === 'idea' ? { stroke: C.ink, 'stroke-width': 5, 'stroke-dasharray': '14 9', 'stroke-linejoin': 'round' as const, 'stroke-linecap': 'round' as const } : {})} />
        {skin !== 'idea' && <path d={skin === 'soggy' ? 'M61 -70H100L97 62Q99 82 88 84L66 84.500Z' : 'M61 -70H100L96 84H66Z'} fill={s.side} />}
        {!plain && skin === 'soggy' && <><path d="M-98 38C-88 30 -84 44 -72 42C-60 40 -58 54 -46 56C-34 58 -32 70 -34 84.300L-70 84.500Q-94 87 -103 80Q-97 70 -97.500 56Z" fill="#bd8443" /><path d="M-97.500 50C-89 44 -84 56 -74 54C-62 53 -60 66 -52 68C-45 70 -45 78 -46 84.400L-70 84.500Q-94 87 -103 80Q-97 70 -97.500 56Z" fill="#a9712f" />
          <path d="M97.500 40C90 34 86 46 80 48C74 50 74 60 76 84L88 84Q99 82 97 62Z" fill="#9c662b" /></>}
        {!plain && skin === 'pity' && <path d="M-97.500 34L-91 26L-98.500 16L-80 22Z" fill={s.side} />}
        {/* printing on the card */}
        {!plain && (skin === 'corporate' || skin === 'pity') && !stickers?.length && <path d="M-96.500 58H-64V64H-96ZM-95.500 69H-74V75H-95Z" fill={s.print} />}
        {!plain && cardboard && !stickers?.length && <g fill={s.eyelid} opacity="0.9" transform="translate(80 -34)"><path d="M-9 0L-4 -9L1 0H-2V10H-6V0ZM3 0L8 -9L13 0H10V10H6V0ZM-9 14H13V17.500H-9Z" /></g>}
        {skin === 'corporate' && !plain && !stickers?.length && <g transform="translate(79 -8)"><path d="M-8 2V-16M0 2V-20M8 2V-13" stroke={C.ink} stroke-width="5" stroke-linecap="round" /><path d="M-8 2V-8M8 2V-6" stroke={C.red} stroke-width="5" /><path d="M-14 -2L13 -5V17L0 22L-13 19Z" fill={s.lidIn} /></g>}
        {skin === 'gamer' && !plain && <>
          <path d="M71 -52L92 -60V-54L71 -46ZM71 -40L92 -48V-42L71 -34ZM71 -28L92 -36V-30L71 -22Z" fill="#35275a" />
          <path d="M-96 74H66L66.300 84H-95.700Z" fill="#1e1236" />
          {[C.pink, C.orange, C.yellow, C.lime, C.blue, '#a884ff', C.pink].map((c, i) => <rect key={i} class={`a-led a-led-${i % 3}`} x={-90 + i * 22.500} y="76" width="15" height="6" rx="3" fill={c} />)}
          <circle cx="81" cy="34" r="8" fill={C.lime} class="a-led a-led-1" /><path d="M81 29V34M77.500 31.500A4.500 4.500 0 1 0 84.500 31.500" fill="none" stroke="#1e1236" stroke-width="2.200" stroke-linecap="round" />
          <path d="M-90 -56L-80 -50L-90 -44M-80 -56L-70 -50L-80 -44" fill="none" stroke={C.lime} stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" /></>}
        {skin === 'nice' && !plain && <><path d="M-88.500 -70H-70L-68.500 84H-86Z" fill={C.gold} /><path d="M-88.500 -70H-83L-81 84H-86Z" fill="#e8a800" /></>}
        {skin === 'tiny' && !plain && <path d="M-88 66l5 -6l5 6l-5 6ZM-72 71l3.500 -4l3.500 4l-3.500 4Z" fill={C.lime} />}
        {/* tape, or a bow for the fancy one */}
        {skin === 'nice'
          ? <g transform="translate(-78 -72)"><path d="M0 0C-22 -22 -36 -14 -33 -2C-31 9 -14 8 0 0Z" fill={C.yellow} /><path d="M0 0C18 -26 34 -20 32 -7C30 6 14 8 0 0Z" fill={C.yellow} /><path d="M0 0C-14 -9 -23 -9 -25 -4C-22 2 -10 3 0 0ZM0 0C12 -11 21 -13 24 -8C22 -1 10 3 0 0Z" fill="#e8a800" /><path d="M-2 0L-20 24L-10 22L-5 29L3 4ZM2 0L16 26L18 16L28 17L6 -2Z" fill={C.gold} /><circle r="7" fill={C.yellow} /><circle r="7" cy="1.500" fill="#e8a800" opacity="0.4" /></g>
          : skin !== 'idea' || !plain ? <path d="M-17 -70H12V-47L6.500 -52.500L1.500 -46L-3.500 -52L-9 -46L-13 -51.500L-17 -48Z" fill={s.tape} /> : null}
        {skin === 'pity' && !plain && <>
          <g transform="translate(-74 -44) rotate(-32)"><rect x="-21" y="-8" width="42" height="16" rx="8" fill="#f7b894" /><rect x="-7" y="-8" width="14" height="16" fill="#ffd9c4" /><path d="M-15 -2v.1M-15 3v.1M15 -2v.1M15 3v.1" stroke="#c9805a" stroke-width="2.600" stroke-linecap="round" /></g>
          <g transform="translate(79 30) rotate(8)"><circle r="19" fill={C.white} /><circle r="16.500" fill={C.yellow} /><circle cx="-5" cy="-3" r="2.200" fill={C.ink} /><circle cx="5" cy="-3" r="2.200" fill={C.ink} /><path d="M-6 7Q0 2 6 7" fill="none" stroke={C.ink} stroke-width="2.600" stroke-linecap="round" /><path d="M5 0C8 4 8 6 6.500 7A2 2 0 0 1 4 5Z" fill={C.blue} /></g></>}
        {stickers?.slice(0, SLOTS.length).map((id, i) => { const [x, y, k, r] = SLOTS[i]!; return <g key={id} transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}><StickerShape id={id} /></g>; })}
        {(tie || skin === 'corporate') && <g transform="translate(-3 84) scale(.88) translate(3 -114)">{TIE}</g>}
        {/* face */}
        {(mood === 'happy' || mood === 'tender') && !talking && <g fill={skin === 'tiny' ? '#ff97c4' : C.pink} opacity={skin === 'gamer' ? 0.9 : 0.55}><ellipse cx="-61" cy="16" rx="10" ry="6" /><ellipse cx="50" cy="16" rx="10" ry="6" /></g>}
        {mood === 'burp' && <g fill="#8fae3c" opacity="0.5"><ellipse cx="-50" cy="12" rx="13" ry="9" /><ellipse cx="44" cy="8" rx="13" ry="9" /></g>}
        <Eye side="l" f={f} s={s} look={look} skin={skin} />
        <Eye side="r" f={f} s={s} look={look} skin={skin} />
        {f.bl && <Brow side="l" at={f.bl} line={browInk} />}
        {f.br && <Brow side="r" at={f.br} line={browInk} />}
        <g transform={skin === 'corporate' || tie ? 'translate(0 -4) scale(1 .92)' : undefined}><Mouth mood={mood} line={s.line} talking={talking} tongue={tongue} skin={skin} /></g>
        {mood === 'tender' && !talking && <path d="M52 -2C56 5 57 7 57 9.500A4.800 4.800 0 0 1 47.500 9.500C47.500 7 48.500 5 52 -2Z" fill="#8bd8f5" />}
        {mood === 'sleepy' && !plain && <g class="a-zz" fill={skin === 'idea' ? C.ink : C.cream}><path d="M66 -104H90L74 -84H91V-77H63L79 -97H66ZM98 -128H114L104 -114H115V-109H96L106 -123H98Z" /></g>}
        {skin === 'idea' && !plain && !open && <path class="a-glow" d="M-128 -60L-116 -56M-126 -18H-113M-122 24L-111 20M128 -60L116 -56M126 -18H113M122 24L111 20" stroke={C.ink} stroke-width="5" stroke-linecap="round" />}
      </g></g></g>
    </g>
  );
}

export interface DennisProps extends ArtProps { skin?: DennisSkin; mood?: DennisMood; open?: boolean; ajar?: boolean; look?: number; talking?: boolean; stickers?: readonly string[]; tie?: boolean; tongue?: boolean; shadow?: boolean }
export const DENNIS_VB = [-155, -142, 310, 242] as const;
/** 310:242. Feet are 6% above the bottom edge. */
export function Dennis({ skin = 'soggy', mood = 'meh', open, ajar, look, talking, stickers, tie, tongue, shadow, ...rest }: DennisProps) {
  const plain = typeof rest.size === 'number' && rest.size < 52;
  return <Svg vb={plain && !open ? [-116, -108, 232, 208] : DENNIS_VB} {...rest}><DennisFigure {...{ skin, mood, open, ajar, look, talking, stickers, tie, tongue, plain, shadow }} /></Svg>;
}
