import { Fragment, type JSX } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { C, Letters, Svg, type ArtProps } from './base';
import { clip, circle, d, rect, type P } from './geom';
import { GloveShape } from './glove';
import { GlovePicture, KEEPSAKE_ART, Ledge, MINI_GLOVE, PairOnPegs } from './keepsakes';
import { RaccoonFigure } from './raccoon';
import { SOCK } from './sock';
import { StickerShape } from './stickers';

const W = { skirt: '#fff3dc', skirt2: '#dccba6', floor: '#a5683b', floor2: '#93592f', gap: '#7a4722', wood: '#c98a45', woodD: '#a56a2e', woodL: '#e3ab66', metal: '#8f9bad', metalD: '#66717f', metalL: '#b9c3d0' } as const;
/** The gloves run has different wallpaper, so nobody wonders which run they are in. */
const PAPER = { socks: ['#7ccad2', '#70bfc8', '#5aa9b3'], gloves: ['#c3b1ec', '#b8a4e6', '#9780d0'] } as const;
/** How things stand in the story. `pair`: his sock is home. `gloves`: which half of that run we are in, if any. */
interface Mood { pair: boolean; gloves: 'no' | 'on' | 'done' }

// --------------------------------------------------------------- objects
// Each is drawn standing on (0,0), or hanging from it, and never needs another upgrade to make sense.
const drawer = (y: number, w: number, h: number) => <g key={y}><rect x={-w / 2} y={y} width={w} height={h} rx="5" fill={W.woodL} /><path d={`M${-w / 2} ${y + h - 6}H${w / 2}V${y + h}H${-w / 2}Z`} fill={W.woodD} opacity="0.5" /><circle cy={y + h / 2} r="6" fill={C.gold} /></g>;

