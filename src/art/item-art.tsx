import type { JSX } from 'preact';
import { ITEM } from '../content/items';
import type { ItemId } from '../core/types';
import { C, hash, Letters, Svg, type ArtProps } from './base';
import { DennisFigure } from './dennis';
import { GloveShape, type GloveKind } from './glove';
import { JUNK } from './items/junk';
import { MUM } from './items/mum';
import { OHNO } from './items/ohno';
import { SLAPS } from './items/slaps';
import { ITEM_VB, SockShape } from './sock';

type Art = Record<ItemId, () => JSX.Element>;
const pictures: Art = { ...JUNK, ...SLAPS, ...OHNO, ...MUM };

const drop = (x: number, y: number, s = 1, fill = '#5cc6ee') => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -7C4 -1 5 1 5 3.500A5 5 0 0 1 -5 3.500C-5 1 -4 -1 0 -7Z" fill={fill} />;
const spark = (x: number, y: number, r: number, fill: string = C.yellow) => <path transform={`translate(${x} ${y}) scale(${r})`} d="M0 -1L.28 -.28L1 0L.28 .28L0 1L-.28 .28L-1 0L-.28 -.28Z" fill={fill} />;

/** One small joke on top of a sock. */
const EXTRAS: Art = {
  'damp-left': () => <>{drop(-38, 22, 0.8)}{drop(-14, 56, 0.6)}{drop(30, 57, 0.6)}{drop(54, 52, 0.7)}</>,
  'sunday-left': () => <g fill={C.ink}><path d="M28 -30H40L30 -18H42V-14H24L34 -26H28ZM43 -46H51L45 -38H52V-35H40L47 -43H43Z" /></g>,
  'gym-left': () => <g fill="none" stroke="#7f9a3a" stroke-width="3.500" stroke-linecap="round"><path d="M26 -8q-5 -6 0 -12t0 -12" /><path d="M37 -4q-5 -6 0 -12t0 -12" /><path d="M48 0q-5 -6 0 -12t0 -12" /></g>,
  'lucky-left': () => <g transform="translate(34 -28)"><path d="M0 0C4 8 6 12 11 17" fill="none" stroke="#2d7a3a" stroke-width="3" stroke-linecap="round" /><g fill="#5cb83c">{[0, 90, 180, 270].map((r) => <path key={r} transform={`rotate(${r + 45})`} d="M0 0C-9 -4 -9 -14 -4 -14C-1.500 -14 0 -12 0 -10.500C0 -12 1.500 -14 4 -14C9 -14 9 -4 0 0Z" />)}</g></g>,
  'lawyer-left': () => <><path d="M-15 -38L-9 -33L-3 -38L-1 -30L-9 -32L-17 -30Z" fill={C.white} /><path d="M-12 -33H-6L-5 -28L-3 -10L-9 -4L-15 -10L-13 -28Z" fill={C.red} /><g transform="translate(34 -26)"><path d="M0 -14V12M-13 -10H13M-8 13H8" stroke="#8a5a1a" stroke-width="3" stroke-linecap="round" /><path d="M-20 0A7 6 0 0 0 -6 0ZM6 0A7 6 0 0 0 20 0Z" fill={C.gold} /><path d="M-13 -10L-20 0M-13 -10L-6 0M13 -10L6 0M13 -10L20 0" stroke="#8a5a1a" stroke-width="1.500" /></g></>,
  'birthday-left': () => <><path d="M-9 -46C-26 -62 -34 -50 -30 -42C-26 -36 -14 -40 -9 -46ZM-9 -46C8 -62 16 -50 12 -42C8 -36 -4 -40 -9 -46Z" fill={C.pink} /><path d="M-9 -46L-19 -32M-9 -46L1 -32" stroke={C.pink} stroke-width="5" stroke-linecap="round" /><circle cx="-9" cy="-46" r="5" fill="#d93a80" /></>,
  'static-left': () => <g fill="#6a3fd0"><path d="M30 -36L22 -22H29L24 -10L38 -26H31L36 -36ZM48 -10L42 0H48L44 9L56 -3H50L54 -10ZM-42 -22L-50 -10H-44L-48 0L-36 -14H-42L-37 -22Z" /></g>,
  'beach-left': () => <><path d="M-4 54C6 44 20 48 26 50C36 44 52 48 56 56H-10C-9 55 -6 55 -4 54Z" fill="#e3bd72" /><g transform="translate(34 -22) rotate(12)"><path d="M0 -12C3 -4 4 -3.500 12 -3C6 2 5 3 8 11C1 6 -1 6 -8 11C-5 3 -6 2 -12 -3C-4 -3.500 -3 -4 0 -12Z" fill={C.orange} /></g></>,
  'fancy-left': () => <><path d="M-9 -30L-23 -38V-22ZM-9 -30L5 -38V-22Z" fill={C.gold} /><circle cx="-9" cy="-30" r="4" fill="#d99a12" />{spark(34, -26, 8)}{spark(48, -8, 5)}</>,
  'office-left': () => <><path d="M-20 -38L-9 -14L2 -38" fill="none" stroke={C.blue} stroke-width="3" /><g transform="rotate(4 -9 -4)"><rect x="-18" y="-14" width="18" height="21" rx="2.500" fill={C.white} /><circle cx="-9" cy="-7" r="3.500" fill={C.orange} /><path d="M-14 0H-4M-14 3.500H-7" stroke={C.ink} stroke-width="1.600" /></g></>,
  'hoops-left': () => <g transform="translate(37 -28) rotate(8)"><rect x="-17" y="-12" width="34" height="24" rx="3" fill={C.ink} /><path d="M-13 -5V6M-8 -5V6M4 -5L9 -5V6H4Z" fill="none" stroke={C.yellow} stroke-width="2.600" /><path d="M-2 0H0" stroke={C.yellow} stroke-width="2.600" /></g>,
  'flame-left': () => <path d="M-56 4H-40M-54 18H-38M-52 32H-36" stroke={C.orange} stroke-width="4" stroke-linecap="round" />,
  'star-left': () => <><circle cx="38" cy="-26" r="11" fill={C.orange} /><ellipse cx="38" cy="-26" rx="19" ry="5" transform="rotate(-18 38 -26)" fill="none" stroke={C.yellow} stroke-width="3" /></>,
  'heart-left': () => <path transform="translate(38 -22) rotate(14) scale(1.500)" d="M0 8C-11 1 -9 -8 -4 -8C-1.500 -8 0 -6 0 -4.500C0 -6 1.500 -8 4 -8C9 -8 11 1 0 8Z" fill={C.red} />,
  'baby-left': () => <g transform="translate(40 -36)"><circle cx="0" cy="12" r="9" fill="none" stroke={C.orange} stroke-width="4" /><ellipse rx="13" ry="5" fill={C.pink} /><circle cy="-5" r="5" fill="#ffb8d6" /></g>,
  'inside-left': () => <><path d="M-29 -34C-36 -20 -24 -8 -30 6C-34 20 -28 36 -12 46" fill="none" stroke="#c23b7a" stroke-width="2.600" stroke-dasharray="5 4" /><path d="M8 -22q12 -6 14 4t12 2M44 48q8 2 6 8M-8 -40q-2 -14 6 -16M30 14q8 -8 14 -2" fill="none" stroke="#c23b7a" stroke-width="2.200" stroke-linecap="round" /><g transform="translate(-9 -30)"><rect x="-7" y="-4" width="14" height="12" fill={C.white} /><path d="M-4 0H4M-4 4H2" stroke={C.ink} stroke-width="1.500" /></g></>,
  'night-left': () => <path d="M44 -48A17 17 0 1 0 52 -20A14 14 0 1 1 44 -48Z" fill={C.yellow} />,
  'dog-left': () => <><g fill="#5a2f10" transform="translate(36 -24) rotate(14)"><ellipse cy="5" rx="9" ry="7.500" /><circle cx="-10" cy="-4" r="4" /><circle cx="-3.500" cy="-9" r="4" /><circle cx="4" cy="-9" r="4" /><circle cx="10.500" cy="-4" r="4" /></g>{drop(49, 53, 0.8)}{drop(-36, 38, 0.7)}</>,
  'hotel-left': () => <><path d="M14 -40L30 -30" stroke="#a8894a" stroke-width="2.200" /><g transform="rotate(14 38 -20)"><path d="M30 -36H46L50 -30V-4H26V-30Z" fill="#a8894a" /><circle cx="38" cy="-30" r="2.500" fill={C.cream} /><path d="M31 -20H34V-16H31V-12H34M38 -20V-12M42 -20V-16H46M46 -20V-12" fill="none" stroke={C.cream} stroke-width="1.900" /></g></>,
  'thermal-left': () => <g stroke="#8ccbe6" stroke-width="3" stroke-linecap="round" transform="translate(38 -25)">{[0, 60, 120].map((r) => <path key={r} transform={`rotate(${r})`} d="M0 -14V14M-4 -11L0 -7L4 -11M-4 11L0 7L4 11" fill="none" />)}</g>,
  'museum-left': () => <g transform="translate(36 -26)"><path d="M-14 -14H14V14H-14Z" fill="#d9a441" /><path d="M-10 -10H10V10H-10Z" fill={C.cream} /><path d="M-6 -5H6M-6 0H6M-6 5H2" stroke={C.ink} stroke-width="2" /></g>,
  'sandwich-left': () => <><g fill="#d79a55"><circle cx="30" cy="-6" r="3" /><circle cx="42" cy="4" r="2.200" /><circle cx="-40" cy="44" r="3" /><circle cx="-34" cy="54" r="2.200" /><circle cx="54" cy="54" r="2.600" /></g><path d="M22 -20L38 -50L54 -20Z" fill="#f7dfae" /><path d="M22 -20H54L52 -14H24Z" fill="#7cc242" /><path d="M23 -14H53V-9H23Z" fill="#c98a45" /><path d="M22 -20L38 -50L54 -20" fill="none" stroke="#c98a45" stroke-width="3" stroke-linejoin="round" /></>,
  'apology-left': () => <g transform="translate(38 -20)"><path d="M0 8C-3 0 1 -6 0 -14" fill="none" stroke="#3f8a45" stroke-width="3" stroke-linecap="round" /><g transform="translate(0 -20) rotate(-14)">{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cy="-8" rx="5" ry="7" fill={C.white} transform={`rotate(${r})`} />)}<circle r="5" fill={C.yellow} /></g><path d="M0 0C6 -6 12 -4 13 -2C9 3 4 3 0 0Z" fill="#3f8a45" /></g>,
  'graph-left': () => <><path d="M-22 8C-16 -26 -8 -30 -2 -10C2 6 6 34 26 18" fill="none" stroke={C.red} stroke-width="3.400" stroke-linecap="round" /><circle cx="26" cy="18" r="4" fill={C.red} /><g transform="translate(37 -26)" stroke={C.ink} stroke-width="4" stroke-linecap="round"><path d="M-14 0H-4M-9 -5V5M6 -3H16M6 4H16" /></g></>,
  'invisible-left': () => <Letters text="?" x={36} y={-14} h={24} mid fill={C.cardShade} />,
  'nearly-left': () => <><path d="M20 -22C24 -46 48 -46 50 -26" fill="none" stroke={C.ink} stroke-width="3.500" stroke-linecap="round" stroke-dasharray="7 5" /><path d="M43 -27L51 -15L57 -28Z" fill={C.ink} /></>,
};

