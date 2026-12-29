import type { CSSProperties } from 'preact';
import { C, Letters, lettersWidth, mix, Svg, type ArtProps } from './base';
import { rays } from './geom';
import { SockShape } from './sock';
import { GLOVE_D, GloveShape } from './glove';

// ------------------------------------------------------------------ rays
const RAY = rays(0, 0, 1000, 20, 0, 0.5, 0.25);
/** Sunburst. Fills its positioned parent, which should hide overflow. cx, cy: where the rays meet, in percent. */
export function Rays({ colour = C.yellow, colour2 = C.gold, spin, cx = 50, cy = 50, class: cls }: { colour?: string; colour2?: string; spin?: boolean; cx?: number; cy?: number; class?: string }) {
  return (
    <div class={`art-rays${cls ? ` ${cls}` : ''}`} aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: colour, pointerEvents: 'none' }}>
      <svg class="art" viewBox="-500 -500 1000 1000" preserveAspectRatio="xMidYMid slice" focusable="false" style={{ position: 'absolute', left: `${cx - 100}%`, top: `${cy - 100}%`, width: '200%', height: '200%' }}>
        <g class={spin ? 'a-spin' : undefined}><path d={RAY} fill={colour2} /></g>
      </svg>
    </div>
  );
}
/** A small flat glow star of wedges to put behind one card or box. Square. */
export function Burst({ colour = C.yellow, spin, ...rest }: ArtProps & { colour?: string; spin?: boolean }) {
  return <Svg vb={[-100, -100, 200, 200]} {...rest}><g class={spin ? 'a-spin' : undefined}><path d={rays(0, 0, 100, 18, 30, 0.55)} fill={colour} /><circle r="66" fill={colour} /></g></Svg>;
}

// ------------------------------------------------------------------ tongue
/** Conveyor tongue. Fills its parent at any width and height without stretching its details. `tip` rounds an end. */
export function Tongue({ tip = 'none', class: cls, style }: { tip?: 'none' | 'left' | 'right' | 'both'; class?: string; style?: CSSProperties }) {
  const l = tip === 'left' || tip === 'both', r = tip === 'right' || tip === 'both';
  const bar = (y: string, h: string, fill: string, rx: number) => <rect x={l ? '0' : '-60'} y={y} width={l && r ? '100%' : '100%'} height={h} fill={fill} rx={l || r ? rx : 0} style={l || r ? undefined : { width: 'calc(100% + 120px)' }} />;
  return (
    <svg class={`art${cls ? ` ${cls}` : ''}`} width="100%" height="100%" aria-hidden="true" focusable="false" style={{ overflow: 'hidden', ...style }}>
      {l !== r ? (
        <svg width="100%" height="100%" overflow="hidden"><rect x={l ? '0' : '-80'} y="0" height="100%" rx="44" fill={C.pinkDark} style={{ width: 'calc(100% + 80px)' }} /><rect x={l ? '0' : '-80'} y="0" height="88%" rx="40" fill={C.pink} style={{ width: 'calc(100% + 80px)' }} /></svg>
      ) : <>{bar('0', '100%', C.pinkDark, 44)}{bar('0', '88%', C.pink, 40)}</>}
      <rect x={l ? '36' : '0'} y="42%" height="4.500%" rx="4" fill={C.pinkDark} opacity="0.7" style={{ width: `calc(100% - ${(l ? 36 : 0) + (r ? 36 : 0)}px)` }} />
      {Array.from({ length: 24 }, (_, i) => <ellipse key={i} cx={`${l || r ? (l ? 9 : 2) + i * (l && r ? 3.500 : 3.800) : 2 + i * 4.200}%`} cy={i % 2 ? '8%' : '79%'} rx={i % 3 ? 7 : 4.500} ry={i % 3 ? 2.800 : 2.200} fill="#ff86ba" />)}
    </svg>
  );
}

