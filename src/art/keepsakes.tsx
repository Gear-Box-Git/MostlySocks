import type { JSX } from 'preact';
import { C, Letters } from './base';
import { outline, type P } from './geom';
import { GloveShape } from './glove';
import { SockShape } from './sock';

/** Presents for Dennis, and what hangs about once the pair is home. Drawn like the furniture: standing on (0,0), or hanging from it. */
const WOOD = '#c98a45', WOOD_D = '#a56a2e', WOOD_L = '#e3ab66';
const HIS = { base: '#18b7e8', accent: '#fff3dc', pattern: 'stripes' as const };
const TISSUE = '#ffd3e4', TISSUE_D = '#f5a9c8';

export const Peg = ({ x = 0, y = 0, k = 1 }: { x?: number; y?: number; k?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-7 -12H-1V22L-4 27L-8 22Z" fill={C.gold} /><path d="M7 -12H1V22L4 27L8 22Z" fill="#dc9a10" /><rect x="-9" y="-2" width="18" height="5" rx="2" fill="#8a919c" /></g>);

/** The matching pair, pegged by the cuffs, toes out. Hangs from (0,0). */
export const PairOnPegs = ({ k = 1, gloves }: { k?: number; gloves?: boolean }) => (
  <g transform={`scale(${k})`}>{[-1, 1].map((side) => (
    <g key={side} transform={`translate(${side * 34} 58) rotate(${side * -3})`}>{gloves ? <GloveShape {...HIS} mirrored={side < 0} /> : <SockShape {...HIS} mirrored={side < 0} />}</g>))}
    <Peg x={-42} y={2} /><Peg x={42} y={2} /></g>);

/** What a present looks like can depend on how the story is going. */
export interface KeepsakeProps { /** His sock is home. */ home?: boolean; /** The pair hangs here, because there is no window to hang it outside. */ pair?: boolean }

export const KEEPSAKE_ART: Record<string, (p: KeepsakeProps) => JSX.Element> = {
  // on the little shelf
  'night-light': () => (
    <g><circle class="a-glow" cy="-46" r="66" fill={C.yellow} opacity="0.28" /><path d="M-26 0C-26 -12 26 -12 26 0Z" fill={C.violet} /><path d="M-7 -8H7V-20H-7Z" fill="#6a3fd0" />
      <circle cy="-50" r="34" fill="#ffe98a" /><path d="M10 -82A34 34 0 0 1 10 -18A50 50 0 0 0 10 -82Z" fill={C.gold} /><circle cx="-14" cy="-68" r="5" fill="#f3d05c" /><circle cx="2" cy="-30" r="4" fill="#f3d05c" />
      <path d="M-19 -52Q-14 -47 -9 -52M2 -52Q7 -47 12 -52M-9 -40Q-3 -35 4 -40" fill="none" stroke={C.ink} stroke-width="3.500" stroke-linecap="round" />
      <g transform="translate(26 -88) rotate(24)"><path d="M0 0C-14 -14 -20 -4 -14 4C-10 8 -4 6 0 2C4 6 10 8 14 4C20 -4 14 -14 0 0Z" fill="#cdbb9c" /><rect x="-2.500" y="-5" width="5" height="14" rx="2.500" fill="#7a5a3a" /></g></g>),
  'tissue-paper': ({ home }) => (
    <g><path d="M-58 -26L-44 -58L-24 -40L-8 -70L12 -42L34 -64L44 -36L62 -30L50 -8H-48Z" fill={TISSUE_D} /><path d="M-50 -20L-30 -48L-12 -32L6 -56L22 -32L46 -46L52 -16Z" fill={TISSUE} />
      {home && <g fill="none" stroke={C.red} stroke-width="3" stroke-linecap="round"><path d="M-8 -26C-14 -34 -2 -38 0 -29C2 -38 14 -34 8 -26L0 -18Z" fill={C.red} /></g>}
      <path d="M-62 -26H62L56 0H-56Z" fill={C.cream} /><path d="M-62 -26H62L60 -17H-60Z" fill={C.blue} /><path d="M-18 -26L-12 0H2L-2 -26Z" fill={C.pink} /></g>),
  // on the wall
  'fan-photo': () => (
    <g><path d="M-26 0L0 -20L26 0" fill="none" stroke={C.ink} stroke-width="3" /><circle cy="-20" r="4" fill={C.ink} />
      <g transform="rotate(-2)"><rect x="-58" width="116" height="132" rx="4" fill={C.gold} /><path d="M-58 122H58V128A4 4 0 0 1 54 132H-54A4 4 0 0 1 -58 128Z" fill="#d99a12" /><rect x="-46" y="12" width="92" height="106" fill="#fffaf0" /><rect x="-39" y="19" width="78" height="76" fill="#ff9ec6" />
        <path d="M-15 95C-15 88 15 88 15 95Z" fill="#66717f" /><path d="M0 90V76" stroke="#66717f" stroke-width="6" /><circle cy="54" r="26" fill={C.cream} /><circle cy="54" r="21" fill="#3a4a55" />
        {[20, 140, 260].map((r) => <path key={r} transform={`translate(0 54) rotate(${r})`} d="M0 0C-10 -6 -9 -19 -1 -19C7 -19 7 -8 0 0Z" fill={C.blue} />)}<circle cy="54" r="5" fill={C.red} />
        <path d="M30 34H37M31 46H38" stroke={C.white} stroke-width="3.500" stroke-linecap="round" /><path d="M-26 107Q-13 101 0 107T26 105" fill="none" stroke={C.ink} stroke-width="3" stroke-linecap="round" /></g></g>),
  'second-peg': ({ pair }) => (
    <g><circle cx="-116" r="6" fill={C.ink} /><circle cx="116" r="6" fill={C.ink} /><path d="M-116 0Q0 34 116 0" fill="none" stroke={C.cream} stroke-width="5" />
      {pair ? <g transform="translate(0 16)"><PairOnPegs k={0.86} /></g> : <><Peg x={-22} y={16} k={1.350} /><Peg x={22} y={16} k={1.350} /></>}</g>),
  umbrella: () => (
    <g transform="rotate(4)"><path d="M0 0C0 -14 20 -14 20 2" transform="translate(-10 6)" fill="none" stroke={WOOD_D} stroke-width="8" stroke-linecap="round" /><path d="M10 6V40" stroke={WOOD_D} stroke-width="8" />
      <path d="M10 34C-4 40 -10 100 6 150H14C30 100 24 40 10 34Z" fill={C.red} /><path d="M10 34C24 40 30 100 14 150H10Z" fill="#b3231b" /><path d="M4 42C-1 80 1 120 8 148" fill="none" stroke="#ff7a6e" stroke-width="3" stroke-linecap="round" /><path d="M-6 84Q10 94 25 84V92Q10 102 -6 92Z" fill={C.yellow} /><path d="M10 148V164" stroke={C.ink} stroke-width="5" stroke-linecap="round" /></g>),
  // on the floor
  doormat: () => (
    <g><path d="M-78 20L-62 -26H62L78 20Z" fill="#8a5a24" /><path d="M-78 20H78V27H-78Z" fill="#5f3c14" /><path d="M-66 13L-54 -19H54L66 13Z" fill="#c08a3e" />
      <path d="M-78 24V31M-62 24V31M-46 24V31M-30 24V31M-14 24V31M2 24V31M18 24V31M34 24V31M50 24V31M66 24V31M77 24V31" stroke="#5f3c14" stroke-width="4" stroke-linecap="round" /><Letters text="OH" y={10} h={27} mid /></g>),
  cushion: ({ home }) => (
    <g><path d="M-98 2C-112 -10 -104 -24 -96 -26C-60 -40 60 -40 96 -26C104 -24 112 -10 98 2C60 16 -60 16 -98 2Z" fill="#6a3fd0" /><path d="M-98 -8C-108 -24 -100 -36 -90 -36C-40 -48 40 -48 90 -36C100 -36 108 -24 98 -8C50 6 -50 6 -98 -8Z" fill={C.violet} />
      <ellipse cx="-44" cy="-24" rx="36" ry="11" fill="#6a3fd0" /><ellipse cx="44" cy="-24" rx="36" ry="11" fill="#6a3fd0" /><g fill={C.yellow}><circle cx="-102" cy="-12" r="8" /><circle cx="102" cy="-12" r="8" /></g>
      {!home && <g transform="translate(-44 -46) rotate(-68) scale(.72)"><SockShape {...HIS} /></g>}</g>),
  ramp: () => (
    <g transform="rotate(5)"><path d="M-34 0L-30 -262H30L34 0Z" fill={WOOD} /><path d="M20 0L18 -262H30L34 0Z" fill={WOOD_D} /><path d="M-32 -262H32V-252H-32Z" fill={WOOD_L} />
      <path d="M-24 -30H14M-24 -58H14M-24 -214H12M-24 -240H12" stroke={WOOD_D} stroke-width="7" stroke-linecap="round" /><path d="M-40 0H40L36 -12H-36Z" fill={C.ink} />
      <g transform="translate(-6 -136) rotate(-90)"><rect x="-58" y="-19" width="116" height="38" rx="5" fill={C.yellow} /><Letters text="RAMP" y={11} h={30} mid /></g></g>),
};

/** The little shelf that turns up with the first thing that needs one. */
export const Ledge = () => <g><path d="M-96 6L-82 30M96 6L82 30" stroke={C.ink} stroke-width="7" stroke-linecap="round" /><rect x="-124" y="-2" width="248" height="15" rx="5" fill={WOOD_L} /><path d="M-124 7H124V8A5 5 0 0 1 119 13H-119A5 5 0 0 1 -124 8Z" fill={WOOD_D} /></g>;

/** On the wall while the gloves run is on: somebody has hung it a bit crooked and signed it. */
export const GlovePicture = ({ pair }: { pair?: boolean }) => (
  <g transform="rotate(3)"><path d="M-30 0L0 -22L30 0" fill="none" stroke={C.ink} stroke-width="3" /><circle cy="-22" r="4" fill={C.ink} /><rect x="-74" width="148" height="150" rx="5" fill="#b02a63" /><path d="M-74 140H74V145A5 5 0 0 1 69 150H-69A5 5 0 0 1 -74 145Z" fill="#7f1a45" /><rect x="-62" y="12" width="124" height="126" fill={C.cream} />
    {pair ? <><g transform="translate(-28 74) scale(.62)"><GloveShape {...HIS} /></g><g transform="translate(28 74) scale(.62)"><GloveShape {...HIS} mirrored /></g></> : <g transform="translate(-4 74)"><GloveShape {...HIS} /></g>}</g>);

/** A five-fingered blob for the pile, in the sock's -60..60 box. */
export const MINI_GLOVE: P[] = outline([-28, 50], [
  ['L', -28, -22], ['C', -28, -34, -17, -34, -17, -22], ['L', -15, -38], ['C', -14, -50, -3, -50, -3, -38], ['L', -1, -40], ['C', 0, -52, 11, -52, 11, -40],
  ['L', 13, -28], ['C', 14, -40, 25, -38, 25, -26], ['L', 25, 0], ['C', 32, -4, 34, -18, 44, -14], ['C', 54, -9, 46, 12, 24, 28], ['L', 24, 50],
], 4);
