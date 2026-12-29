import type { JSX } from 'preact';

/* "Oh no" rarity. Flat cut paper: one shape, one darker side, no outlines. */

const INK = '#2a1608';
const CREAM = '#fff3dc';

const Eye = ({ x, y, r = 5, ry = r, dx = 0, dy = 0, p = r * 0.45 }: { x: number; y: number; r?: number; ry?: number; dx?: number; dy?: number; p?: number }) => (
  <g>
    <ellipse cx={x} cy={y} rx={r} ry={ry} fill="#fff" />
    <circle cx={x + dx} cy={y + dy} r={p} fill={INK} />
  </g>
);

const Word = ({ x, y, s, fill = INK, children }: { x: number; y: number; s: number; fill?: string; children: string }) => (
  <text x={x} y={y} font-size={s} fill={fill} text-anchor="middle" font-family="'Titan One', 'Arial Black', sans-serif">{children}</text>
);

type BeeProps = { x: number; y: number; a?: number; s?: number; flip?: boolean; body?: string; band?: string; look?: number };
const Bee = ({ x, y, a = 0, s = 1, flip = false, body = '#ffb81f', band = INK, look = 1 }: BeeProps) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-9 -1.8 L-14.5 0 L-9 1.8z" fill={INK} />
    <ellipse cx="-4.5" cy="-10" rx="4" ry="7" transform="rotate(-28 -4.5 -10)" fill="#7cc7e6" />
    <ellipse cx="2" cy="-10.5" rx="4.4" ry="7.5" transform="rotate(14 2 -10.5)" fill="#a9dff2" />
    <ellipse rx="10.5" ry="7.4" fill={body} />
    <path d="M.5 -7.4V7.4Q-2 7.4 -3.6 7V-7Q-2 -7.4 .5 -7.4z" fill={band} />
    <path d="M-6.4 -5.9V5.9Q-8.6 4.6 -9.6 3V-3Q-8.6 -4.6 -6.4 -5.9z" fill={band} />
    <circle cx="5.6" cy="-1.4" r="3" fill="#fff" />
    <circle cx={5.6 + look} cy="-1.2" r="1.5" fill={INK} />
  </g>
);

const goose = (x: number, y: number, s: number, flip: boolean, light: string, dark: string, open = false) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {open
      ? <><path d="M9 -44 L25 -49 L11 -37z" fill="#ff9326" /><path d="M8 -38 L22 -33 L7 -33z" fill="#d96d0c" /></>
      : <><path d="M8 -44 Q20 -43 24 -37 L8 -35z" fill="#ff9326" /><path d="M8 -38 L24 -37 L8 -33z" fill="#d96d0c" /></>}
    <path d="M-9 30 C-10 8 -8 -14 -8 -36 C-8 -53 11 -53 11 -39 C11 -32 7 -30 7 -22 C7 -6 11 10 11 30z" fill={light} />
    <path d="M-9 30 C-10 8 -8 -14 -8 -36 C-8 -44 -4 -49 0 -50 C-5 -40 -2 -14 -1 30z" fill={dark} />
    <circle cx="3.6" cy="-41" r="3.4" fill="#fff" /><circle cx="4.6" cy="-40.6" r="1.7" fill={INK} />
    <path d="M-1.5 -46.5 L8.5 -43 L8.5 -45.6 L-1 -49z" fill={INK} />
  </g>
);