const FIT: Record<ItemId, string> = { 'baby-left': 'translate(-6 14) scale(.62)' };

/** Any item, no <svg>, inside -60 -60 120 120. */
export function ItemShape({ id, laminated }: { id: ItemId; laminated?: boolean }): JSX.Element {
  if (id === 'very-small-dennis') return <g transform="translate(0 14) scale(.44)"><DennisFigure skin="tiny" mood="happy" open /></g>;
  const s = ITEM[id]?.sock;
  if (id === 'right-sock') return <SockShape base={s?.base ?? C.blue} accent={s?.accent ?? C.cream} pattern={s?.pattern ?? 'stripes'} mirrored laminated={laminated} glow />;
  if (id === 'right-glove') return <GloveShape base={s?.base ?? C.blue} accent={s?.accent ?? C.cream} pattern={s?.pattern ?? 'stripes'} mirrored laminated={laminated} glow />;
  if (id.startsWith('glove-')) return <GloveShape kind={id.slice(6) as GloveKind} base={s?.base ?? C.blue} accent={s?.accent ?? C.cream} pattern={s?.pattern ?? 'stripes'} laminated={laminated} />;
  if (id === 'tall-left') { // all leg
    const b = s?.base ?? C.ink, a = s?.accent ?? C.pink;
    return <g transform="translate(2 28) scale(.58)"><SockShape base={b} accent={a} pattern="stripes" laminated={laminated} />
      <path d="M-29 -132H11V-24H-29Z" fill={b} />{[-120, -103, -86, -69, -52, -35].map((y) => <path key={y} d={`M-29 ${y}H11V${y + 9}H-29Z`} fill={a} />)}<path d="M-29 -132H-14V-24H-29Z" fill={C.ink} opacity="0.13" />
      <rect x="-35" y="-148" width="52" height="19" rx="7" fill="#fffaf0" /><path d="M-35 -136H17A7 7 0 0 1 10 -129H-28A7 7 0 0 1 -35 -136Z" fill="#dcc9ab" />{laminated && <path d="M-29 -70L11 -110V-96L-29 -56Z" fill={C.white} opacity="0.5" />}
      <path d="M44 -10V-104M30 -88L44 -106L58 -88" fill="none" stroke={a} stroke-width="9" stroke-linecap="round" stroke-linejoin="round" /></g>;
  }
  if (s || id.endsWith('-left')) {
    const extra = EXTRAS[id];
    return <><g transform={FIT[id]}><SockShape base={s?.base ?? C.pink} accent={s?.accent ?? C.cream} pattern={s?.pattern ?? 'stripes'} laminated={laminated} /></g>{extra?.()}</>;
  }
  const pic = pictures[id];
  if (pic) return <>{pic()}{laminated && <><path d="M-50 10L10 -50H24L-50 24ZM-50 34L34 -50H40L-50 40Z" fill={C.white} opacity="0.4" />{spark(44, -44, 9, C.white)}</>}</>;
  // Unknown id: an honest parcel.
  const tint = [C.cardLight, '#ffb8d6', '#bfe6f5', '#d9cbff'][hash(id) % 4]!;
  return <g transform="rotate(-6)"><path d="M-34 -30H34V34H-34Z" fill={tint} /><path d="M-34 -30H34V-20H-34Z" fill={C.ink} opacity="0.12" /><Letters text="?" y={22} h={40} mid /></g>;
}

export interface ItemArtProps extends ArtProps { id: ItemId; laminated?: boolean }
/** Square, 1:1. */
export function ItemArt({ id, laminated, ...rest }: ItemArtProps) {
  return <Svg vb={ITEM_VB} {...rest}><ItemShape id={id} laminated={laminated} /></Svg>;
}