const HIS = { base: '#18b7e8', accent: '#fff3dc', pattern: 'stripes' } as const;
const OBJECTS: Record<string, (m: Mood) => JSX.Element> = {
  lamp: () => (
    <g><path class="a-glow" d="M-52 -232L-110 0H110L52 -232Z" fill={C.yellow} opacity="0.3" />
      <path d="M0 -10V-250" stroke={C.ink} stroke-width="9" /><path d="M-34 0C-34 -16 34 -16 34 0Z" fill={C.ink} />
      <path d="M-30 -312H30L58 -228H-58Z" fill={C.orange} /><path d="M12 -312H30L58 -228H28Z" fill="#dd7413" /><path d="M-54 -240H54L58 -228H-58Z" fill={C.yellow} />
      <path d="M-26 -290L-12 -276M-24 -274L-14 -290" stroke={C.cream} stroke-width="5" stroke-linecap="round" /><path d="M36 -228V-196" stroke={C.ink} stroke-width="2.500" /><circle cx="36" cy="-192" r="5" fill={C.pink} /></g>),
  rug: () => (
    <g><ellipse rx="330" ry="66" fill="#b02a63" /><ellipse rx="330" ry="60" cy="-4" fill={C.pink} /><ellipse rx="272" ry="46" cy="-4" fill={C.cream} /><ellipse rx="250" ry="41" cy="-4" fill={C.violet} /><ellipse rx="150" ry="24" cy="-4" fill={C.yellow} /><ellipse rx="112" ry="16" cy="-4" fill={C.pink} />
      <path d="M178 14C196 2 232 6 236 20C240 34 200 36 186 30C176 26 170 20 178 14Z" fill="#6b3416" opacity="0.75" /><circle cx="252" cy="8" r="6" fill="#6b3416" opacity="0.75" /></g>),
  fan: () => (
    <g><path d="M-34 0C-34 -14 34 -14 34 0Z" fill={W.metalD} /><path d="M0 -8V-40" stroke={W.metalD} stroke-width="11" /><circle cy="-82" r="50" fill={C.cream} /><circle cy="-82" r="43" fill="#3a4a55" />
      <g transform="translate(0 -82)"><g class="a-fan">{[0, 120, 240].map((r) => <path key={r} transform={`rotate(${r})`} d="M0 0C-20 -12 -18 -38 -2 -38C14 -38 14 -16 0 0Z" fill={C.blue} />)}</g><circle r="10" fill={C.red} /><path d="M-30 -31L30 31M30 -31L-30 31M0 -43V43M-43 0H43" stroke={C.cream} stroke-width="2.500" /></g>
      <path d="M58 -112H88M62 -88H100M58 -62H84" stroke={C.white} stroke-width="6" stroke-linecap="round" /></g>),
  'label-maker': () => (
    <g><path d="M-44 0V-34C-44 -46 -34 -52 -24 -52H22C38 -52 46 -40 46 -28V0Z" fill={C.violet} /><path d="M26 -52C40 -50 46 -40 46 -28V0H30Z" fill="#6a3fd0" /><rect x="-32" y="-43" width="46" height="16" rx="3" fill={C.lime} /><path d="M-26 -35H2" stroke={C.ink} stroke-width="4" />
      <g fill={C.cream}><circle cx="-27" cy="-14" r="5" /><circle cx="-12" cy="-14" r="5" /><circle cx="3" cy="-14" r="5" /><circle cx="18" cy="-14" r="5" /></g>
      <path d="M46 -24H100L94 -14L100 -4H46Z" fill={C.yellow} /><Letters text="LABEL" x={72} y={-9} h={9.500} mid /></g>),
  stethoscope: () => (
    <g fill="none" stroke-linecap="round"><path d="M-24 0C-28 50 -14 66 0 72C14 66 28 50 24 0" stroke={C.ink} stroke-width="7" /><path d="M0 72C0 130 46 128 44 92" stroke={C.ink} stroke-width="7" /><circle cx="44" cy="82" r="15" fill={W.metalL} stroke="none" /><circle cx="44" cy="82" r="8" fill={C.red} stroke="none" /><path d="M-24 0L-14 -14M24 0L14 -14" stroke={W.metalL} stroke-width="6" /></g>),
  'magnifying-glass': () => (
    <g><path d="M0 -2V20" stroke={C.pink} stroke-width="5" /><path d="M0 18V72" stroke={C.red} stroke-width="17" stroke-linecap="round" /><path d="M4 24V68" stroke="#b3231b" stroke-width="6" stroke-linecap="round" /><circle cy="112" r="37" fill={C.gold} /><circle cy="112" r="28" fill="#d5f2f6" /><path d="M-15 104A17 17 0 0 1 -3 94" fill="none" stroke={C.white} stroke-width="7" stroke-linecap="round" /></g>),
  'shelf-two': () => (
    <g transform="rotate(-4.500)"><path d="M-110 0L-94 34M110 0L94 34" stroke={C.ink} stroke-width="8" stroke-linecap="round" />
      <path d="M-104 -4V-58H-82V-4Z" fill={C.red} /><path d="M-80 -4V-70H-60V-4Z" fill={C.cream} /><path d="M-58 -4V-54H-34V-4Z" fill={C.violet} /><path d="M-30 -6L-10 -62L6 -56L-12 -2Z" fill={C.lime} /><path d="M-98 -46H-88M-52 -42H-40" stroke={C.yellow} stroke-width="5" />
      <path d="M34 -4C28 -20 30 -34 40 -38H60C70 -34 72 -20 66 -4Z" fill={C.orange} /><path d="M50 -38C38 -52 34 -70 44 -78C50 -68 52 -54 50 -38ZM50 -38C54 -56 66 -66 76 -62C74 -50 64 -42 50 -38Z" fill="#3f8a45" />
      <rect x="-134" y="-6" width="268" height="17" rx="5" fill={W.woodL} /><path d="M-134 5H134V6A5 5 0 0 1 129 11H-129A5 5 0 0 1 -134 6Z" fill={W.woodD} /></g>),
  curtains: () => (
    <g><path d="M-170 0H170" stroke={C.ink} stroke-width="9" stroke-linecap="round" /><circle cx="-174" r="10" fill={C.gold} /><circle cx="174" r="10" fill={C.gold} />
      <path d="M-160 2H-74C-78 80 -96 130 -112 168C-108 200 -106 222 -106 244L-120 238L-134 246L-148 238L-162 244Z" fill={C.orange} /><path d="M160 2H74C78 70 96 110 112 140C108 158 106 168 106 180L120 174L134 182L148 174L162 180Z" fill={C.orange} />
      <path d="M-140 4C-142 90 -136 180 -140 238M-112 4C-114 80 -124 130 -126 166M140 4C142 70 136 130 140 174M112 4C114 60 124 100 126 138" fill="none" stroke="#dd7413" stroke-width="6" stroke-linecap="round" />
      <path d="M-164 160H-108V174H-164ZM164 132H108V146H164Z" fill={C.pink} /></g>),
  window: ({ pair }) => (
    <g><rect x="-112" y="6" width="224" height="190" rx="6" fill={C.cream} /><path d="M-98 20H98V182H-98Z" fill="#bfe9ff" />
      <circle cx="58" cy="56" r="20" fill={C.yellow} /><path d="M-80 58C-80 46 -62 44 -58 50C-52 38 -32 42 -32 54C-22 54 -22 66 -32 66H-74C-82 66 -84 60 -80 58Z" fill={C.white} />
      <path d="M-98 150C-60 132 -20 146 20 138C56 130 80 142 98 138V182H-98Z" fill="#7cc242" /><path d="M-86 158V84M86 158V80" stroke={W.woodD} stroke-width="6" /><path d="M-86 90Q0 108 86 86" fill="none" stroke={C.ink} stroke-width="2.500" />
      <path d="M-66 94L-40 98L-42 126L-68 122Z" fill={C.red} /><path d="M-28 99H-2V104L-6 128H-24L-28 104Z" fill={C.white} />{pair ? <g transform="translate(43 95)"><PairOnPegs k={0.5} /></g> : <><path d="M52 93H64V110C66 114 74 114 76 118C76 124 70 125 62 124C54 122 52 116 52 110Z" fill={C.violet} /><path d="M22 94V106M58 88V97" stroke={C.gold} stroke-width="4" stroke-linecap="round" /></>}
      <path d="M-60 90V99M-46 92V101M-22 94V103M-8 94V103" stroke={C.gold} stroke-width="4" stroke-linecap="round" />
      <path d="M0 20V182M-98 76H98" stroke={C.cream} stroke-width="9" /><rect x="-126" y="190" width="252" height="16" rx="5" fill={C.cream} /><path d="M-126 200H126V201A5 5 0 0 1 121 206H-121A5 5 0 0 1 -126 201Z" fill={W.skirt2} /></g>),
  'laundry-basket': () => (
    <g><path d="M-62 -82C-70 -112 -40 -116 -30 -104C-22 -128 14 -124 18 -106C36 -122 66 -110 60 -82Z" fill={C.blue} /><path d="M-34 -84C-36 -104 -6 -112 4 -96C12 -112 40 -108 38 -84Z" fill={C.pink} /><path d="M50 -90C58 -108 78 -104 82 -84L74 -70L56 -74Z" fill={C.cream} />
      <path d="M-76 -84H76L60 0H-60Z" fill="#f0e2c0" /><path d="M36 -84H76L60 0H32Z" fill="#d6c396" /><g fill={W.woodD} opacity="0.75">{[-46, -22, 2, 26, 48].map((x) => <rect key={x} x={x * 0.93 - 4} y="-62" width="8" height="18" rx="4" />)}{[-42, -20, 2, 24, 44].map((x) => <rect key={x} x={x * 0.9 - 4} y="-34" width="8" height="18" rx="4" />)}</g><rect x="-84" y="-92" width="168" height="15" rx="7" fill="#fff6dc" /></g>),
  skateboard: () => (
    <g transform="rotate(-5)"><path d="M-110 -44C-96 -26 -84 -26 -70 -26H72C88 -26 98 -28 110 -46" fill="none" stroke={C.lime} stroke-width="14" stroke-linecap="round" /><path d="M-70 -20H72" stroke="#7fa31a" stroke-width="5" /><path d="M-66 -20L-60 -8H-44L-40 -20ZM42 -20L46 -8H62L68 -20Z" fill={W.metalD} />
      <circle cx="-64" cy="-4" r="12" fill={C.pink} /><circle cx="-64" cy="-4" r="4.500" fill={C.cream} /><circle cx="-38" cy="-4" r="12" fill={C.pink} /><circle cx="-38" cy="-4" r="4.500" fill={C.cream} /><circle cx="42" cy="-1" r="12" fill={C.pink} /><circle cx="42" cy="-1" r="4.500" fill={C.cream} /></g>),
  'filing-cabinet': () => (
    <g><rect x="-66" y="-252" width="132" height="252" rx="7" fill={W.metal} /><path d="M40 -252H59A7 7 0 0 1 66 -245V-7A7 7 0 0 1 59 0H40Z" fill={W.metalD} />
      {[-240, -160, -80].map((y, i) => <g key={y} transform={i === 2 ? 'rotate(-3)' : undefined}><rect x={i === 1 ? -62 : -56} y={y} width={i === 1 ? 104 : 92} height="70" rx="5" fill={W.metalL} /><rect x="-26" y={y + 12} width="34" height="15" fill={C.cream} /><rect x="-28" y={y + 38} width="38" height="9" rx="4" fill={W.metalD} /></g>)}
      <path d="M-46 -162L-40 -186L-8 -180L-10 -162Z" fill={C.yellow} /><path d="M2 -162L4 -178L30 -176V-162Z" fill={C.cream} /></g>),
  funnel: () => (
    <g transform="rotate(8)"><path d="M-14 0V-32H14V0Z" fill="#c9660e" /><path d="M-86 -118H86L16 -28H-16Z" fill={C.orange} /><path d="M86 -118L16 -28H4L44 -118Z" fill="#dd7413" /><ellipse cy="-118" rx="90" ry="15" fill="#ffb469" /><ellipse cy="-118" rx="78" ry="9" fill="#5a2a05" /></g>),
  'comfy-chair': ({ gloves }) => (
    <g><path d="M-74 -8V4M74 -8V4" stroke={C.ink} stroke-width="14" stroke-linecap="round" /><path d="M-82 -30V-150C-82 -196 82 -196 82 -150V-30Z" fill="#17877f" /><path d="M-60 -52V-142C-60 -170 60 -170 60 -142V-52Z" fill="#23a69c" />
      <g transform="translate(0 -103) scale(.72)"><RaccoonFigure mood="cool" shadow={false} /></g>
      <path d="M-66 -46H66V-8H-66Z" fill="#23a69c" /><path d="M-66 -20H66V-6H-66Z" fill="#17877f" /><rect x="-108" y="-92" width="46" height="90" rx="20" fill="#2bbdb1" /><rect x="62" y="-92" width="46" height="90" rx="20" fill="#2bbdb1" /><path d="M88 -92A20 20 0 0 1 108 -72V-22A20 20 0 0 1 88 -2Z" fill="#17877f" />
      <g transform="translate(-85 -46) rotate(-8)"><rect x="-13" y="-13" width="26" height="26" fill={C.yellow} /><path d="M-13 -6H13M-13 6H13M-6 -13V13M6 -13V13" stroke={C.red} stroke-width="3" /></g>
      {gloves !== 'no' && <g transform="translate(-30 -66) rotate(24) scale(.42)"><GloveShape {...HIS} /></g>}{gloves === 'done' && <g transform="translate(28 -64) rotate(-24) scale(.42)"><GloveShape {...HIS} mirrored /></g>}</g>),
  'sock-drawer': () => (
    <g><path d="M-64 -8L-70 4M64 -8L70 4" stroke={W.woodD} stroke-width="13" stroke-linecap="round" /><rect x="-84" y="-176" width="168" height="170" rx="7" fill={W.wood} /><path d="M56 -176H77A7 7 0 0 1 84 -169V-13A7 7 0 0 1 77 -6H56Z" fill={W.woodD} />
      {drawer(-116, 136, 46)}{drawer(-62, 136, 46)}
      <path d="M-70 -164H70V-132H-70Z" fill={C.ink} /><path d="M-60 -150C-66 -190 -40 -190 -40 -170C-34 -196 -10 -190 -12 -168C-4 -190 22 -186 18 -166C28 -184 54 -178 48 -150Z" fill={C.pink} /><path d="M-34 -146C-38 -176 -18 -180 -14 -162C-8 -178 10 -172 6 -146Z" fill={C.blue} /><path d="M20 -146C16 -170 36 -174 42 -160C52 -168 62 -158 58 -146Z" fill={C.yellow} />
      <rect x="-76" y="-152" width="152" height="34" rx="5" fill={W.woodL} /><path d="M-76 -124H76V-123A5 5 0 0 1 71 -118H-71A5 5 0 0 1 -76 -123Z" fill={W.woodD} /><circle cy="-136" r="6" fill={C.gold} /></g>),
};
export const ROOM_OBJECTS = Object.keys(OBJECTS);