export const OHNO: Record<string, () => JSX.Element> = {
  'bees-unsorted': () => (
    <g>
      <path d="M-42 26 L-36 18 H36 L42 26z" fill={INK} />
      <Bee x={-20} y={22} a={-70} s={0.95} />
      <Bee x={14} y={21} a={-115} s={0.9} flip />
      <path d="M-46 25 H46 L42 54 H-42z" fill="#7d8fb3" />
      <path d="M32 25 H46 L42 54 H30z" fill="#5a6b90" />
      <rect x="-25" y="31" width="44" height="16" rx="2" fill={CREAM} />
      <Word x={-3} y={43.5} s={12}>A–Bee</Word>
      <Bee x={-2} y={-8} a={-12} s={1.75} look={-1} />
      <Bee x={-38} y={-1} a={24} flip s={1.15} />
      <Bee x={37} y={2} a={172} s={1.15} />
      <Bee x={-34} y={-36} a={-40} s={1.2} />
      <Bee x={30} y={-32} a={28} s={1.25} flip />
      <Bee x={0} y={-44} a={184} s={0.95} />
      <Bee x={-48} y={-18} a={85} s={0.7} />
      <Bee x={50} y={-15} a={-88} s={0.75} body="#ff4f9a" />
      <Bee x={14} y={-27} a={65} s={0.6} />
      <Bee x={-15} y={-27} a={-8} s={0.65} flip />
      <Bee x={-14} y={11} a={198} s={0.62} />
      <Bee x={18} y={9} a={-24} s={0.7} flip />
      <Bee x={51} y={-47} a={-30} s={0.6} />
      <Bee x={-52} y={-50} a={140} s={0.55} flip />
      <Bee x={-50} y={15} a={-60} s={0.6} />
    </g>
  ),

  'soup-loose': () => (
    <g>
      {/* the bowl it left */}
      <g transform="translate(-31 -18) rotate(-62)">
        <path d="M-22 0 H22 C22 16 12 24 0 24 C-12 24 -22 16 -22 0z" fill="#18b7e8" />
        <path d="M22 0 C22 16 12 24 0 24 L-4 23.6 C8 20 13 12 13 0z" fill="#0f86ad" />
        <rect x="-8" y="22" width="16" height="5" rx="2" fill="#0f86ad" />
        <ellipse rx="22" ry="6" fill="#0b5f7c" />
      </g>
      <path d="M-54 47 C-58 36 -40 34 -34 28 C-26 18 -20 -4 -4 -20 C8 -32 22 -30 30 -22 C38 -36 54 -28 50 -16 C46 -6 42 0 44 12 C46 24 58 32 57 44 C56 54 40 50 30 53 C14 57 -6 50 -20 54 C-34 57 -51 57 -54 47z" fill="#ff7a26" />
      <path d="M50 -16 C46 -6 42 0 44 12 C46 24 58 32 57 44 C56 54 40 50 30 53 C14 57 -6 50 -20 54 C-34 57 -51 57 -54 47 C-40 50 -30 44 -14 44 C8 44 22 46 30 34 C38 20 28 8 34 -6 C38 -14 46 -14 50 -16z" fill="#d9540f" />
      <circle cx="51" cy="-42" r="4.5" fill="#ff7a26" /><circle cx="40" cy="-50" r="2.8" fill="#ff7a26" />
      <g fill="#ffe08a">
        <g transform="translate(-16 32) rotate(-14)"><Word x={0} y={5} s={19} fill="#ffe9ae">B</Word></g>
        <g transform="translate(0 26) rotate(9)"><Word x={0} y={5} s={19} fill="#ffe9ae">Y</Word></g>
        <g transform="translate(15 29) rotate(-6)"><Word x={0} y={5} s={19} fill="#ffe9ae">E</Word></g>
      </g>
      <Eye x={7} y={-9} r={7} ry={8} dx={2.4} dy={-1} /><Eye x={24} y={-10} r={7} ry={8} dx={2.4} dy={-1} />
      <path d="M8 5 Q18 13 28 4 Q19 7 8 5z" fill={INK} />
      <circle cx="-34" cy="40" r="4.4" fill="#4fa83d" /><circle cx="38" cy="42" r="4.4" fill="#4fa83d" />
      <rect x="-9" y="6" width="9" height="8" rx="2" transform="rotate(24 -5 10)" fill="#ffc21f" />
    </g>
  ),

  'other-dennis': () => (
    <g transform="rotate(-7)">
      <path d="M-40 -50 H46 V56 H-40z" fill="#c9b793" />
      <path d="M-44 -54 H42 V52 H-44z" fill="#fff" />
      <path d="M-37 -47 H35 V25 H-37z" fill="#1d2547" />
      {/* somebody else in the room */}
      <path d="M2 -26 L4 -36 L15 -31z M32 -26 L35 -35 L22 -31z" fill="#8f6136" />
      <path d="M1 -28 H34 V25 H4z" fill="#a8743f" />
      <path d="M27 -28 H34 V25 H27z" fill="#7a5128" />
      <Eye x={9.5} y={-14} r={5} ry={5.6} dx={-1.6} dy={1.6} /><Eye x={21.5} y={-14} r={5} ry={5.6} dx={-1.6} dy={1.6} />
      {/* you, just now */}
      <path d="M-37 25 C-36 8 -27 5 -16 5 C-4 5 6 9 8 25z" fill="#ff4f9a" />
      <path d="M-4 7 C4 10 7 16 8 25 H-3z" fill="#c92f70" />
      <ellipse cx="-15" cy="-7" rx="12.5" ry="14" fill="#e6b38a" />
      <path d="M-15 7 C-8 7 -3 1 -2.6 -7 C-6 -3 -10 2 -15 7z" fill="#bd8357" />
      <path d="M-29 -5 C-31 -22 -22 -25 -13 -25 L-9 -30 L-8 -24 C0 -21 0 -12 -1.5 -7 C-5 -10 -8 -16 -10 -16 C-16 -11 -24 -13 -29 -5z" fill={INK} />
      <Eye x={-21} y={-3} r={3.8} dy={1.7} /><Eye x={-10.5} y={-3} r={3.8} dy={1.7} />
      <path d="M-19 4.5 H-12" stroke={INK} stroke-width="1.7" stroke-linecap="round" />
      <rect x="-24" y="12" width="17" height="13" rx="2" fill="#8fe3ff" />
      <path d="M-28 25 C-28 17 -21 17 -20 25z M-11 25 C-10 17 -3 17 -3 25z" fill="#e6b38a" />
      <g transform="rotate(-3 0 40)"><Word x={-6} y={43} s={13}>you. hi.</Word></g>
      <path d="M-12 -59 H14 V-46 H-12z" fill="#ffdd1f" transform="rotate(4)" />
    </g>
  ),

  'damp-spreading': () => (
    <g>
      <path d="M-40 -52 H40 V46 H-40z" fill="#ff9cc4" />
      {[-34, -18, -2, 14, 30].map((x) => <rect key={x} x={x} y="-52" width="6" height="98" fill="#ff7bb0" />)}
      <path d="M-40 -52 H-12 C-20 -44 -30 -40 -40 -26z" fill="#efe0c4" />
      <path d="M-40 -26 C-30 -40 -20 -44 -12 -52 C-10 -36 -22 -26 -40 -26z" fill="#fff" />
      <path d="M-46 44 H46 V56 H-46z" fill="#d79a55" /><path d="M-46 51 H46 V56 H-46z" fill="#b87a3a" />
      <path d="M-8 -36 C6 -46 16 -30 28 -34 C46 -38 58 -22 50 -8 C46 2 58 10 54 24 C50 38 34 32 26 40 C18 50 2 44 -6 42 C-18 40 -26 52 -40 44 C-56 36 -48 22 -52 12 C-56 -2 -44 -14 -32 -14 C-20 -16 -20 -28 -8 -36z" fill="#5f8f93" />
      <path d="M-4 -26 C6 -34 14 -20 26 -23 C38 -25 46 -16 40 -5 C36 4 46 10 42 20 C38 30 28 24 20 31 C12 38 2 32 -8 31 C-20 30 -26 38 -34 33 C-44 26 -36 18 -40 9 C-42 -2 -34 -6 -26 -6 C-14 -8 -14 -20 -4 -26z" fill="#41696f" />
      <circle cx="50" cy="-42" r="5" fill="#5f8f93" /><circle cx="-52" cy="-28" r="3.6" fill="#5f8f93" />
      <Eye x={-10} y={0} r={8} ry={9} dx={2} dy={2} /><Eye x={13} y={0} r={8} ry={9} dx={2} dy={2} />
      <path d="M-19 -1 C-18 -12 -2 -12 -1 -1z M4 -1 C5 -12 21 -12 22 -1z" fill="#2e4e54" />
      <path d="M-9 17 Q4 26 17 15" stroke={INK} stroke-width="3.4" fill="none" stroke-linecap="round" />
      <g>
        <path d="M31 34 H37 V46 H31z" fill={CREAM} /><path d="M24 36 C24 24 44 24 44 36z" fill="#e8372c" /><circle cx="31" cy="31.5" r="1.9" fill="#fff" /><circle cx="37.5" cy="33" r="1.5" fill="#fff" />
        <path d="M44 40 H47 V46 H44z" fill={CREAM} /><path d="M40 41 C40 34 51 34 51 41z" fill="#e8372c" />
      </g>
      <path d="M-33 46 C-33 41 -29 38 -29 34 C-29 38 -25 41 -25 46 A4 4 0 0 1 -33 46z" fill="#18b7e8" />
    </g>
  ),

  'rude-parrot': () => (
    <g>
      <rect x="-46" y="33" width="84" height="7" rx="3.5" fill="#a5662a" /><rect x="-9" y="38" width="7" height="19" fill="#7d4a1c" />
      <path d="M-24 57 H14 L9 51 H-19z" fill="#a5662a" />
      <path d="M-30 14 L-52 57 L-39 53 L-34 58 L-13 24z" fill="#18b7e8" /><path d="M-22 20 L-34 58 L-13 26z" fill="#0f86ad" />
      <path d="M-6 -36 L-22 -56 L-7 -49 L-6 -59 L4 -46 L12 -56 L13 -40z" fill="#ffc21f" />
      <path d="M-14 -24 C-16 -50 26 -52 27 -25 C27 -15 24 -8 25 2 C27 24 14 36 -6 35 C-24 34 -37 26 -34 12 C-30 -4 -13 -8 -14 -24z" fill="#1fa866" />
      <path d="M-34 12 C-37 26 -24 34 -6 35 C14 36 27 24 25 2 C20 18 4 24 -10 22 C-22 20 -30 16 -34 12z" fill="#137a49" />
      <path d="M-30 12 C-28 -8 -2 -12 4 0 C8 14 -8 26 -26 25 C-18 22 -22 20 -28 20 C-22 17 -26 14 -30 12z" fill="#e8372c" />
      <path d="M4 0 C8 14 -8 26 -26 25 C-12 22 0 12 4 0z" fill="#b3231a" />
      <path d="M24 -36 C40 -40 48 -26 40 -13 C38 -20 32 -22 23 -21z" fill="#ff9326" />
      <path d="M23 -21 C30 -21 35 -18 36 -14 C31 -9 24 -10 23 -14z" fill="#c9640c" />
      <ellipse cx="13" cy="-28" rx="11" ry="12" fill="#fff" />
      <circle cx="18" cy="-26" r="4.6" fill={INK} />
      <path d="M2 -28 C2 -43 24 -43 24 -29z" fill="#137a49" />
      {/* the notes on you */}
      <path d="M11 33 L10 26 H15 L16 33z" fill="#ff9326" />
      <g transform="translate(35 17) rotate(12)">
        <path d="M-15 -18 H17 V20 H-15z" fill="#5a35b8" /><path d="M-15 -18 H-10 V20 H-15z" fill="#3f2388" />
        <path d="M17 -14 H20 V22 H-12 V20 H17z" fill="#efe0c4" />
        <Word x={3.5} y={0} s={11.5} fill={CREAM}>YOU</Word>
        <path d="M-5 6 H12 M-5 11 H12" stroke="#ff8fc0" stroke-width="2.6" />
      </g>
      <path d="M4 32 C6 24 20 22 26 27 L25 32 C19 29 15 32 14 37 H5z" fill="#ff9326" />
      <path d="M-18 32 H-8 V39 H-18z" fill="#ff9326" />
    </g>
  ),

  'angry-swan': () => (
    <g>
      <path d="M36 14 L57 2 L52 13 L59 19 L42 32z" fill="#c3cfe2" />
      <path d="M-26 6 C-26 -6 -12 -14 -13 -30 C-14 -52 14 -58 20 -40 C24 -28 12 -18 8 -8 C6 0 10 4 20 4 C38 4 48 14 44 32 C40 48 20 54 0 54 C-26 54 -42 42 -40 24 C-39 14 -28 14 -26 6z" fill="#e9effa" transform="translate(-6 0)" />
      <path d="M-46 24 C-48 42 -32 54 -6 54 C14 54 34 48 38 32 C39.5 26 39 20 36 15 C32 34 16 42 -8 42 C-26 42 -40 36 -46 24z" fill="#a9b8d2" />
      <path d="M12 -44 C18 -30 6 -20 2 -8 C0 0 4 4 14 4 C2 14 -10 4 -7 -9 C-4 -22 8 -28 12 -44z" fill="#c3cfe2" />
      <path d="M-15 -43 L-48 -33 C-47 -25 -32 -26 -16 -28z" fill="#ff7a26" /><path d="M-48 -33 C-47 -25 -32 -26 -16 -28 L-16 -34z" fill="#c9540c" />
      <path d="M-19 -45 C-15 -50 -10 -48 -9 -44 L-13 -36 L-11 -27 C-15 -26 -19 -27 -19 -30z" fill={INK} />
      <Eye x={-1} y={-38} r={5.8} dx={-2} dy={1} />
      <path d="M-12 -46 L9 -51 L10 -45.5 L-9 -38.500z" fill={INK} />
      <g transform="translate(31 -9) rotate(12)">
        <path d="M-18 -26 H20 V26 H-18z" fill="#a5662a" /><path d="M15 -26 H20 V26 H15z" fill="#7d4a1c" />
        <path d="M-14 -20 H15 V22 H-14z" fill="#fffaf0" />
        <path d="M-7 -30 H9 V-20 H-7z" fill="#7d8fb3" />
        <path d="M-10 -13 l6 6 m0 -6 l-6 6 M-10 -2 l6 6 m0 -6 l-6 6 M-10 9 l6 6 m0 -6 l-6 6" stroke="#e8372c" stroke-width="2.8" stroke-linecap="round" />
        <path d="M1 -10 H12 M1 1 H10 M1 12 H12" stroke="#7d8fb3" stroke-width="3" />
      </g>
      {/* wing, doing admin */}
      <path d="M-26 20 C-16 8 8 20 20 12 C26 6 34 4 40 8 C36 12 40 14 37 18 C33 19 34 24 29 26 C20 40 -14 42 -26 20z" fill="#fff" />
      <path d="M-26 20 C-14 42 20 40 29 26 C34 24 33 19 37 18 C22 26 -4 34 -26 20z" fill="#a9b8d2" />
    </g>
  ),

  'endless-scarf': () => {
    const d = 'M4 -36 C4 -26 -40 -36 -42 -19 C-44 -2 40 -20 42 0 C44 20 -40 4 -42 22 C-43 40 14 24 34 34';
    return (
      <g>
        <path d="M-32 -54 L16 -33 M40 -54 L-8 -33" stroke="#a5662a" stroke-width="4.5" stroke-linecap="round" />
        <circle cx="-34" cy="-54" r="5" fill="#8b5cf0" /><circle cx="42" cy="-54" r="5" fill="#8b5cf0" />
        <path d={d} transform="translate(0 4)" stroke="#a82560" stroke-width="16" fill="none" />
        <path d={d} stroke="#ff4f9a" stroke-width="16" fill="none" />
        <path d={d} stroke="#ffc21f" stroke-width="16" fill="none" stroke-dasharray="7 31" stroke-dashoffset="-16" />
        <path d={d} stroke="#18b7e8" stroke-width="16" fill="none" stroke-dasharray="10 28" stroke-dashoffset="-23" />
        <path d="M-10 -46 H18 V-33 H-10z" fill="#ff4f9a" /><path d="M-10 -37 H18 V-33 H-10z" fill="#a82560" />
        <path d="M-6 -46 v6 M0 -46 v6 M6 -46 v6 M12 -46 v6" stroke="#a82560" stroke-width="2" />
        <path d="M33 25 L54 32 L52 36 L46 35 L52 41 L49 44 L43 40 L46 48 L42 50 L36 43 L36 52 L31 52 L30 41z" fill="#ff9326" />
      </g>
    );
  },

  'ticking-cake': () => (
    <g>
      <ellipse cx="0" cy="48" rx="54" ry="8" fill="#7d8fb3" /><ellipse cx="0" cy="45" rx="54" ry="8" fill="#c3cfe2" />
      <path d="M-40 -8 H40 V44 C24 50 -24 50 -40 44z" fill="#e9a94f" />
      <path d="M24 -8 H40 V44 C36 46 30 47 24 47.500z" fill="#c07f2c" />
      <path d="M-40 26 H40 V33 H-40z" fill="#fff3dc" /><path d="M24 26 H40 V33 H24z" fill="#e3cda4" />
      <path d="M-42 -8 C-42 -22 42 -22 42 -8 V8 C42 16 33 16 33 8 C33 2 27 2 27 8 V14 C27 22 18 22 18 14 H-18 V18 C-18 25 -27 25 -27 18 V10 C-27 4 -33 4 -33 10 C-33 17 -42 17 -42 10z" fill="#ff4f9a" />
      <path d="M27 -15 C36 -13 42 -11 42 -8 V8 C42 16 33 16 33 8 C33 2 27 2 27 8z" fill="#c92f70" />
      {/* the ticking part */}
      <path d="M-10 -38 L-4 -48 H4 L10 -38z" fill="#7d8fb3" />
      <path d="M-30 -30 A14 14 0 0 1 -8 -43z M30 -30 A14 14 0 0 0 8 -43z" fill="#e8372c" />
      <circle cx="0" cy="-51" r="4" fill="#ffc21f" />
      <circle cx="0" cy="-8" r="31" fill="#e8372c" />
      <path d="M0 -39 A31 31 0 0 1 0 23 C24 14 24 -30 0 -39z" fill="#b3231a" />
      <circle cx="0" cy="-8" r="23.5" fill="#ffe6a8" />
      <Eye x={-8} y={-12} r={6} dx={2} dy={-2} /><Eye x={8} y={-12} r={6} dx={2} dy={-2} />
      <path d="M0 -28 V-24 M0 8 V12 M-20 -8 H-16 M16 -8 H20" stroke={INK} stroke-width="3" stroke-linecap="round" />
      <path d="M-6 4 L0 -1 L10 4" stroke={INK} stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M-50 -34 L-43 -29 M-54 -20 H-46 M50 -34 L43 -29 M54 -20 H46" stroke={INK} stroke-width="3.4" stroke-linecap="round" />
    </g>
  ),

  'whole-tide': () => (
    <g>
      <path d="M-50 48 H54 L58 57 H-56z" fill="#a5662a" /><path d="M-56 57 L-54.5 53.6 H56.5 L58 57z" fill="#7d4a1c" />
      <path d="M-42 49 C-46 14 -40 -22 -12 -42 C10 -58 44 -48 48 -22 C49 -14 42 -10 38 -16 C32 -26 14 -26 12 -8 C10 14 28 28 52 34 C50 42 52 46 54 50z" fill="#18b7e8" />
      <path d="M12 -8 C10 14 28 28 52 34 C50 42 52 46 54 50 H-4 C-22 30 -12 -20 12 -30 C20 -30 14 -20 12 -8z" fill="#0f86ad" />
      <path d="M-12 -42 C10 -58 44 -48 48 -22 C50 -8 40 -8 37 -14 C35 -8 27 -9 27 -17 C21 -12 13 -16 16 -24 C8 -24 6 -32 11 -35 C2 -36 -6 -38 -12 -42z" fill="#fff" />
      <path d="M16 -24 C13 -16 21 -12 27 -17 C27 -9 35 -8 37 -14 C40 -8 50 -8 48 -22 C46 -16 40 -16 37 -22 C33 -18 28 -20 27 -26 C24 -22 19 -22 16 -24z" fill="#b7dcec" />
      <Eye x={-19} y={-14} r={7} ry={8} dx={1} dy={2} /><Eye x={-1} y={-14} r={7} ry={8} dx={1} dy={2} />
      <path d="M-18 3 Q-9 10 0 3" stroke={INK} stroke-width="3.2" fill="none" stroke-linecap="round" />
      <g transform="translate(8 33) rotate(-8)"><path d="M-10 0 C-4 -8 6 -7 9 0 C6 7 -4 8 -10 0z M7 0 L16 -6 V6z" fill="#ff9326" /><circle cx="-4" cy="-1" r="1.6" fill={INK} /></g>
      {/* come to stay */}
      <g transform="translate(-36 33)">
        <path d="M-8 -14 V-20 H8 V-14" stroke={INK} stroke-width="3.4" fill="none" />
        <rect x="-19" y="-14" width="38" height="31" rx="3" fill="#e8372c" /><path d="M11 -14 H16 A3 3 0 0 1 19 -11 V14 A3 3 0 0 1 16 17 H11z" fill="#b3231a" />
        <path d="M-13 -14 h4 V17 h-4z" fill="#ffc21f" /><path d="M3 -14 h4 V17 h-4z" fill="#ffc21f" />
        <path d="M-6 -5 l6 -3 l2 6 l-6 3z" fill={CREAM} />
      </g>
    </g>
  ),

  'wasp-manager': () => (
    <g>
      <path d="M-10 -6 C-24 -40 -54 -50 -57 -38 C-59 -24 -34 -4 -12 2z" fill="#a9dff2" /><path d="M-12 0 C-34 -10 -58 -8 -56 2 C-54 12 -30 12 -10 6z" fill="#7cc7e6" />
      <path d="M10 -6 C24 -40 54 -50 57 -38 C59 -24 34 -4 12 2z" fill="#7cc7e6" /><path d="M12 0 C34 -10 58 -8 56 2 C54 12 30 12 10 6z" fill="#5bacce" />
      {/* abdomen: long, thin-waisted, pointed */}
      <path d="M-3 14 H3 C5 20 15 22 15 32 C15 44 5 50 0 61 C-5 50 -15 44 -15 32 C-15 22 -5 20 -3 14z" fill="#ffdd1f" />
      <path d="M-14.3 28 L0 33 L14.3 28 C15.5 32 15 34 14 37 L0 42 L-14 37 C-15 34 -15.5 32 -14.3 28z M-10 43 L0 47 L10 43 C6 48 2 54 0 61 C-2 54 -6 48 -10 43z M-7 19.5 L0 23 L7 19.5 L3 15 H-3z" fill={INK} />
      <path d="M3 14 C5 20 15 22 15 32 C15 44 5 50 0 61 C2 46 6 34 3 14z" fill="#a86a00" opacity=".4" />
      {/* shirt */}
      <path d="M-15 -10 C-19 2 -14 10 -7 17 H7 C14 10 19 2 15 -10z" fill="#fffaf0" /><path d="M8 -10 H15 C19 2 14 10 7 17 H4 C8 8 10 0 8 -10z" fill="#c3cfe2" />
      <path d="M-4 -6 H4 L3 -1 L5.5 11 L0 17 L-5.5 11 L-3 -1z" fill="#e8372c" />
      <path d="M-12 -11 L0 -2 L12 -11 L8 -15 H-8z" fill="#c3cfe2" />
      <path d="M-27 11 L-31 20 M27 10 L36 2" stroke={INK} stroke-width="4" stroke-linecap="round" />
      <path d="M-13 -3 L-27 11" stroke="#fffaf0" stroke-width="7.5" /><path d="M13 -3 L27 10" stroke="#c3cfe2" stroke-width="7.5" />
      <g transform="translate(42 -6) rotate(6)"><path d="M8 -5 h5 v9 h-5" stroke="#c92f70" stroke-width="3" fill="none" /><path d="M-9 -9 H9 V10 H-9z" fill="#ff4f9a" /><path d="M4 -9 H9 V10 H4z" fill="#c92f70" /><path d="M-5 -2 V5 M-1.5 1 V5 M2 3.5 V5" stroke="#fff" stroke-width="2.4" /><ellipse cy="-9" rx="9" ry="2.2" fill={INK} /></g>
      <g transform="translate(-34 34)"><path d="M-5 -8 V-13 H5 V-8" stroke={INK} stroke-width="3" fill="none" /><rect x="-16" y="-9" width="32" height="23" rx="2.5" fill="#a5662a" /><path d="M9 -9 H13.5 A2.5 2.5 0 0 1 16 -6.5 V11.5 A2.5 2.5 0 0 1 13.5 14 H9z" fill="#7d4a1c" /><rect x="-3" y="-2" width="6" height="5" fill="#ffc21f" /></g>
      {/* head: narrow jaw, mandibles, combover */}
      <path d="M-7 -46 L-14 -55 L-24 -57 M7 -46 L14 -55 L24 -57" stroke={INK} stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M-5 -14 C-9 -10 -6 -6 -1 -6 L-1 -12z M5 -14 C9 -10 6 -6 1 -6 L1 -12z" fill={INK} />
      <path d="M-21 -36 C-20 -54 20 -54 21 -36 C21 -26 10 -20 7 -11 H-7 C-10 -20 -21 -26 -21 -36z" fill="#ffdd1f" />
      <path d="M11 -47.5 C17 -45.5 20.5 -42 21 -36 C21 -26 10 -20 7 -11 H1 C10 -22 16 -32 11 -47.500z" fill="#e0a800" />
      <path d="M-20 -41 C-16 -52 8 -54 17 -45 C8 -46 0 -45 -8 -42 M-20 -41" fill={INK} /><path d="M-19 -43 C-12 -48 4 -48 15 -44" stroke="#7d4a1c" stroke-width="1.6" fill="none" />
      <ellipse cx="-9" cy="-33" rx="8.5" ry="7.5" fill="#fff" stroke={INK} stroke-width="2.6" /><ellipse cx="9" cy="-33" rx="8.5" ry="7.5" fill="#fff" stroke={INK} stroke-width="2.6" />
      <circle cx="-7" cy="-31" r="2.9" fill={INK} /><circle cx="11" cy="-31" r="2.9" fill={INK} />
      <path d="M-17.5 -33 A8.5 7.5 0 0 1 -.5 -33z M.5 -33 A8.5 7.5 0 0 1 17.5 -33z" fill="#d99c00" />
      <path d="M-5 -17 Q0 -21 5 -17" stroke={INK} stroke-width="2.8" fill="none" stroke-linecap="round" />
    </g>
  ),

  'jelly-escape': () => (
    <g>
      <g transform="translate(-36 47) rotate(-8)"><ellipse rx="21" ry="6.5" fill="#7d8fb3" /><ellipse cy="-2.5" rx="21" ry="6.5" fill="#c3cfe2" /><ellipse cy="-2.5" rx="13" ry="3.5" fill="#37c98b" /></g>
      <path d="M-36 45 C-20 52 -4 46 10 50 L14 56 C-6 58 -24 54 -36 48z" fill="#1f9c67" />
      <path d="M-46 -36 L18 0" stroke="#7d4a1c" stroke-width="4.5" stroke-linecap="round" />
      <path d="M-57 -24 C-60 -4 -32 0 -31 -18 C-31 -27 -37 -31 -43 -33 C-50 -33 -55 -31 -57 -24z" fill="#e8372c" /><path d="M-43 -33 L-53 -46 L-42 -41 L-34 -47z" fill="#b3231a" />
      <circle cx="-49" cy="-21" r="2.8" fill="#fff" /><circle cx="-39" cy="-24" r="2.8" fill="#fff" /><circle cx="-43" cy="-12" r="2.8" fill="#fff" />
      {/* two wobbly tiers, leaning into it */}
      <path d="M8 -17 C6 -26 14 -38 26 -38 C40 -39 49 -30 48 -20 C48 -14 44 -11 40 -13 C38 -8 32 -8 29 -12 C26 -7 20 -7 18 -12 C15 -9 9 -11 8 -17z" transform="translate(4 0)" fill="#5fe0a8" />
      <path d="M36 -37 C46 -36 53 -29 52 -20 C52 -14 48 -11 44 -13 C42 -8 36 -8 33 -12 C42 -16 42 -28 36 -37z" fill="#2fb67d" />
      <path d="M-6 44 C-12 20 -4 -12 10 -14 C20 -17 44 -18 50 -13 C60 -4 62 24 55 46 C53 56 43 56 41 49 C38 57 28 57 25 50 C22 57 12 57 10 50 C6 56 -4 54 -6 44z" fill="#37c98b" />
      <path d="M50 -13 C60 -4 62 24 55 46 C53 56 43 56 41 49 C46 30 46 6 40 -15.5 C44 -15.5 48 -15 50 -13z" fill="#1f9c67" />
      <path d="M10 -6 C2 4 -1 20 1 38 M12 34 C12 38 12 40 13 43 M27 34 C27 38 27 40 27 43" stroke="#a6f0d0" stroke-width="4" stroke-linecap="round" fill="none" />
      <path d="M16 -28 C18 -32 22 -34 26 -34" stroke="#c9f8e4" stroke-width="3.6" stroke-linecap="round" fill="none" />
      <circle cx="32" cy="-43" r="7.5" fill="#e8372c" /><path d="M32 -49 Q34 -56 42 -57" stroke="#7d4a1c" stroke-width="2.8" fill="none" stroke-linecap="round" />
      <Eye x={14} y={5} r={8} ry={9.5} dx={-3.5} /><Eye x={34} y={5} r={8} ry={9.5} dx={-3.5} />
      <ellipse cx="23" cy="24" rx="5" ry="5.5" fill={INK} />
    </g>
  ),

  'geese-several': () => (
    <g>
      {goose(-14, 0, 0.95, true, '#c9d3e4', '#9dabc4')}
      {goose(25, -2, 0.95, false, '#c9d3e4', '#9dabc4')}
      {goose(-33, 14, 0.95, true, '#b98d63', '#8f6640')}
      {goose(38, 20, 0.85, false, '#b98d63', '#8f6640')}
      <path d="M-34 57 C-34 30 -18 18 -6 20 H18 C32 18 46 32 46 57z" fill="#9dabc4" />
      {goose(3, 22, 1.12, false, '#f3f6fb', '#b9c6dc', true)}
      <path d="M-54 57 C-56 38 -42 30 -28 32 C-14 34 -10 46 -10 57z" fill="#b98d63" /><path d="M-28 32 C-14 34 -10 46 -10 57 H-20 C-18 46 -20 38 -28 32z" fill="#8f6640" />
      <path d="M20 57 C20 40 30 34 40 35 C52 36 58 46 57 57z" fill="#b98d63" /><path d="M40 35 C52 36 58 46 57 57 H48 C50 48 46 40 40 35z" fill="#8f6640" />
      <path d="M-25 57 C-26 38 -12 32 2 33 C20 34 29 44 28 57z" fill="#f3f6fb" /><path d="M2 33 C20 34 29 44 28 57 H15 C18 46 14 38 2 33z" fill="#b9c6dc" />
      <circle cx="-39" cy="46" r="9.5" fill="#ffdd1f" /><Word x={-39} y={51} s={14}>1</Word>
      <circle cx="-1" cy="46" r="10" fill="#ffdd1f" /><Word x={-1} y={51.3} s={15}>2</Word>
      <circle cx="42" cy="47" r="9" fill="#ffdd1f" /><Word x={42} y={52} s={14}>4</Word>
    </g>
  ),

  'cursed-recorder': () => (
    <g>
      <g transform="rotate(38)">
        <path d="M-9 -66 L6 -58 H9 V-44 H-9z" fill="#f3dcae" />
        <path d="M-12 -46 H12 V-34 H-12z" fill="#7d4a1c" />
        <path d="M-11 -34 H11 L10 38 H-10z" fill="#f3dcae" /><path d="M4 -34 H11 L10 38 H4z" fill="#cfa866" />
        <path d="M3 -57 L6 -58 H9 V-46 H3z" fill="#cfa866" /><path d="M5 -46 H12 V-34 H5z" fill="#57300f" />
        <path d="M-13 38 H13 V48 H-13z" fill="#7d4a1c" /><path d="M5 38 H13 V48 H5z" fill="#57300f" />
        <path d="M-9 48 H9 L14 63 H-14z" fill="#f3dcae" /><path d="M4 48 H9 L14 63 H6z" fill="#cfa866" />
        <circle cx="0" cy="24" r="3" fill={INK} /><circle cx="0" cy="33" r="2.6" fill={INK} />
      </g>
      {/* the finger holes look back */}
      <g transform="translate(5 -5) rotate(4)">
        <ellipse cx="-10" cy="-4" rx="8.5" ry="9.5" fill={INK} /><ellipse cx="10" cy="-4" rx="8.5" ry="9.5" fill={INK} />
        <circle cx="-10" cy="-2" r="5" fill="#c6f135" /><circle cx="10" cy="-2" r="5" fill="#c6f135" /><circle cx="-9" cy="-1" r="2.2" fill={INK} /><circle cx="11" cy="-1" r="2.2" fill={INK} />
        <path d="M-20 -16 L-2 -9 L-3 -5 L-20 -11z M20 -16 L2 -9 L3 -5 L20 -11z" fill={INK} />
        <path d="M-19 19 C-18 8 0 8 1 19 L-3 16 L-6 20 L-9 16 L-12 20 L-15 16z" fill={INK} />
      </g>
      <g fill="#8b5cf0">
        <path d="M-50 -30 L-46 -52 L-26 -46 L-28 -40 L-41 -44 L-44 -28z" /><ellipse cx="-49" cy="-27" rx="7" ry="5.5" transform="rotate(-20 -49 -27)" />
        <path d="M-32 2 L-37 -17 L-31 -19 L-25 1z" /><ellipse cx="-31" cy="3" rx="6.5" ry="5" transform="rotate(-20 -31 3)" />
      </g>
      <g fill="#5a35b8">
        <path d="M40 38 L36 16 L54 11 L56 16 L43 21 L46 37z" /><ellipse cx="40" cy="39" rx="7" ry="5.5" transform="rotate(-20 40 39)" />
        <path d="M14 52 L10 36 L15 34 L20 51z" /><ellipse cx="14" cy="52" rx="6" ry="4.6" transform="rotate(-20 14 52)" />
      </g>
    </g>
  ),

  'fog-personal': () => (
    <g>
      <path d="M-14 34 H-2 V50 H-14z M6 34 H18 V50 H6z" fill="#3a4a72" />
      <path d="M-24 58 C-24 48 -14 47 -2 48 V58z M6 58 V48 C18 47 28 48 29 58z" fill={INK} />
      <path d="M-20 -38 C-20 -62 24 -62 24 -38z" fill={INK} /><path d="M-21 -45 H25 V-38 H-21z" fill="#e8372c" /><rect x="-32" y="-40" width="68" height="7" rx="3.5" fill={INK} />
      <path d="M-24 -26 C-26 -40 -8 -42 -2 -35 C4 -42 26 -42 27 -27 C42 -30 52 -16 43 -5 C58 0 57 20 42 22 C42 36 24 42 14 35 C6 43 -10 42 -15 35 C-28 42 -46 34 -42 20 C-58 18 -58 -2 -43 -5 C-50 -18 -38 -28 -24 -26z" fill="#c8d0de" />
      <path d="M43 -5 C58 0 57 20 42 22 C42 36 24 42 14 35 C6 43 -10 42 -15 35 C-28 42 -46 34 -42 20 C-30 28 -18 20 -10 24 C2 30 14 28 20 21 C32 22 40 10 43 -5z" fill="#97a4ba" />
      <path d="M-55 -14 H-36 M-50 27 H-22 M30 -17 H55 M22 29 H52 M-26 13 H-10 M18 12 H34" stroke="#e9eef6" stroke-width="5" stroke-linecap="round" />
      <path d="M-55 -14 H-46 M-50 27 H-42 M46 -17 H55 M42 29 H52" stroke="#97a4ba" stroke-width="5" stroke-linecap="round" />
      <Eye x={-9} y={-12} r={9} ry={10} dx={0} dy={3} /><Eye x={13} y={-12} r={9} ry={10} dx={0} dy={3} />
      <path d="M-18.5 -13 A9.5 10.5 0 0 1 .5 -13z M3.5 -13 A9.5 10.5 0 0 1 22.5 -13z" fill="#7f8da6" />
      <path d="M-5 9 Q3 4 11 9" stroke={INK} stroke-width="3.4" stroke-linecap="round" fill="none" />
    </g>
  ),

  'opened-paint': () => (
    <g>
      <path d="M-55 44 C-58 34 -42 32 -32 30 H30 C42 30 50 34 47 42 C56 44 58 54 46 55 C34 56 30 52 20 55 C4 60 -8 52 -22 55 C-36 58 -52 56 -55 44z" fill="#ff4f9a" />
      <path d="M47 42 C56 44 58 54 46 55 C34 56 30 52 20 55 C4 60 -8 52 -22 55 C-36 58 -52 56 -55 44 C-40 52 -26 46 -10 47 C10 48 30 50 47 42z" fill="#c92f70" />
      <path d="M-35 -44 H31 V36 C20 41 -24 41 -35 36z" fill="#b6c3da" /><path d="M16 -44 H31 V36 C28 38 22 39 16 39.500z" fill="#7d8fb3" />
      <path d="M-38 -49 H34 V-41 C20 -35 -24 -35 -38 -41z" fill="#8b9bbb" /><path d="M16 -49 H34 V-41 C30 -39.5 24 -38 16 -37.300z" fill="#5a6b90" />
      <ellipse cx="-2" cy="-49" rx="36" ry="8" fill="#a9b8d2" /><ellipse cx="-2" cy="-48" rx="29" ry="5.5" fill="#7d8fb3" />
      <path d="M-35 -26 C-22 -21 18 -21 31 -26 V15 C18 20 -22 20 -35 15z" fill="#ffc21f" /><path d="M16 -22.8 C22 -23.5 28 -24.7 31 -26 V15 C28 16.5 22 17.7 16 18.300z" fill="#d99c00" />
      <g transform="translate(-10 -3) rotate(180)"><Word x={0} y={0} s={17} fill="#c22820">THIS</Word><Word x={0} y={13} s={12}>WAY UP</Word></g>
      <path d="M-37 24 C-34 58 30 58 33 24" stroke="#3a4a72" stroke-width="3.4" fill="none" />
      <circle cx="-36" cy="22" r="4.5" fill="#3a4a72" /><circle cx="32" cy="22" r="4.5" fill="#3a4a72" />
      <path d="M-35 30 C-24 34 20 34 31 30 V36 C36 44 24 46 24 38 C14 46 8 38 2 40 C-4 50 -12 46 -12 39 C-22 42 -30 46 -38 40z" fill="#ff4f9a" /><path d="M-30 36 H28 V44 H-30z" fill="#ff4f9a" />
      {[[45, 25, 10], [54, 8, 24], [44, -9, -4], [53, -26, 18]].map(([x, y, a]) => (
        <g key={y} transform={`translate(${x} ${y}) rotate(${a})`} fill="#ff4f9a"><ellipse cy="2" rx="3.6" ry="3" /><circle cx="-3.6" cy="-2" r="1.5" /><circle cy="-3.4" r="1.6" /><circle cx="3.6" cy="-2" r="1.5" /></g>
      ))}
    </g>
  ),

  'meeting-invite': () => (
    <g>
      {/* sensible shoes, in pursuit */}
      <path d="M-14 34 L-26 47 M14 34 L24 45" stroke={INK} stroke-width="5.5" stroke-linecap="round" />
      <path d="M-34 42 L-24 50 L-31 58 C-37 56 -40 52 -38 46z" fill="#7d4a1c" /><path d="M18 45 H28 C36 45 42 49 42 55 H18z" fill="#7d4a1c" />
      <g transform="rotate(6)">
        <path d="M-32 -42 H42 V38 H-32z" fill="#a9b8d2" /><path d="M-37 -46 H37 V34 H-37z" fill="#dfe9f8" />
        <path d="M-37 -46 H37 V-25 H-37z" fill="#e8372c" /><path d="M23 -46 H37 V-25 H23z" fill="#b3231a" />
        <path d="M-20 -54 V-40 M0 -54 V-40 M20 -54 V-40" stroke={INK} stroke-width="5" stroke-linecap="round" />
        <Eye x={-13} y={-9} r={9.5} ry={11} dx={3} dy={1} /><Eye x={13} y={-9} r={9.5} ry={11} dx={3} dy={1} />
        <path d="M-23 -9 A9.5 11 0 0 1 -3.5 -9z" fill="#a9b8d2" />
        <path d="M-12 9 Q2 18 16 6" stroke={INK} stroke-width="3.6" fill="none" stroke-linecap="round" />
        <path d="M-5 20 H5 L3.5 25 L8 44 L0 52 L-8 44 L-3.5 25z" fill="#18b7e8" /><path d="M1 20 H5 L3.5 25 L8 44 L0 52z" fill="#0f86ad" />
      </g>
      <path d="M-58 -16 H-46 M-56 2 H-48 M-58 20 H-46" stroke="#7d8fb3" stroke-width="4" stroke-linecap="round" />
    </g>
  ),
};
