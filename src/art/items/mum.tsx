import type { ComponentChildren, JSX } from 'preact';
import './rare.css';

/* "Call your mum" rarity: shown huge, so each has moving parts (rare.css).
   Flat cut paper: one shape, one darker side, no outlines. */

const INK = '#2a1608';
const CREAM = '#fff3dc';
const PAPER = '#fffaf0';

const Eyes = ({ x, y, gap, r, ry = r * 1.12, dx = 0, dy = 0 }: { x: number; y: number; gap: number; r: number; ry?: number; dx?: number; dy?: number }) => (
  <g class="rare-blink">
    {[-gap / 2, gap / 2].map((o) => (
      <g key={o}>
        <ellipse cx={x + o} cy={y} rx={r} ry={ry} fill="#fff" />
        <circle cx={x + o + dx} cy={y + dy} r={r * 0.46} fill={INK} />
      </g>
    ))}
  </g>
);

const Word = ({ x, y, s, fill = INK, children }: { x: number; y: number; s: number; fill?: string; children: ComponentChildren }) => (
  <text x={x} y={y} font-size={s} fill={fill} text-anchor="middle" font-family="'Titan One', 'Arial Black', sans-serif">{children}</text>
);

const Spark = ({ x, y, s = 1, fill = '#fff', late = '' }: { x: number; y: number; s?: number; fill?: string; late?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path class={`rare-twinkle ${late}`} d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2z" fill={fill} />
  </g>
);

export const MUM: Record<string, () => JSX.Element> = {
  'pigeon-law': () => (
    <g>
      {/* case law */}
      <path d="M-34 47 H36 V58 H-34z" fill="#18b7e8" /><path d="M24 47 H36 V58 H24z" fill="#0f86ad" />
      <path d="M-28 37 H30 V47 H-28z" fill="#8b5cf0" /><path d="M20 37 H30 V47 H20z" fill="#5a35b8" />
      <path d="M-28 39 h2.4 v6 h-2.4z M-34 49 h4 v7 h-4z" fill={CREAM} />
      <Word x={-2.5} y={44.8} s={7.2} fill={CREAM}>CRUMB LAW</Word><Word x={-4} y={56} s={8}>VOL. COO</Word>
      <path d="M0 26 V34 M13 26 V34" stroke="#e8372c" stroke-width="4" /><path d="M-6 35 H6 M7 35 H20" stroke="#e8372c" stroke-width="4" stroke-linecap="round" />
      <path d="M-24 12 L-57 20 L-50 6 L-20 2z" fill="#6b7a94" />
      <path d="M4 -34 C6 -20 -4 -10 -17 -4 C-28 0 -36 8 -34 12 C-28 26 -10 31 6 30 C26 29 34 16 33 0 C32 -10 30 -16 31 -26z" fill="#8f9cb8" />
      <path d="M33 0 C34 16 26 29 6 30 C-10 31 -28 26 -34 12 C-22 20 -4 22 10 18 C24 14 31 6 33 0z" fill="#6b7a94" />
      <path d="M3 -22 C10 -16 24 -15 31.5 -20 C30.5 -15 31 -12 32 -8 C22 -3 6 -5 -4 -12 C0 -15 2 -18 3 -22z" fill="#38a68f" /><path d="M-4 -12 C6 -5 22 -3 32 -8 L33 -2 C22 3 4 1 -10 -7.500z" fill="#8b5cf0" />
      {/* the degree, under the wing */}
      <g transform="translate(-13 15) rotate(14)">
        <path d="M-37 -7 H25 V7 H-37z" fill={PAPER} /><path d="M-37 1.5 H25 V7 H-37z" fill="#dcc9a2" />
        <ellipse cx="25" rx="3.6" ry="7" fill="#efd9ac" /><path d="M25 -3.6 a1.8 3.6 0 1 1 -1 6" stroke="#b87a3a" stroke-width="1.4" fill="none" />
        <path d="M-29 7 L-34 20 L-28 17 L-24 21 L-22 7z" fill="#b3231a" /><path d="M-30 -7 H-21 V7 H-30z" fill="#e8372c" />
      </g>
      <path d="M-34 6 C-22 -8 2 -6 10 2 C16 8 10 20 -4 22 C-14 23 -20 20 -26 21 L-22 16 L-36 17 L-28 11 L-42 10z" fill="#a9b5cd" />
      <path d="M10 2 C16 8 10 20 -4 22 C-14 23 -20 20 -26 21 L-22 16 C-8 18 6 14 10 2z" fill="#55637c" />
      <g class="rare-nod">
        <path d="M2 -28 C2 -48 33 -48 33 -28 C33 -22 32 -19 31.5 -16 C22 -11 10 -13 3 -18 C4 -22 2 -24 2 -28z" fill="#8f9cb8" />
        <path d="M31 -31 L50 -24 L32 -20z" fill="#ff9326" /><path d="M32 -24 L50 -24 L32 -19z" fill="#c9640c" /><path d="M30 -32 C35 -33 37 -29 33 -27 L31 -27z" fill="#fff" />
        <g class="rare-blink"><circle cx="22" cy="-28" r="6.5" fill="#ff9326" /><circle cx="23" cy="-28" r="3" fill={INK} /></g>
        <circle cx="22" cy="-28" r="8.2" fill="none" stroke="#ffc21f" stroke-width="2.6" /><path d="M16 -22.5 C12 -14 12 -4 18 4" fill="none" stroke="#ffc21f" stroke-width="1.5" />
        <path d="M5 -45 L31 -43 L31 -35 C22 -40 12 -40 4 -36z" fill="#170b03" />
        <path d="M-10 -47 L20 -57 L46 -44 L16 -36z" fill={INK} /><path d="M-10 -47 L16 -36 L46 -44 L46 -42 L16 -33.5 L-10 -45z" fill="#5b3a1e" />
        <g class="rare-sway"><path d="M17.5 -47 L-3 -41 L-4 -28" fill="none" stroke="#e8372c" stroke-width="2.2" /><path d="M-6.5 -29 H-1.5 L0 -17 H-8z" fill="#e8372c" /></g>
      </g>
      <path d="M13 -14 L22 -8 L31 -14 L31 -9 L22 -3 L12 -8z" fill={PAPER} />
      <g class="rare-sway"><path d="M19 -7 H26 L25 -2 L29 15 L23 21 L17 15 L20 -2z" fill="#e8372c" /><path d="M23.5 -7 H26 L25 -2 L29 15 L23 21z" fill="#b3231a" /></g>
    </g>
  ),

  'moon-deed': () => (
    <g>
      <Spark x={-50} y={-44} s={0.8} fill="#ff9326" /><Spark x={-40} y={-20} s={0.5} fill="#8b5cf0" late="rare-late" /><Spark x={54} y={-48} s={0.6} fill="#8b5cf0" late="rare-later" />
      <circle cx="12" cy="5" r="43" fill="#d5d3ea" />
      <path d="M12 -38 A43 43 0 0 1 12 48 C42 36 46 -12 12 -38z" fill="#a5a1cc" />
      <ellipse cx="46" cy="15" rx="5" ry="8" fill="#8f8abc" /><ellipse cx="-14" cy="-8" rx="7" ry="6" fill="#b7b4d8" /><ellipse cx="28" cy="31" rx="6" ry="4.5" fill="#8f8abc" />
      {/* the bit in question */}
      <path d="M-13 -28 C0 -40 25 -40 38 -28 C28 -18 -2 -18 -13 -28z" fill="#5cb85c" /><path d="M38 -28 C28 -18 -2 -18 -13 -28 L-12 -25 C0 -14 28 -14 38 -25z" fill="#3b8a45" />
      <path d="M-9 -35 V-23 M0 -32 V-20 M10 -31 V-18 M20 -32 V-19 M30 -34 V-22" stroke={PAPER} stroke-width="3.6" /><path d="M-12 -31 C0 -25 22 -24 34 -30" stroke={PAPER} stroke-width="2.6" fill="none" />
      <g class="rare-nod"><path d="M11 -34 V-28" stroke="#7d4a1c" stroke-width="3.4" /><path d="M-4 -57 H29 V-42 H-4z" fill="#e8372c" transform="rotate(-5 12 -44)" /><g transform="rotate(-5 12 -44)"><Word x={12.5} y={-45} s={11} fill={PAPER}>SOLD</Word></g><path d="M12 -42 V-29" stroke="#7d4a1c" stroke-width="3.4" /></g>
      <Eyes x={24} y={-5} gap={17} r={6.5} dx={-2.5} dy={2.5} />
      <path d="M20 12 Q27 17 33 10" stroke={INK} stroke-width="2.8" fill="none" stroke-linecap="round" />
      {/* the deed */}
      <g class="rare-bob"><g transform="translate(-21 26) rotate(-9)">
        <path d="M-27 -27 H27 V25 H-27z" fill="#ffe7b0" /><path d="M20 -27 H27 V25 H20z" fill="#e0b96c" />
        <rect x="-32" y="-33" width="64" height="9" rx="4.5" fill="#f6cf80" /><path d="M-32 -28.5 H32 A4.5 4.5 0 0 1 27.5 -24 H-27.5 A4.5 4.5 0 0 1 -32 -28.500z" fill="#c9974a" />
        <rect x="-32" y="21" width="64" height="9" rx="4.5" fill="#f6cf80" /><path d="M-32 25.5 H32 A4.5 4.5 0 0 1 27.5 30 H-27.5 A4.5 4.5 0 0 1 -32 25.500z" fill="#c9974a" />
        <Word x={-3} y={-10} s={13}>DEED</Word>
        <path d="M-20 -3 H14 M-20 3 H9" stroke="#b87a3a" stroke-width="2.8" stroke-linecap="round" />
        <path d="M-20 15 C-16 7 -14 17 -10 12 C-7 8 -6 17 0 12" stroke="#18629c" stroke-width="2" fill="none" stroke-linecap="round" />
        <path d="M6 14 L3 32 L10 28 L15 33 L17 14z" fill="#b3231a" /><circle cx="12" cy="13" r="8.5" fill="#e8372c" /><path d="M14.5 8 A5.5 5.5 0 1 0 14.5 18 A6.5 6.5 0 0 1 14.5 8z" fill="#ffd0c4" />
      </g></g>
    </g>
  ),

  'golden-toastie': () => (
    <g>
      {/* cushion */}
      <path d="M-46 33 C-30 26 30 26 46 33 C50 40 50 46 46 53 C30 58 -30 58 -46 53 C-50 46 -50 40 -46 33z" fill="#8b5cf0" />
      <path d="M46 33 C50 40 50 46 46 53 C30 58 -30 58 -46 53 C-49 48 -50 45 -49 42 C-20 50 24 50 46 33z" fill="#5a35b8" />
      <g fill="#ff4f9a"><circle cx="-48" cy="33" r="4" /><circle cx="48" cy="33" r="4" /><path d="M-50 35 L-58 43 L-52 45 L-46 37z M50 35 L58 43 L52 45 L46 37z" /></g>
      <Spark x={-45} y={-22} s={1.1} fill="#ff4f9a" /><Spark x={46} y={-24} s={0.9} fill="#ff4f9a" late="rare-late" /><Spark x={-32} y={-46} s={0.6} fill="#8b5cf0" late="rare-later" /><Spark x={36} y={-44} s={0.7} fill="#8b5cf0" />
      <g class="rare-bob">
        <ellipse cx="0" cy="-50" rx="17" ry="4.6" fill="none" stroke="#ff9326" stroke-width="3.6" />
        {/* back slice, cheese, front slice */}
        <path d="M2 -45 C6 -48 9 -46 12 -42 L52 22 C55 28 53 32 47 32 H-30z" fill="#9c5312" />
        <path d="M-3 -38 L44 28 C46 34 42 36 40 33 C38 30 34 32 34 36 C34 44 27 44 27 37 C27 32 21 32 21 36 H-34 C-36 42 -42 40 -41 32z" fill="#ffd21f" />
        <g class="rare-drip"><path d="M-24 28 H-9 V41 C-9 50 -18 50 -18 42 C-18 37 -24 38 -24 33z" fill="#ffd21f" /><path d="M-13 28 H-9 V41 C-9 47 -13 49 -15.5 47 C-13 44 -13 36 -13 28z" fill="#e8a800" /></g>
        <path d="M-10 -41 C-7 -47 -1 -47 2 -41 L41 22 C44 27 41 31 36 31 H-44 C-50 31 -52 27 -49 22z" fill="#b8691a" />
        <path d="M-7 -34 C-5 -38 -2 -38 0 -34 L33 21 C35 24 33 26 30 26 H-39 C-42 26 -44 24 -42 21z" fill="#ffb62e" />
        <path d="M0 -34 L33 21 C35 24 33 26 30 26 H14 C18 10 8 -14 0 -34z" fill="#ec9612" />
        <path d="M-15 -14 L-6 -22 M-25 4 L0 -18 M8 -12 L4 -8.5 M-37 19 L-28 11 M17 3 L12 7.5 M-23 25 L-16 19 M27 17 L16 26" stroke="#a85a12" stroke-width="3.8" stroke-linecap="round" />
        {/* at peace */}
        <path d="M-17 5 Q-12 10 -7 5 M4 5 Q9 10 14 5" stroke={INK} stroke-width="3" fill="none" stroke-linecap="round" />
        <path d="M-7 14 Q-1.5 19 4 14" stroke={INK} stroke-width="3" fill="none" stroke-linecap="round" />
        <ellipse cx="-19" cy="13" rx="4" ry="2.6" fill="#ff7a5c" /><ellipse cx="17" cy="13" rx="4" ry="2.6" fill="#ff7a5c" />
      </g>
    </g>
  ),

  'lighthouse-small': () => (
    <g>
      <g class="rare-pulse"><path d="M2 -36 L-58 -56 V-22z" fill="#ffb84a" /><path d="M2 -36 L-58 -47 V-31z" fill="#fff3c4" /><path d="M2 -36 L58 -54 V-18z" fill="#ffb84a" /><path d="M2 -36 L58 -44 V-28z" fill="#fff3c4" /></g>
      <path d="M-46 54 C-46 40 -34 34 -22 36 C-14 30 20 30 28 37 C42 34 50 44 50 54z" fill="#8a7a6c" /><path d="M28 37 C42 34 50 44 50 54 H20 C28 48 30 42 28 37z" fill="#65574b" />
      <g transform="rotate(4 0 40)">
        <path d="M-13 -24 H17 L24 40 H-20z" fill={PAPER} />
        <path d="M-14.7 -8 H18.7 L20.5 8 H-16.500z M-18.2 24 H22.2 L24 40 H-20z M-13 -24 H17 L17.2 -22 H-13.200z" fill="#e8372c" />
        <path d="M9 -24 H17 L24 40 H12z" fill={INK} opacity=".2" />
        <rect x="-18" y="-28" width="40" height="6" rx="2" fill={INK} />
        <path d="M-10 -46 H14 V-28 H-10z" fill="#ffe98a" /><path d="M-10 -46 h3 v18 h-3z M0.5 -46 h3 v18 h-3z M11 -46 h3 v18 h-3z" fill={INK} />
        <path d="M-14 -45 C-10 -56 14 -56 18 -45z" fill="#e8372c" /><path d="M8 -52.5 C13 -51 16 -49 18 -45 H9z" fill="#b3231a" /><circle cx="2" cy="-55" r="3" fill={INK} />
        <Eyes x={0} y={3} gap={16} r={6.8} dx={1.5} dy={1.5} />
        <path d="M-6 17 Q1 21 8 16" stroke={INK} stroke-width="2.8" fill="none" stroke-linecap="round" />
        <path d="M-6 40 V31 C-6 24 6 24 6 31 V40z" fill="#5a35b8" /><circle cx="3" cy="34" r="1.2" fill="#ffc21f" />
        <g transform="rotate(-32 12 28)"><rect x="6" y="25" width="15" height="6" rx="3" fill="#efbd7c" /><rect x="11" y="25" width="5" height="6" fill="#d79a55" /></g>
      </g>
      {/* one careful owner */}
      <path d="M22 -20 C32 -18 36 -12 38 -6" stroke={INK} stroke-width="1.8" fill="none" />
      <g class="rare-sway"><path d="M38 -9 L51 0 V26 H25 V0z" fill="#c6f135" /><path d="M51 0 V26 H45 V-4z" fill="#97bd14" /><circle cx="38" cy="-3" r="2.4" fill={INK} /><Word x={37} y={11} s={8.5}>USED</Word><Word x={37} y={21} s={7}>as is</Word></g>
      <g class="rare-slide"><path d="M-58 50 Q-50 42 -42 50 T-26 50 T-10 50 T6 50 T22 50 T38 50 T56 50 V59 H-58z" fill="#18b7e8" /><path d="M-58 57 Q-50 50 -42 57 T-26 57 T-10 57 T6 57 T22 57 T38 57 T56 57 V59 H-58z" fill="#0f86ad" /></g>
      {/* gull, included */}
      <g class="rare-bob"><path d="M-46 28 L-38 23 C-36 12 -24 12 -25 21 C-25 30 -34 33 -40 31z" fill="#fff" /><path d="M-46 28 L-38 24 C-34 27 -29 27 -25 22 C-25 30 -34 33 -40 31z" fill="#a9b8d2" /><path d="M-25 18 L-18 21 L-25 23z" fill="#ff9326" /><circle cx="-29" cy="19" r="1.5" fill={INK} /><path d="M-34 31 V37 M-30 31 V37" stroke="#ff9326" stroke-width="2" /></g>
    </g>
  ),

  'horse-astronaut': () => (
    <g>
      {/* suit */}
      <path d="M-52 58 C-52 34 -36 26 -16 24 H16 C38 26 50 36 50 58z" fill="#eef1f8" /><path d="M16 24 C38 26 50 36 50 58 H26 C30 44 26 32 16 24z" fill="#a9b5cd" />
      <path d="M-24 25 H24 L27 36 H-28z" fill="#ff7a26" /><path d="M12 25 H24 L27 36 H14z" fill="#c9540c" />
      {/* helmet, with room for ears */}
      <path d="M-26 28 C-50 14 -52 -22 -28 -40 C-26 -48 -22 -58 -13 -58 C-7 -58 -4 -54 0 -52 C3 -57 8 -59 13 -56 C18 -52 18 -46 20 -41 C36 -34 52 -14 52 2 C52 16 42 24 26 28z" fill="#bfeaf7" />
      <path d="M20 -41 C36 -34 52 -14 52 2 C52 16 42 24 26 28 H12 C40 14 40 -20 20 -41z" fill="#94d3ea" />
      <g class="rare-nod">
        {/* mane, ears, head */}
        <path d="M-4 -46 C-24 -46 -34 -30 -32 -12 C-31 4 -30 14 -26 27 H-6 C-14 6 -12 -20 -4 -46z" fill="#c9c3bd" /><path d="M-32 -12 C-31 4 -30 14 -26 27 H-18 C-26 12 -26 -10 -18 -40 C-28 -35 -33 -24 -32 -12z" fill="#99918a" />
        <path d="M-13 -36 L-15 -55 L-2 -42z M2 -38 L6 -55 L14 -38z" fill="#8a5227" /><path d="M-11 -40 L-12.5 -49 L-6 -42z M7 -41 L8 -49 L11.5 -40z" fill="#e39a86" />
        <path d="M-12 -38 C-2 -46 14 -44 20 -32 C26 -20 34 -10 41 -2 C46 6 42 17 32 17 C22 18 14 12 8 10 C6 16 8 22 11 27 H-20 C-23 6 -22 -28 -12 -38z" fill="#a5662a" />
        <path d="M8 10 C6 16 8 22 11 27 H-20 C-20 22 -21 18 -21 12 C-8 18 0 8 -2 -4 C2 4 6 8 8 10z" fill="#7d4a1c" />
        <path d="M31 -14 C35 -9 38 -5.5 41 -2 C46 6 42 17 32 17 C25 17 20 15 16 13 C24 8 30 -2 31 -14z" fill="#f0cfa6" /><path d="M43.5 5 C44 12 40 17 32 17 C25 17 20 15 16 13 C26 13 36 11 43.5 5z" fill="#cfa06e" />
        <path d="M5 -40 C12 -36 16 -26 20 -16 C12 -18 6 -26 5 -40z" fill={PAPER} />
        <path d="M-8 -50 C2 -54 14 -46 13 -34 C8 -38 4 -36 2 -30 C-2 -36 -6 -40 -8 -50z" fill="#c9c3bd" />
        <ellipse cx="37" cy="1" rx="2" ry="2.8" fill="#7d4a1c" /><path d="M40 11 Q32 13 27 9" stroke="#7d4a1c" stroke-width="2.4" fill="none" stroke-linecap="round" />
        <g class="rare-blink"><ellipse cx="12" cy="-17" rx="7.5" ry="8.4" fill="#fff" /><circle cx="14" cy="-16" r="3.5" fill={INK} /></g>
        <path d="M3.6 -17.5 C4 -29 20.5 -29 20.4 -16.500z" fill="#7d4a1c" />
        <path d="M28 12 L45 17" stroke="#8f7a1a" stroke-width="2.2" stroke-linecap="round" />
        <g transform="translate(45 17) rotate(16) scale(.8)" fill="#a88a10">{[0, 4, 8].map((o) => <g key={o}><ellipse cx={o + 2} cy="-2.4" rx="3.2" ry="1.8" transform={`rotate(-28 ${o + 2} -2.4)`} /><ellipse cx={o + 2} cy="2.4" rx="3.2" ry="1.8" transform={`rotate(28 ${o + 2} 2.4)`} /></g>)}<ellipse cx="13" rx="3" ry="1.6" /></g>
      </g>
      <path d="M-36 -20 C-34 -28 -30 -32 -26 -35 M-39 -8 V-11" stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none" />
      <rect x="-34" y="24" width="68" height="9" rx="4.5" fill="#7d8fb3" /><path d="M14 24 H29.5 A4.5 4.5 0 0 1 29.5 33 H14z" fill="#55637c" />
      <g class="rare-sway"><path d="M-34 38 H-22 L-24 48 H-32z" fill="#8b5cf0" /><circle cx="-28" cy="51" r="6.5" fill="#ffc21f" /><path d="M-28 47 l1.3 2.7 l3 .3 l-2.2 2 l.6 3 l-2.7 -1.5 l-2.7 1.5 l.6 -3 l-2.2 -2 l3 -.3z" fill="#a86a00" /></g>
      <g transform="translate(8 47)"><rect x="-15" y="-8" width="30" height="15" rx="3" fill="#18629c" /><Word x={0} y={3.4} s={8.5} fill={PAPER}>NEIGH</Word></g>
    </g>
  ),

  'whale-letter': () => (
    <g>
      {/* envelope, back */}
      <path d="M-50 8 L0 -26 L50 8 V28 H-50z" fill="#c92f70" />
      <g class="rare-puff"><path d="M-17 -38 C-17 -50 -30 -52 -32 -44 M-15 -38 C-15 -52 0 -54 2 -45 M-16 -38 V-52" stroke="#18b7e8" stroke-width="4.5" fill="none" stroke-linecap="round" /></g>
      <g class="rare-bob">
        <path d="M22 26 C24 4 30 -10 34 -24 C24 -24 18 -32 19 -42 C28 -44 35 -38 37 -32 C40 -40 48 -46 57 -42 C57 -32 50 -24 42 -23 C44 -8 46 8 44 26z" fill="#2f6fc4" /><path d="M57 -42 C57 -32 50 -24 42 -23 C44 -8 46 8 44 26 H34 C40 8 38 -10 37 -32 C40 -40 48 -46 57 -42z" fill="#1d4c91" />
        <g class="rare-swing"><path d="M-40 4 C-50 2 -60 -8 -58 -22 C-48 -20 -38 -12 -36 0z" fill="#1d4c91" /></g>
        <path d="M-46 30 C-52 -8 -40 -36 -14 -36 C10 -36 22 -14 20 30z" fill="#2f6fc4" /><path d="M-6 -35.5 C12 -32 22 -12 20 30 H4 C12 6 8 -20 -6 -35.500z" fill="#1d4c91" />
        <path d="M-46 29 H11 V35 H-46z" fill="#cfe4fb" /><path d="M10 29 H20 V35 H10z M34 25 H44 V33 H34z" fill="#1d4c91" /><path d="M22 25 H34 V33 H22z" fill="#2f6fc4" />
        <path d="M-47.5 6 C-34 14 -8 14 10 4 L11 30 H-46 C-47 22 -48 14 -47.5 6z" fill="#cfe4fb" /><path d="M-36 13 V24 M-24 14 V24 M-12 14 V24 M0 12 V24" stroke="#8fb7e6" stroke-width="2.6" />
        <Eyes x={-20} y={-10} gap={24} r={6.5} dx={0} dy={2.5} />
        <g fill="none" stroke={INK} stroke-width="2.6"><circle cx="-32" cy="-8" r="9" /><circle cx="-8" cy="-8" r="9" /><path d="M-23 -9 Q-20 -12 -17 -9" /></g>
      </g>
      {/* envelope, front */}
      <path d="M-50 8 L0 38 L50 8 V56 H-50z" fill="#ff9cc4" /><path d="M50 8 V56 H28 L14 29.600z" fill="#ff7bb0" />
      <path d="M-50 56 L-6 28 Q0 25 6 28 L50 56z" fill="#ffc2dc" /><path d="M6 28 L50 56 H26 L0 26.5 Q3 26.5 6 28z" fill="#ff9cc4" />
      <path d="M0 26 l-8 9 a8.5 8.5 0 1 0 16 0z" fill="#e8372c" /><circle cx="0" cy="38" r="9.5" fill="#e8372c" /><path d="M0 28.5 A9.5 9.5 0 0 1 0 47.5 C6 42 6 34 0 28.500z" fill="#b3231a" />
      <path d="M0 43 C0 39 -1 37 -2 36 C-6 37 -7 33 -7 32 C-4 32 -1 32 0 35 C1 32 4 32 7 32 C7 33 6 37 2 36 C1 37 1.5 40 1.5 43z" fill="#ffd0c4" />
      <g transform="translate(37 45) rotate(9)"><path d="M-9 -9 h3 a1.5 1.5 0 0 0 3 0 h3 a1.5 1.5 0 0 0 3 0 h3 v18 h-3 a1.5 1.5 0 0 0 -3 0 h-3 a1.5 1.5 0 0 0 -3 0 h-3z" fill={PAPER} transform="translate(1.5 0)" /><path d="M-5.5 -6 H5.5 V6 H-5.500z" fill="#18b7e8" /><path d="M-4 0 C-2 -4 2 -3 3 0 L5 -2 V3 L3 1 C1 4 -2 3 -4 0z" fill="#ff9326" /></g>
      <path d="M-46 14 C-40 18 -46 24 -41 28 C-37 32 -42 36 -38 40 C-34 34 -37 31 -36 27 C-36 22 -41 20 -38 15z" fill="#2f9e5b" />
      <path d="M-44 56 C-44 60 -37 60 -37 56z M12 56 C12 61 22 61 22 56z" fill="#18b7e8" />
      <g class="rare-drip"><path d="M-42 48 C-46 54 -38 58 -36 53 C-36 50 -40 48 -40 44z" fill="#18b7e8" /></g>
    </g>
  ),

  'volcano-pet': () => (
    <g>
      {/* newspaper, just in case */}
      <path d="M-56 46 L46 42 L58 56 L-48 59z" fill="#e9e6df" /><path d="M-56 46 L-48 59 L58 56 L57 58 L-49 61 L-58 48z" fill="#aaa498" />
      <path d="M-44 51 L-28 50.4 M-41 55 L-28 54.5 M36 48 L48 47.5 M39 52 L52 51.5" stroke="#7a746a" stroke-width="2" />
      <g class="rare-puff"><circle cx="-6" cy="-49" r="7" fill="#8b98ad" /><circle cx="5" cy="-52" r="6" fill="#8b98ad" /><circle cx="2" cy="-45" r="6" fill="#6f7c92" /></g>
      <g class="rare-puff rare-late"><circle cx="20" cy="-50" r="4" fill="#ff7a26" /></g><g class="rare-puff rare-later"><circle cx="-24" cy="-47" r="3.4" fill="#ff7a26" /></g>
      <path d="M-19 -34 C-12 -42 14 -42 21 -34 L24 -26 H-22z" fill="#b3231a" />
      <path d="M-19 -34 C-26 -20 -36 10 -46 38 C-48 48 -40 52 -30 52 H34 C46 52 50 46 47 38 C38 14 28 -18 21 -34 C14 -28 -12 -28 -19 -34z" fill="#8a5a44" />
      <path d="M21 -34 C28 -18 38 14 47 38 C50 46 46 52 34 52 H14 C30 40 24 0 12 -30 C16 -31 19 -32 21 -34z" fill="#633c2c" />
      <path d="M-19 -34 C-12 -28 14 -28 21 -34 C24 -28 26 -22 28 -16 C28 -8 21 -8 20 -15 C19 -21 13 -20 13 -14 V-8 C13 0 4 0 4 -8 C4 -14 -3 -14 -3 -9 C-4 -2 -12 -4 -11 -12 C-11 -17 -16 -17 -18 -13 C-20 -7 -28 -9 -26 -16z" fill="#ff7a26" />
      <path d="M21 -34 C24 -28 26 -22 28 -16 C28 -8 21 -8 20 -15 C19 -21 13 -20 13 -14 V-8 C13 -3 10 -1.5 8 -2.2 C10 -10 8 -22 12 -30 C16 -31 19 -32 21 -34z" fill="#e8372c" />
      <Eyes x={0} y={8} gap={25} r={9} dx={1} dy={-2} />
      <path d="M-13 21 Q0 28 14 21 C13 35 -12 35 -13 21z" fill={INK} />
      <g class="rare-drip"><path d="M-3 27 C2 26 6 26 9 26.5 V35 C9 41 -3 41 -3 35z" fill="#ff4f9a" /></g>
      {/* good boy */}
      <path d="M-44.5 34 C-20 46 24 46 45.5 34 L47.5 40 C26 52 -22 52 -46.5 40z" fill="#18b7e8" /><path d="M24 41.8 C32 40 40 37 45.5 34 L47.5 40 C42 43 34 46 26 47.500z" fill="#0f86ad" />
      <g class="rare-sway"><circle cx="0" cy="51" r="7.5" fill="#ffc21f" /><path d="M-4 49.5 a1.8 1.8 0 0 1 2.5 -2 h3 a1.8 1.8 0 1 1 0 0z" fill="none" /><Word x={0} y={54.5} s={9.5}>V</Word></g>
      <g class="rare-nod"><path d="M44 47 C54 45 58 34 55 26 C53 20 47 24 50 29 C52 35 48 40 42 40z" fill="#8a5a44" /><path d="M55 26 C56 17 52 14 52 8 C46 13 44 22 49 27z" fill="#ff7a26" /></g>
    </g>
  ),

  'crown-cardboard': () => (
    <g>
      {/* the king */}
      <path d="M-28 18 H28 L25 57 H-25z" fill="#d79a55" /><path d="M17 18 H28 L25 57 H16z" fill="#b87a3a" />
      <Eyes x={-3} y={36} gap={21} r={7.8} dx={0} dy={-3} />
      <path d="M-9 49 Q-3 53.5 3 49" stroke={INK} stroke-width="3" fill="none" stroke-linecap="round" />
      {/* wooden spoon of office */}
      <g class="rare-nod"><path d="M43 58 V8" stroke="#a5662a" stroke-width="4.5" stroke-linecap="round" /><ellipse cx="43" cy="2" rx="8" ry="11" fill="#c98a45" /><path d="M43 -9 A8 11 0 0 1 43 13 C47 6 47 -2 43 -9z" fill="#a5662a" /><path d="M34 17 H52 L48 22 L52 27 H34 L38 22z" fill="#ff4f9a" /></g>
      <g class="rare-bob"><g transform="translate(0 2.8)">
        <path d="M-38 -12 C-20 -22 20 -22 38 -12 V6 H-38z" fill="#7a4a1e" />
        <path d="M-46 -38 L-26 -16 L-24 -46 L-8 -20 L0 -54 L9 -20 L25 -46 L27 -16 L47 -38 L39 12 C20 20 -20 20 -38 12z" fill="#dfa35c" />
        <path d="M25 -46 L27 -16 L47 -38 L39 12 C32 15 26 16.5 20 17.2 L22 -41z" fill="#b87a3a" />
        {/* corrugation */}
        <path d="M-37.5 13 C-20 21 20 21 38.5 13 L37.5 19 C20 27 -20 27 -36.5 19z" fill="#f4d3a0" /><path d="M-35 18 l4 -1 l3 3 l4 -2 l3 3.5 l4 -2 l4 3 l4 -2.5 l4 3 l4 -2.8 l4 2.8 l4 -3 l4 2.5 l4 -3 l4 2 l4 -3 l4 1 l4 -3" stroke="#8f5c28" stroke-width="1.6" fill="none" />
        {/* jewels, drawn on or found */}
        <circle cx="-46" cy="-39" r="5" fill="#e8372c" /><circle cx="-24" cy="-47" r="5" fill="#18b7e8" /><circle cx="0" cy="-54" r="5.6" fill="#ff4f9a" /><circle cx="25" cy="-47" r="5" fill="#8b5cf0" /><circle cx="47" cy="-39" r="5" fill="#3fae5a" />
        <path d="M-9 -4 L-1 -13 L9 -4 L0 8z" fill="#e8372c" /><path d="M-1 -13 L9 -4 L0 8 L3 -4z" fill="#b3231a" />
        <circle cx="-23" cy="-3" r="6.5" fill="#18b7e8" /><circle cx="-25" cy="-4.5" r="1.3" fill={INK} /><circle cx="-21" cy="-4.5" r="1.3" fill={INK} /><circle cx="-25" cy="-.5" r="1.3" fill={INK} /><circle cx="-21" cy="-.5" r="1.3" fill={INK} />
        <path d="M21 6 V-4 H17.5 L23.5 -11 L29.5 -4 H26 V6z M17 8 H30 V10.5 H17z" fill={INK} />
        <path d="M-41 -7 L-31 -14 L-28 -9 L-39.5 -1z" fill="#fbe6c0" />
      </g></g>
      <Spark x={-54} y={-14} s={0.7} fill="#ff9326" /><Spark x={53} y={-20} s={0.7} fill="#ff9326" late="rare-late" /><Spark x={-40} y={40} s={0.5} fill="#ff9326" late="rare-later" />
    </g>
  ),

  'cloud-licence': () => (
    <g>
      {/* the paperwork */}
      <g transform="translate(-8 -26) rotate(-8)">
        <rect x="-44" y="-26" width="88" height="54" rx="5" fill="#0f7a6c" /><rect x="-46" y="-29" width="88" height="54" rx="5" fill="#a8ecd2" /><path d="M-46 -17 V-24 A5 5 0 0 1 -41 -29 H37 A5 5 0 0 1 42 -24 V-17z" fill="#12907f" />
        <Word x={-2} y={-19.5} s={8.5} fill="#fff">CLOUD LICENCE</Word>
        <rect x="-41" y="-13" width="28" height="31" rx="2" fill="#18b7e8" />
        <path d="M-39 13 C-41 4 -34 2 -33 3 C-32 -5 -22 -5 -21 2 C-14 1 -13 9 -15 13z" fill="#fff" /><circle cx="-30" cy="5" r="1.5" fill={INK} /><circle cx="-23" cy="5" r="1.5" fill={INK} /><path d="M-29 9.5 H-24" stroke={INK} stroke-width="1.5" stroke-linecap="round" />
        <Word x={12} y={-5} s={8}>NIMBUS, K.</Word><path d="M-8 1 H30 M-8 7 H22" stroke="#12907f" stroke-width="2.8" stroke-linecap="round" /><Word x={13.6} y={17} s={5.2} fill="#b3231a">VOID IN SUNSHINE</Word>
      </g>
      {/* the vehicle */}
      <g class="rare-bob">
        <path d="M-30 46 C-46 48 -50 28 -36 23 C-38 8 -20 2 -11 10 C-2 -6 26 -5 30 12 C44 8 54 22 48 32 C54 44 42 50 34 47 C22 53 -16 53 -30 46z" fill="#fff" />
        <path d="M30 12 C44 8 54 22 48 32 C54 44 42 50 34 47 C22 53 -16 53 -30 46 C-40 47 -45 41 -44 34 C-30 44 -8 42 2 38 C18 44 36 34 30 12z" fill="#a9c4e6" />
        <Eyes x={-15} y={24} gap={19} r={7} dx={-2.5} dy={0} />
        <path d="M-23 36 Q-15 42 -7 36" stroke={INK} stroke-width="3" fill="none" stroke-linecap="round" />
        {/* controls */}
        <path d="M14 34 L24 16" stroke="#55637c" stroke-width="5" stroke-linecap="round" />
        <g transform="translate(24 14) rotate(28)"><g class="rare-steer"><ellipse rx="17" ry="10" fill="none" stroke={INK} stroke-width="5" /><path d="M-15 0 H15 M0 0 V9" stroke={INK} stroke-width="4" /><ellipse rx="5" ry="3.6" fill="#e8372c" /></g></g>
        <g transform="translate(36 38) rotate(8)"><path d="M-9 -9 H9 V9 H-9z" fill="#ffdd1f" /><path d="M-7 -7 H7 V7 H-7z" fill="#fff" /><path d="M-3.5 -5 H0 V2 H4 V5 H-3.500z" fill="#e8372c" /></g>
      </g>
      <g fill="#18b7e8"><path class="rare-puff" d="M-22 52 C-26 57 -18 60 -18 56 C-18 54 -21 52 -22 52z" /><path class="rare-puff rare-late" d="M2 53 C-2 58 6 61 6 57 C6 55 3 53 2 53z" /><path class="rare-puff rare-later" d="M24 52 C20 57 28 60 28 56 C28 54 25 52 24 52z" /></g>
    </g>
  ),

  'grandfather-clock': () => (
    <g>
      {/* slippers */}
      <path d="M-30 58 C-31 48 -20 47 -4 49 V58z" fill="#e8372c" /><path d="M5 58 V49 C20 47 30 48 31 58z" fill="#b3231a" /><path d="M-31 54.5 H-3 V58 H-31z M4 54.5 H32 V58 H4z" fill={INK} />
      {/* case */}
      <path d="M-20 -4 H20 V46 H-20z" fill="#8a4f20" /><path d="M-26 42 H26 V52 H-26z" fill="#8a4f20" /><path d="M12 42 H26 V52 H12z" fill="#5f3412" />
      {/* cardigan, open for the pendulum */}
      <path d="M-22 0 H22 L25 42 H-25z" fill="#3a9d6b" /><path d="M13 0 H22 L25 42 H14z" fill="#26724c" />
      <path d="M-22 4 L-34 22 L-22 32 L-18 20z" fill="#3a9d6b" /><path d="M22 4 L36 20 L26 30 L18 18z" fill="#26724c" />
      <path d="M-25.5 36 H25.5 L26 43 H-26z" fill="#1d5a3b" />
      <path d="M-10 0 H10 V32 C10 40 -10 40 -10 32z" fill={INK} />
      <g class="rare-swing"><path d="M0 1 V25" stroke="#ffc21f" stroke-width="2.6" /><circle cx="0" cy="27" r="6.5" fill="#ffc21f" /><path d="M0 20.5 A6.5 6.5 0 0 1 0 33.5 C3.5 30 3.5 24 0 20.500z" fill="#d99c00" /></g>
      <path d="M-10 0 L-14.5 36 M10 0 L14.5 36" stroke="#6fd09c" stroke-width="3" /><circle cx="-16.5" cy="16" r="1.8" fill="#ffdd1f" /><circle cx="-18" cy="26" r="1.8" fill="#ffdd1f" />
      {/* cane and toffee */}
      <path d="M40 57 V24 C40 14 29 15 29 22" stroke="#5f3412" stroke-width="4.5" fill="none" stroke-linecap="round" /><circle cx="33" cy="23.5" r="4.5" fill="#8a4f20" />
      <g class="rare-bob"><path d="M-46 24 L-38 28 L-46 33z M-26 24 L-34 28 L-26 33z" fill="#ff4f9a" /><ellipse cx="-36" cy="28.5" rx="6" ry="5" fill="#ff9326" /></g>
      {/* head */}
      <g class="rare-nod">
        <path d="M-32 -30 C-32 -52 -14 -54 0 -60 C14 -54 32 -52 32 -30 V4 H-32z" fill="#a8622a" /><path d="M17 -53.5 C26 -50 32 -44 32 -30 V4 H20 C26 -14 26 -38 17 -53.500z" fill="#6f3d17" />
        <path d="M-35 0 H35 V6 H-35z" fill="#6f3d17" />
        <circle cx="0" cy="-25" r="25.5" fill="#ffc21f" /><circle cx="0" cy="-25" r="22.5" fill={PAPER} />
        <path d="M0 -46 V-42.5 M21 -25 H17.5 M0 -4 V-7.5 M-21 -25 H-17.5" stroke={INK} stroke-width="2.6" stroke-linecap="round" />
        <Eyes x={0} y={-28} gap={17} r={5.5} dx={0} dy={1} />
        <g fill="none" stroke="#7d8fb3" stroke-width="2"><circle cx="-8.5" cy="-27" r="7.5" /><circle cx="8.5" cy="-27" r="7.5" /></g>
        <path d="M-17 -36 C-13 -42 -5 -41 -3 -36 C-8 -37 -12 -36 -17 -36z M17 -36 C13 -42 5 -41 3 -36 C8 -37 12 -36 17 -36z" fill="#b9b3ad" />
        {/* twenty past eight, permanently */}
        <path d="M0 -20 C-6 -22 -8 -14 -18 -13 C-12 -7 -3 -9 0 -15 C3 -9 12 -7 18 -13 C8 -14 6 -22 0 -20z" fill="#8c857e" /><circle cx="0" cy="-18" r="3.2" fill="#e8372c" />
      </g>
    </g>
  ),

  'sun-spare': () => (
    <g>
      {/* hang-sell card */}
      <path d="M-35 -52 A5 5 0 0 1 -30 -57 H30 A5 5 0 0 1 35 -52 V53 A5 5 0 0 1 30 58 H-30 A5 5 0 0 1 -35 53z" fill="#18629c" /><path d="M25 -57 H30 A5 5 0 0 1 35 -52 V53 A5 5 0 0 1 30 58 H25z" fill="#0f4270" />
      <path d="M-9 -53 H9 A2.5 2.5 0 0 1 9 -47.5 H3 A3 3 0 0 1 -3 -47.5 H-9 A2.5 2.5 0 0 1 -9 -53z" fill={CREAM} />
      <Word x={-2} y={-32} s={17} fill="#ffdd1f">SPARE</Word>
      <g transform="translate(0 12) scale(1.13)">
        <g class="rare-turn"><path d={Array.from({ length: 12 }, (_, i) => { const p = (a: number, r: number) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; const a = (i * Math.PI) / 6; return `M${p(a - 0.22, 26)} L${p(a, i % 2 ? 37 : 40)} L${p(a + 0.22, 26)}z`; }).join('')} fill="#ff9326" /></g>
        <g transform="scale(.86)"><circle r="35" fill="#ffc21f" /><path d="M10 -33.5 A35 35 0 0 1 10 33.5 C30 18 30 -18 10 -33.500z" fill="#ff9326" />
        <Eyes x={0} y={-3} gap={25} r={9} dx={0} dy={3} />
        <path d="M-22.5 -4 C-22 -16 -3 -16 -2.5 -4z M2.5 -4 C3 -16 22 -16 22.5 -4z" fill="#e87a10" />
        <path d="M-7 15 Q0 20 7 15" stroke={INK} stroke-width="3.4" fill="none" stroke-linecap="round" />
        <path d="M-27 -10 C-25 -18 -20 -24 -14 -27" stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none" />
        </g>
      </g>
      <g transform="translate(0 50) rotate(-4)"><path d="M-47 -6.5 H47 L43 0 L47 6.5 H-47 L-43 0z" fill="#e8372c" /><Word x={0} y={3} s={8.4} fill="#fff">FITS MOST SKIES</Word></g>
    </g>
  ),

  'perfect-biscuit': () => (
    <g>
      {/* plinth */}
      <path d="M-46 36 H46 V44 H-46z" fill="#8b5cf0" /><path d="M30 36 H46 V44 H30z" fill="#5a35b8" /><path d="M-38 44 H38 V59 H-38z" fill="#5a35b8" /><path d="M26 44 H38 V59 H26z" fill="#3f2388" />
      <rect x="-24" y="46.5" width="44" height="10" rx="2" fill="#ffc21f" /><Word x={-2} y={54.5} s={7.6}>PERFECT</Word>
      <path d="M-40 36 V-8 C-40 -58 40 -58 40 -8 V36z" fill="#c9eef9" /><path d="M14 -44 C28 -40 40 -29 40 -8 V36 H28 V-8 C28 -26 24 -36 14 -44z" fill="#9dd9ee" />
      <g class="rare-bob">
        <g transform="translate(0 0) rotate(-4)">
          <path d={(() => { const n = 14; let d = ''; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; const x = (Math.cos(a) * 28).toFixed(1); const y = (Math.sin(a) * 28).toFixed(1); d += i ? `A6.6 6.6 0 0 1 ${x} ${y}` : `M${x} ${y}`; } return d + 'z'; })()} fill="#d98f3f" />
          <circle r="25" fill="#f2b866" /><path d="M0 -25 A25 25 0 0 1 0 25 C16 14 16 -14 0 -25z" fill="#d98f3f" />
          {[[-14, -13], [0, -17], [14, -13], [-19, 2], [19, 2], [-12, 17], [0, 20], [12, 17]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.8" fill="#8a5220" />)}
          <path d="M-13 -2 Q-8.5 -7 -4 -2 M4 -2 Q8.5 -7 13 -2" stroke={INK} stroke-width="3" fill="none" stroke-linecap="round" />
          <path d="M-6 6 Q0 12 6 6" stroke={INK} stroke-width="3" fill="none" stroke-linecap="round" />
          <ellipse cx="-14" cy="5" rx="4" ry="2.6" fill="#ff7a5c" /><ellipse cx="14" cy="5" rx="4" ry="2.6" fill="#ff7a5c" />
        </g>
      </g>
      <path d="M-33 -2 C-33 -20 -27 -30 -17 -36 M-33 8 V12" stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none" />
      <circle cx="0" cy="-50" r="5" fill="#ffc21f" /><path d="M0 -55 A5 5 0 0 1 0 -45z" fill="#d99c00" />
      <Spark x={-50} y={-30} fill="#ff4f9a" /><Spark x={50} y={-34} s={0.8} fill="#ff4f9a" late="rare-late" /><Spark x={50} y={10} s={0.6} fill="#ff9326" late="rare-later" />
    </g>
  ),
};