// ------------------------------------------------------------------ hand
const HANDS = { light: ['#ffc79e', '#eba377'], mid: ['#d9955f', '#bb7743'], dark: ['#8a5535', '#6d4027'] } as const;
/** Pointing right. 170:104. */
export function Hand({ tone = 'light', sleeve = C.blue, ...rest }: ArtProps & { tone?: keyof typeof HANDS; sleeve?: string }) {
  const [a, b] = HANDS[tone];
  return (
    <Svg vb={[-84, -52, 170, 104]} {...rest}>
      <path d="M-84 -30L-44 -36V40L-84 42Z" fill={sleeve} /><path d="M-84 16L-44 14V40L-84 42Z" fill={mix(sleeve, C.ink, 0.2)} />
      <rect x="-50" y="-40" width="16" height="84" rx="7" fill={mix(sleeve, C.white, 0.35)} />
      <path d="M-36 -28C-24 -36 -6 -38 8 -32L70 -30C84 -29 84 -9 70 -9L24 -8C30 -6 30 6 24 8C29 10 28 22 21 23C25 26 22 36 14 37C0 42 -22 40 -36 34Z" fill={a} />
      <path d="M-36 14C-20 26 2 24 21 23C25 26 22 36 14 37C0 42 -22 40 -36 34Z" fill={b} />
      <path d="M2 -8H24M4 8H24M6 23H20" stroke={b} stroke-width="4" stroke-linecap="round" />
      <path d="M-20 -30C-14 -46 0 -50 8 -46C14 -42 8 -34 2 -30C2 -16 -6 -8 -14 -6Z" fill={a} /><path d="M2 -30C2 -16 -6 -8 -14 -6" fill="none" stroke={b} stroke-width="4" stroke-linecap="round" />
      <path d="M66 -26C74 -26 77 -22 77 -19.500L66 -19Z" fill="#fff0e4" />
    </Svg>
  );
}

// ------------------------------------------------------------------ speech tail
/** Tail for a speech bubble. 40:44. Points down and to the left unless flipped; `up` turns it over. */
export function SpeechTail({ colour = C.cream, flip, up, ...rest }: ArtProps & { colour?: string; flip?: boolean; up?: boolean }) {
  return <Svg vb={[0, 0, 40, 44]} {...rest}><path transform={`${flip ? 'translate(40 0) scale(-1 1)' : ''}${up ? 'translate(0 44) scale(1 -1)' : ''}` || undefined} d="M6 0H38C32 18 20 34 2 43C9 30 10 14 6 0Z" fill={colour} /></Svg>;
}

// ------------------------------------------------------------------ light from the lid
/** Light spilling up out of a box. 300:200; the narrow end is the middle 46% of the bottom edge. */
export function LidLight({ colour = C.yellow, ...rest }: ArtProps & { colour?: string }) {
  return (
    <Svg vb={[0, 0, 300, 200]} {...rest}>
      <g class="a-glow"><path d="M81 200L0 0H92L117 200ZM219 200L300 0H208L183 200Z" fill={colour} opacity="0.32" /><path d="M117 200L92 0H208L183 200Z" fill={colour} opacity="0.6" /></g>
      <g fill={C.white} opacity="0.9"><circle cx="124" cy="120" r="3.500" /><circle cx="178" cy="76" r="4.500" /><circle cx="140" cy="44" r="3" /><circle cx="222" cy="110" r="3" /><circle cx="70" cy="70" r="3.500" /></g>
    </Svg>
  );
}

// ------------------------------------------------------------------ confetti
const PARTY = [C.pink, C.blue, C.red, C.violet, C.orange, C.lime] as const;
/** One piece: mostly tiny socks, some paper. Square. `i` picks colour and kind; `gloves` for the second run. */
export function ConfettiPiece({ i = 0, gloves, ...rest }: ArtProps & { i?: number; gloves?: boolean }) {
  const c = PARTY[i % PARTY.length]!;
  const kind = i % 4;
  return (
    <Svg vb={[-60, -60, 120, 120]} {...rest}>
      {kind === 3 ? <path d="M-22 -34L26 -26L18 34L-28 24Z" fill={c} />
        : gloves ? <GloveShape base={c} accent={C.cream} pattern="stripes" />
          : <SockShape base={c} accent={C.cream} pattern={kind === 1 ? 'dots' : 'stripes'} />}
    </Svg>
  );
}