/** Always there: something to put the small things on. */
const Crate = () => <g><rect x="-112" y="-86" width="224" height="86" rx="5" fill={W.wood} /><path d="M-112 -58H112M-112 -28H112" stroke={W.woodD} stroke-width="6" /><path d="M78 -86H107A5 5 0 0 1 112 -81V-5A5 5 0 0 1 107 0H78Z" fill={W.woodD} /><rect x="-118" y="-94" width="236" height="15" rx="4" fill={W.woodL} /><g transform="rotate(-4 -40 -40)"><rect x="-78" y="-56" width="84" height="28" fill={W.woodL} /><Letters text="FRAGILE" x={-36} y={-36} h={12} mid fill="#8a3a1a" /></g></g>;

export type Spot = [id: string, x: number, y: number, k: number];
export interface Plan { w: number; h: number; floor: number; back: Spot[]; front: Spot[]; crate: [number, number, number]; hooks: [number, number]; bulb: number;
  /** Presents: on the wall and floor. The ledge holds the small ones. */
  gifts: Spot[]; ledge: [number, number, number]; picture: [number, number, number] }
export const DESK: Plan = {
  w: 1600, h: 900, floor: 620, crate: [1140, 668, 1], hooks: [1080, 236], bulb: 800,
  back: [['window', 300, 150, 1.15], ['curtains', 300, 142, 1.15], ['shelf-two', 1370, 262, 1], ['stethoscope', 1030, 250, 1], ['magnifying-glass', 1130, 250, 0.9], ['sock-drawer', 540, 662, 1.05], ['filing-cabinet', 1400, 664, 1.06], ['fan', 1080, 577, 0.92], ['label-maker', 1176, 575, 0.92], ['lamp', 404, 676, 1.1], ['rug', 800, 764, 1]],
  front: [['comfy-chair', 190, 740, 1.18], ['laundry-basket', 444, 812, 1.02], ['funnel', 1300, 796, 0.95]],
  gifts: [['fan-photo', 652, 62, 0.95], ['second-peg', 1235, 74, 1], ['umbrella', 1072, 246, 0.9], ['ramp', 1532, 672, 0.95], ['doormat', 716, 780, 0.95], ['cushion', 1128, 738, 0.9]], ledge: [724, 284, 0.95], picture: [960, 60, 0.9],
};
export const PHONE: Plan = {
  w: 430, h: 900, floor: 560, crate: [300, 606, 0.6], hooks: [322, 128], bulb: 215,
  back: [['window', 112, 118, 0.62], ['curtains', 112, 113, 0.57], ['shelf-two', 318, 322, 0.64], ['stethoscope', 292, 138, 0.72], ['magnifying-glass', 357, 138, 0.68], ['filing-cabinet', 368, 592, 0.78], ['sock-drawer', 62, 602, 0.7], ['lamp', 148, 606, 0.7], ['fan', 262, 552, 0.62], ['label-maker', 322, 551, 0.56], ['rug', 215, 712, 0.6]],
  front: [['comfy-chair', 90, 742, 0.72], ['laundry-basket', 362, 728, 0.66], ['funnel', 362, 806, 0.6]],
  gifts: [['fan-photo', 220, 206, 0.6], ['second-peg', 322, 46, 0.6], ['umbrella', 318, 134, 0.62], ['ramp', 212, 574, 0.62], ['doormat', 162, 782, 0.5], ['cushion', 268, 792, 0.5]], ledge: [92, 366, 0.56], picture: [222, 118, 0.46],
};
// --------------------------------------------------------------- the sock pile
const MINI_BODY = SOCK.filter((_, i) => i % 3 === 0 || i < 4);
const MINI_TRIM: P[][] = [rect(-35, -56, 52, 16), clip(SOCK, circle(62, 32, 28, 20, 32)), clip(SOCK, circle(-30, 45, 25, 20, 23)), clip(SOCK, rect(-40, -26, 60, 9)), clip(SOCK, rect(-40, -9, 60, 9))];
const COLOURS = [C.blue, C.pink, C.red, C.violet, C.orange, C.lime, C.yellow, '#17a398'];
/** Fixed noise: the pile must not shuffle between draws. */
const noise = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

