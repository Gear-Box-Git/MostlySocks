import type { JSX } from 'preact';
import { C, hash, Letters, Svg, type ArtProps } from './base';

const ring = (fill: string, art: JSX.Element) => <><circle r="16" fill={C.white} /><circle r="13.500" fill={fill} />{art}</>;
const ART: [match: RegExp, draw: () => JSX.Element][] = [
  [/way-up/, () => <><rect x="-16" y="-17" width="32" height="34" rx="4" fill={C.white} /><path d="M-7 -13L-1.500 -4H-5V6H-9V-4H-12.500ZM7 -13L12.500 -4H9V6H5V-4H1.500ZM-12 9H12V13H-12Z" fill={C.red} /></>],
  [/plaster/, () => <g transform="rotate(-20)"><rect x="-20" y="-9" width="40" height="18" rx="9" fill={C.white} /><rect x="-18" y="-7" width="36" height="14" rx="7" fill="#f7b894" /><rect x="-6" y="-7" width="12" height="14" fill="#ffd9c4" /><path d="M-13 -2v.1M-13 3v.1M13 -2v.1M13 3v.1" stroke="#c9805a" stroke-width="2.400" stroke-linecap="round" /></g>],
  [/googly/, () => <><circle r="16" fill={C.ink} /><circle r="14" fill={C.white} /><circle cx="4" cy="5" r="7" fill={C.ink} /><path d="M-9 -5A10 10 0 0 1 -3 -10" fill="none" stroke="#cfe6ee" stroke-width="3" stroke-linecap="round" /></>],
  [/fruit|pear/, () => <><ellipse rx="17" ry="13" fill={C.white} /><ellipse rx="14.500" ry="10.500" fill="#3f8a45" /><path d="M-1 -7C2 -4 6 0 5 4C4 8 -6 8 -7 4C-8 0 -4 -4 -1 -7Z" fill={C.lime} /><path d="M-1 -6L2 -9" stroke={C.cream} stroke-width="2.200" stroke-linecap="round" /></>],
  [/moustache/, () => <path d="M0 -4C-4 -10 -13 -9 -15 0C-16 3 -20 3 -21 0C-21 10 -5 11 0 3C5 11 21 10 21 0C20 3 16 3 15 0C13 -9 4 -10 0 -4Z" fill={C.ink} stroke={C.white} stroke-width="3" stroke-linejoin="round" paint-order="stroke" />],
  [/goose/, () => ring('#7ccad2', <><path d="M-9 12C-9 4 -5 2 -4 -3C-6 -11 5 -13 6 -6L6 -3C5 1 3 3 4 12Z" fill={C.white} /><path d="M5 -8L13 -4.500L5 -2.500Z" fill={C.orange} /><circle cx="1.500" cy="-6.500" r="1.700" fill={C.ink} /><path d="M-1.500 -10.500L5 -8.500" stroke={C.ink} stroke-width="2" stroke-linecap="round" /></>)],
  [/sorry/, () => <g transform="rotate(-4)"><rect x="-20" y="-12" width="40" height="24" rx="3" fill={C.white} /><rect x="-18" y="-10" width="36" height="9" fill={C.red} /><Letters text="SORRY" x={0} y={-2.800} h={5.600} mid fill={C.white} /><path d="M-14 3H13M-14 7.500H4" stroke={C.ink} stroke-width="2" stroke-linecap="round" /></g>],
  [/umbrella/, () => <><rect x="-16" y="-17" width="32" height="34" rx="4" fill={C.white} /><path d="M-13 0C-12 -16 12 -16 13 0L8.500 -2.500L4 0L0 -2.500L-4 0L-8.500 -2.500Z" fill={C.blue} /><path d="M0 -2V9C0 13 6 13 6 9.500" fill="none" stroke={C.ink} stroke-width="2.500" stroke-linecap="round" /></>],
  [/nine-hundred/, () => ring('#1f8f9b', <><Letters text="50" x={0} y={2} h={10} mid fill={C.yellow} /><Letters text="OF 900" x={0} y={8.500} h={4.200} mid fill={C.cream} /></>)],
  [/reduced/, () => <g transform="rotate(5)"><path d="M-20 -12H20V12H-20Z" fill={C.white} /><path d="M-18 -10H18V10H-18Z" fill={C.yellow} /><Letters text="REDUCED" x={0} y={-2} h={5} mid fill={C.red} /><path d="M-13 3V8M-10 3V8M-6 3V8M-4 3V8M0 3V8M4 3V8M6 3V8M10 3V8M13 3V8" stroke={C.ink} stroke-width="1.700" /></g>],
  [/handle|care/, () => <><rect x="-18" y="-16" width="36" height="32" rx="5" fill={C.white} /><rect x="-15.500" y="-13.500" width="31" height="27" rx="3" fill={C.pink} /><path d="M0 4C-10 -2 -8 -10 -3.500 -10C-1 -10 0 -7.500 0 -6.500C0 -7.500 1 -10 3.500 -10C8 -10 10 -2 0 4Z" fill={C.white} /><path d="M-12 4C-10 10 -5 11 0 11C5 11 10 10 12 4" fill="none" stroke={C.cream} stroke-width="3.500" stroke-linecap="round" /></>],
  [/sock|left/, () => ring(C.pink, <path d="M-6 -9H2V0Q4 3 9 4Q12 9 7 10H-2Q-7 8 -6 2Z" fill={C.cream} />)],
  [/heart|love|mum/, () => <><path d="M0 16C-24 1 -19 -16 -8 -16C-3 -16 0 -12 0 -10C0 -12 3 -16 8 -16C19 -16 24 1 0 16Z" fill={C.white} /><path d="M0 12C-18 0 -15 -12.500 -8 -12.500C-3 -12.500 0 -8 0 -5C0 -8 3 -12.500 8 -12.500C15 -12.500 18 0 0 12Z" fill={C.red} /></>],
  [/star|gold|best/, () => <><path d="M0 -18L5.500 -7L18 -5.500L9 3L11.500 16L0 9.500L-11.500 16L-9 3L-18 -5.500L-5.500 -7Z" fill={C.white} stroke={C.white} stroke-width="4" stroke-linejoin="round" /><path d="M0 -14.500L4.300 -5L14 -4L7 2.500L9 12.500L0 7.500L-9 12.500L-7 2.500L-14 -4L-4.300 -5Z" fill={C.yellow} /></>],
  [/fragile|glass/, () => <><rect x="-13" y="-17" width="26" height="34" rx="4" fill={C.white} /><path d="M-8 -13H8L7 -3A7 7 0 0 1 1.500 2V9H7V13H-7V9H-1.500V2A7 7 0 0 1 -7 -3Z" fill={C.red} /><path d="M1 -13L-2 -8L3 -5L0 -1" fill="none" stroke={C.white} stroke-width="2" /></>],
  [/damp|wet|drop|water|rain|puddle/, () => ring('#1f6f94', <path d="M0 -10C6 -2 8 1 8 4A8 7 0 0 1 -8 4C-8 1 -6 -2 0 -10Z" fill="#8bd8f5" />)],
  [/raccoon|night/, () => ring(C.blue, <><ellipse cy="1" rx="10" ry="8" fill="#a49b94" /><path d="M-10 0Q-5 -4 0 1Q5 -4 10 0Q8 5 4 4Q1 4 0 2Q-1 4 -4 4Q-8 5 -10 0Z" fill={C.ink} /><circle cx="-4.500" cy="1" r="1.500" fill={C.white} /><circle cx="4.500" cy="1" r="1.500" fill={C.white} /></>)],
  [/bread|toast|sandwich|crumb/, () => <><path d="M-15 -8C-19 -18 19 -18 15 -8L14 15H-14Z" fill={C.white} stroke={C.white} stroke-width="4" stroke-linejoin="round" /><path d="M-13 -8C-17 -16 17 -16 13 -8L12 13H-12Z" fill="#c98a45" /><path d="M-9 -7C-11 -12 11 -12 9 -7L8.500 9.500H-8.500Z" fill="#f7dfae" /></>],
  [/moon|sleep|nap|bed/, () => ring('#20245e', <path d="M5 -9A10 10 0 1 0 9 6A8 8 0 1 1 5 -9Z" fill={C.yellow} />)],
  [/smile|face|happy|dennis|box/, () => <><rect x="-16" y="-15" width="32" height="30" rx="4" fill={C.white} /><path d="M-13 -9H13L12 12H-12Z" fill={C.card} /><path d="M-13 -9L-9 -13H9L13 -9Z" fill={C.cardLight} /><circle cx="-5" cy="-1" r="3.500" fill={C.white} /><circle cx="5" cy="-1" r="3.500" fill={C.white} /><circle cx="-4.500" r="1.600" fill={C.ink} /><circle cx="4.500" r="1.600" fill={C.ink} /><path d="M-5 7Q0 4 5 7" fill="none" stroke={C.ink} stroke-width="2" stroke-linecap="round" /></>],
  [/fish|sea|boat|anchor|tide/, () => ring(C.blue, <path d="M-10 0Q-2 -9 6 0L11 -5V5L6 0Q-2 9 -10 0ZM-5 -1v.1" fill={C.orange} stroke={C.ink} stroke-width="0" />)],
  [/plant|leaf|flower|cactus|lettuce/, () => ring('#2d7a3a', <path d="M0 11C-14 4 -10 -9 0 -11C10 -9 14 4 0 11ZM0 -6V11" fill="#9be15d" stroke="#2d7a3a" stroke-width="2" />)],
  [/bee|wasp/, () => ring(C.cream, <><ellipse cx="0" cy="2" rx="9" ry="6.500" fill={C.yellow} /><path d="M-3 -4V8M3 -4V8" stroke={C.ink} stroke-width="3" /><ellipse cx="-2" cy="-6" rx="4" ry="4" fill="#bfe6f5" /><ellipse cx="4" cy="-6" rx="3.500" ry="4" fill="#bfe6f5" /></>)],
];
const FALLBACK: (() => JSX.Element)[] = [
  () => ring(C.lime, <path d="M-7 0L-2 6L8 -6" fill="none" stroke={C.ink} stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" />),
  () => ring(C.violet, <path d="M3 -11L-6 2H0L-3 11L7 -3H1Z" fill={C.yellow} />),
  () => ring(C.orange, <><circle cx="-4.500" cy="-3" r="2" fill={C.ink} /><circle cx="4.500" cy="-3" r="2" fill={C.ink} /><path d="M-6 4H6" stroke={C.ink} stroke-width="3" stroke-linecap="round" /></>),
  () => <><rect x="-17" y="-11" width="34" height="22" rx="4" fill={C.white} /><rect x="-14.500" y="-8.500" width="29" height="17" rx="2" fill={C.red} /><path d="M-9 -3H9M-9 3H4" stroke={C.cream} stroke-width="3" stroke-linecap="round" /></>,
  () => ring(C.blue, <path d="M-8 6V-2L0 -9L8 -2V6Z" fill={C.cream} />),
];

/** A sticker with no <svg>, about 34 across, centred on 0,0. */
export function StickerShape({ id }: { id: string }): JSX.Element {
  const hit = ART.find(([m]) => m.test(id));
  return hit ? hit[1]() : FALLBACK[hash(id) % FALLBACK.length]!();
}
/** Square, 1:1. Any sticker id gets a picture. */
export function Sticker({ id, ...rest }: ArtProps & { id: string }) {
  return <Svg vb={[-20, -20, 40, 40]} {...rest}><StickerShape id={id} /></Svg>;
}