// ------------------------------------------------------------------ logo
/** "Mostly Socks" on two lines with a sock tucked in beside them. 690:366. `gloves` for the second run. `line` 740:130 sits on one line. */
export function Logo({ gloves, line, colour = C.cream, ink = C.ink, ...rest }: ArtProps & { gloves?: boolean; line?: boolean; colour?: string; ink?: string }) {
  const word = gloves ? 'Gloves' : 'Socks';
  if (line) {
    const w1 = lettersWidth('Mostly', 74), w2 = lettersWidth(word, 74), w = w1 + 26 + w2;
    return <Svg vb={[-8, -104, w + 20, 142]} {...rest}>{[ink, null].map((f, i) => <g key={i} transform={i ? undefined : 'translate(4 5)'}><Letters text="Mostly" h={74} fill={f ?? colour} /><Letters text={word} x={w1 + 26} h={74} fill={f ?? C.yellow} /></g>)}</Svg>;
  }
  return <Svg vb={[34, 6, 690, 366]} {...rest}><LogoShape word={word} gloves={gloves} colour={colour} ink={ink} /></Svg>;
}
/** Letters set one by one so they can jostle. */
function Row({ text, x, y, h, fill, ink, tilt, gap = 0 }: { text: string; x: number; y: number; h: number; fill: string; ink: string; tilt: number[]; gap?: number }) {
  let at = x;
  const put = [...text].map((ch, i) => { const w = lettersWidth(ch, h); const o = { ch, x: at + w / 2, t: tilt[i % tilt.length]! }; at += w + gap; return o; });
  const draw = (f: string, dx: number, dy: number, sw: number) => put.map((o, i) => <g key={i} transform={`translate(${o.x + dx} ${y + dy + (i % 2 ? 4 : -3)}) rotate(${o.t})`} stroke={f} stroke-width={sw * (700 / h)} stroke-linejoin="round"><Letters text={o.ch} h={h} mid fill={f} /></g>);
  return <>{draw(ink, 0, 0, 20)}{draw(ink, 7, 10, 20)}{draw(fill, 0, 0, 0)}</>;
}
function LogoShape({ word, gloves, colour, ink }: { word: string; gloves?: boolean; colour: string; ink: string }) {
  return (
    <g>
      <g transform="rotate(-4 310 90)"><Row text="Mostly" x={92} y={132} h={96} fill={colour} ink={ink} tilt={[-3, 2, -2, 3, -2, 3]} gap={2} /></g>
      <g transform="rotate(-2 310 270)">
        <Row text={word} x={gloves ? 34 : 60} y={320} h={gloves ? 118 : 136} fill={C.yellow} ink={ink} tilt={[-4, 3, -2, 3, 5]} gap={3} />
      </g>
      <g transform="translate(650 92) rotate(12) scale(1.150)"><SockOrGlove gloves={gloves} ink={ink} /></g>
    </g>
  );
}
function SockOrGlove({ gloves, ink }: { gloves?: boolean; ink: string }) {
  const art = gloves ? <GloveShape base={C.pink} accent={C.cream} pattern="stripes" /> : <SockShape base={C.pink} accent={C.cream} pattern="stripes" />;
  return <>{gloves ? <path d={GLOVE_D} fill={ink} stroke={ink} stroke-width="15" stroke-linejoin="round" /> : <path d="M-34 -54H16V-6C18 6 30 8 40 12C62 20 62 44 44 52C32 58 4 58 -10 51C-30 43 -36 26 -35 8Z" fill={ink} stroke={ink} stroke-width="15" stroke-linejoin="round" />}{art}</>;
}