interface Placed { x: number; y: number; r: number; k: number; c: number; /** Striped. */ m: boolean; /** A glove. */ g?: boolean }
function placeSocks(n: number, p: Plan, gloves = 0): { heap: string; heap2: string; socks: Placed[]; height: (x: number) => number } {
  const phone = p.w < 900, base = phone ? 0.44 : 0.62;
  const k = Math.min(1, Math.max(0, (n - 24) / 8976)) ** 0.42;
  const top = (phone ? 215 : 270) * k;
  // Drifts: high in the corners, a dip in the middle where Dennis is.
  const height = (x: number) => { const u = Math.abs(x / p.w - 0.5) * 2; return n < 25 ? 0 : top * (0.24 + 0.76 * u ** 1.7) * (0.9 + 0.1 * Math.sin(x / (p.w / 19)) + 0.06 * Math.sin(x / (p.w / 47))) + 8; };
  const edge = (f: number, dy: number): P[] => [[-40, p.h + 60], ...Array.from({ length: 41 }, (_, i) => { const x = (p.w / 40) * i; return [x, p.h - height(x) * f + dy] as const; }), [p.w + 40, p.h + 60]];
  const socks: Placed[] = [];
  const few = Math.min(n, 24);
  if (n < 25) for (let i = 0; i < few; i++) { // one by one, scattered on the boards
    const side = i % 2 ? 1 : -1, x = p.w / 2 + side * p.w * (0.12 + 0.37 * noise(i + 3));
    socks.push({ x, y: p.h - (p.h - p.floor) * (0.1 + 0.34 * noise(i * 7 + 1)), r: noise(i * 5) * 360, k: base, c: i % COLOURS.length, m: true });
  } else {
    const dx = phone ? 34 : 50, dy = phone ? 26 : 38;
    for (let x = -10, i = 0; x < p.w + 20; x += dx) {
      const h = height(x);
      for (let up = h - dy * 0.35, r = 0; up > -dy; up -= dy, i++, r++) socks.push({ x: x + (r % 2 ? dx / 2 : 0) + (noise(i) - 0.5) * dx * 0.7, y: p.h - up + (noise(i * 9) - 0.5) * dy * 0.5, r: noise(i * 13) * 360, k: base * (0.92 + noise(i * 17) * 0.24), c: Math.floor(noise(i * 23) * COLOURS.length), m: noise(i * 29) < 0.3 });
    }
  }
  // Gloves land on top of the socks: a few at first, never quite half.
  const share = gloves ? Math.min(0.45, 0.06 + gloves / 1500) : 0;
  socks.forEach((s, i) => { if (noise(i * 31 + 5) < share) s.g = true; });
  return { heap: n < 25 ? '' : d(edge(1, 6)), heap2: n < 25 ? '' : d(edge(0.62, 6)), socks, height };
}
const move = (s: Placed, pts: readonly P[]): string => {
  const a = (s.r * Math.PI) / 180, c = Math.cos(a) * s.k, q = Math.sin(a) * s.k;
  return `M${pts.map(([x, y]) => `${(s.x + x * c - y * q).toFixed(1)} ${(s.y + x * q + y * c).toFixed(1)}`).join('L')}Z`;
};
/** Socks are merged into a few big paths by depth and colour, so 9,000 cost no more nodes than 40. */
const GLOVE_TRIM: P[][] = [rect(-32, 34, 60, 16)];
function Pile({ n, plan, gloves }: { n: number; plan: Plan; gloves: number }) {
  const { heap, heap2, socks } = useMemo(() => placeSocks(n, plan, gloves), [n, plan, gloves]);
  const byDepth = [...socks].sort((a, b) => a.y - b.y), layers = 3, per = Math.ceil(byDepth.length / layers);
  const out: JSX.Element[] = [];
  for (let l = 0; l < layers; l++) {
    const slice = byDepth.slice(l * per, (l + 1) * per);
    COLOURS.forEach((_, i) => {
      const c = (i + l * 3) % COLOURS.length, mine = slice.filter((s) => s.c === c);
      if (!mine.length) return;
      out.push(<Fragment key={`${l}${c}`}><path d={mine.map((s) => move(s, s.g ? MINI_GLOVE : MINI_BODY)).join('')} fill={COLOURS[c]} /><path d={mine.map((s) => (s.g ? GLOVE_TRIM : s.m ? MINI_TRIM : MINI_TRIM.slice(0, 3)).map((t) => move(s, t)).join('')).join('')} fill={l === 0 ? '#efe0c2' : C.cream} /></Fragment>);
    });
  }
  return <g>{heap && <path d={heap} fill="#5b3fa8" />}{heap2 && <path d={heap2} fill="#47308a" />}{out}</g>;
}

// --------------------------------------------------------------- the room
export type RoomLayout = 'phone' | 'desktop';
const shape = () => (typeof innerWidth === 'number' && innerHeight > 0 ? innerWidth / innerHeight : 1.6);
/** Width over height of the window, in small steps so that resizing is cheap. */
function useShape(fixed?: number): number {
  const [v, set] = useState(shape);
  useEffect(() => {
    if (fixed) return;
    const on = () => set(Math.round(shape() * 20) / 20);
    addEventListener('resize', on);
    return () => removeEventListener('resize', on);
  }, [fixed]);
  return fixed ?? v;
}
/** Spread the furniture to suit the window, so nothing owned is ever cut off. */
function fit(p: Plan, aspect: number, lo: number, hi: number, grow: number): Plan {
  const w = Math.max(lo, Math.min(hi, p.h * aspect)), q = w / p.w, g = 1 + (q - 1) * grow;
  const at = ([id, x, y, k]: Spot): Spot => [id, x * q, y, k * g];
  return { ...p, w, back: p.back.map(at), front: p.front.map(at), crate: [p.crate[0] * q, p.crate[1], p.crate[2] * g], gifts: p.gifts.map(at), ledge: [p.ledge[0] * q, p.ledge[1], p.ledge[2] * g], picture: [p.picture[0] * q, p.picture[1], p.picture[2] * g], hooks: [p.hooks[0] * q, p.hooks[1]], bulb: p.bulb * q };
}

export interface RoomProps extends ArtProps { upgrades?: readonly string[]; /** Presents for Dennis. */ keepsakes?: readonly string[]; socks?: number; /** His sock is home, so the pair is up on the line. */ pair?: boolean; /** Left out in the sock run. In the gloves run: how many so far, and whether the right one has turned up. */ gloves?: { found: number; done: boolean }; stickers?: readonly string[]; /** Width over height of the space it fills. Left out, it follows the window. */ aspect?: number; /** Left out, under 1:1 is phone. */ layout?: RoomLayout }
/** Fills its parent (slice). The furniture spreads to suit the shape: any aspect from 4:9 to 2:1. Leave the middle for Dennis; his feet go about 78% down. */
export function Room({ upgrades = [], keepsakes = [], pair = false, gloves, socks = 0, stickers = [], aspect, layout, size, ...rest }: RoomProps) {
  const seen = useShape(aspect), phone = layout ? layout === 'phone' : seen < 1;
  const p = useMemo(() => (phone ? fit(PHONE, seen, 400, 700, 0.4) : fit(DESK, seen, 1180, 1760, 0.12)), [phone, seen]);
  const own = new Set(upgrades), n = Math.max(0, Math.floor(socks));
  const mood: Mood = { pair, gloves: gloves ? (gloves.done ? 'done' : 'on') : 'no' }, paper = PAPER[gloves ? 'gloves' : 'socks'], mitts = Math.floor((gloves?.found ?? 0) / 20) * 20;
  const given = new Set(keepsakes), ledge = given.has('night-light') || given.has('tissue-paper');
  // Where the pair hangs: outside if there is an outside, else on his two pegs, else on the hook rail.
  const hang = !pair ? null : own.has('window') ? 'window' : given.has('second-peg') ? 'pegs' : 'rail';
  // The skateboard always ends up on top of the socks.
  const boardX = p.w * (phone ? 0.456 : 0.706), boardY = Math.min(phone ? 838 : 846, p.h - placeSocks(n, p).height(boardX) + (phone ? 4 : 0));
  const put = ([id, x, y, k]: Spot) => own.has(id) && OBJECTS[id] ? <g key={id} transform={`translate(${x} ${y}) scale(${k})`}>{OBJECTS[id]!(mood)}</g> : null;
  const gift = ([id, x, y, k]: Spot) => given.has(id) ? <g key={id} transform={`translate(${x} ${y}) scale(${k})`}>{KEEPSAKE_ART[id]!({ home: pair, pair: hang === 'pegs' })}</g> : null;
  const onLedge = (id: string, dx: number) => gift([id, p.ledge[0] + dx * p.ledge[2], p.ledge[1] - 2, p.ledge[2]]);
  const stripe = phone ? 50 : 80, B = 500; // bleed, so odd window shapes never show an edge
  let stripes = '';
  for (let x = -B; x < p.w + B; x += stripe * 2) stripes += `M${x} ${-B}H${x + stripe}V${p.floor}H${x}Z`;
  let boards = '';
  const mid = p.w / 2;
  for (let i = -12; i <= 12; i++) boards += `M${mid + i * (phone ? 62 : 150)} ${p.floor}L${mid + i * (phone ? 130 : 290)} ${p.h + 60}`;
  const k = phone ? 0.75 : 1;
  return (
    <Svg vb={[0, 0, p.w, p.h]} size={size} fill={size === undefined} par="xMidYMid slice" {...rest}>
      <rect x={-B} y={-B} width={p.w + B * 2} height={p.floor + B} fill={paper[0]} /><path d={stripes} fill={paper[1]} />
      <rect x={-B} y={p.floor} width={p.w + B * 2} height={p.h - p.floor + B} fill={W.floor} /><path d={boards} stroke={W.gap} stroke-width={phone ? 3 : 5} />
      <path d={`M${-B} ${p.floor}H${p.w + B}V${p.floor + 14 * k}H${-B}Z`} fill={W.gap} opacity="0.6" />
      <path d={`M${-B} ${p.floor - 30 * k}H${p.w + B}V${p.floor}H${-B}Z`} fill={W.skirt} /><path d={`M${-B} ${p.floor - 8 * k}H${p.w + B}V${p.floor}H${-B}Z`} fill={W.skirt2} />
      {own.has('window') && <path d={phone ? `M${p.w * 0.1} 600h110l60 100h-140Z` : `M${p.w * 0.12} 690h260l170 160h-330Z`} fill={own.has('curtains') ? C.orange : C.yellow} opacity="0.35" />}
      {/* what was always here: a crack, a bulb, a hook rail, a socket */}
      <g transform={`translate(${p.w * (phone ? 0.5 : 0.905)} ${phone ? 250 : 372}) scale(${k})`} fill="none" stroke={paper[2]} stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M0 0L16 24L4 44L22 70L14 92M4 44L-14 56" /></g>
      <g transform={`translate(${p.bulb} 0) scale(${k})`}><path d={`M0 ${-B}V78`} stroke={C.ink} stroke-width="5" /><path d="M-11 76H11V96H-11Z" fill={C.ink} /><circle cy="116" r="24" fill={own.has('lamp') ? '#fff0b0' : C.yellow} /><path d="M-8 118L-3 108L3 118L8 108" fill="none" stroke={C.orange} stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" /></g>
      <g transform={`translate(${p.hooks[0]} ${p.hooks[1]}) scale(${k})`}><rect x="-92" y="-14" width="184" height="24" rx="6" fill={W.wood} /><path d="M-92 4H92A6 6 0 0 1 86 10H-86A6 6 0 0 1 -92 4Z" fill={W.woodD} />{[-54, 0, 50].map((x) => <circle key={x} cx={x} cy="2" r="7" fill={C.gold} />)}</g>
      <g transform={`translate(${p.w * (phone ? 0.53 : 0.622)} ${p.floor - 74 * k}) scale(${k})`}><rect x="-20" y="-15" width="40" height="30" rx="5" fill={C.cream} /><circle cx="-7" cy="-3" r="2.600" fill={C.ink} /><circle cx="7" cy="-3" r="2.600" fill={C.ink} /><path d="M-4 6Q0 3 4 6" fill="none" stroke={C.ink} stroke-width="2.400" stroke-linecap="round" /></g>
      {/* stickers Dennis has put on the wall */}
      {stickers.slice(phone && ledge ? -4 : -8).map((id, i) => <g key={id} transform={`translate(${p.w * (phone ? 0.09 : 0.37) + (i % 4) * 56 * k} ${(phone ? 292 : 330) + Math.floor(i / 4) * 56 * k}) rotate(${(i % 3) * 12 - 12}) scale(${1.3 * k})`}><StickerShape id={id} /></g>)}
      {gloves && <g transform={`translate(${p.picture[0]} ${p.picture[1]}) scale(${p.picture[2]})`}><GlovePicture pair={gloves.done} /></g>}
      {p.gifts.slice(0, 3).map(gift)}
      {ledge && <g transform={`translate(${p.ledge[0]} ${p.ledge[1]}) scale(${p.ledge[2]})`}><Ledge /></g>}
      {onLedge('night-light', -66)}{onLedge('tissue-paper', 44)}
      {p.gifts.slice(3, 4).map(gift)}
      {p.back.slice(0, phone ? 6 : 7).map(put)}
      {hang === 'rail' && <g transform={`translate(${p.hooks[0] + 16 * k} ${p.hooks[1]}) scale(${k})`}><PairOnPegs k={0.8} /></g>}
      <g transform={`translate(${p.crate[0]} ${p.crate[1]}) scale(${p.crate[2]})`}><Crate /></g>
      {p.back.slice(phone ? 6 : 7).map(put)}
      {p.gifts.slice(4).map(gift)}
      {p.front.map(put)}
      <Pile n={n} plan={p} gloves={mitts} />
      {put(['skateboard', boardX, boardY, phone ? 0.72 : 1])}
    </Svg>
  );
}
