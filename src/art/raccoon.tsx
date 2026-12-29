import { C, Letters, Svg, type ArtProps } from './base';

export type RaccoonMood = 'cool' | 'smug' | 'shock';
const F = { fur: '#a09890', furLight: '#c9c1b8', furDark: '#736b65', belly: '#ddd5cb', mask: C.ink, cap: C.blue, capDark: '#0f93bd' } as const;

/** No <svg>. Feet on y = 118, cap top at y = -132. */
export function RaccoonFigure({ mood = 'cool', talking, shadow = true }: { mood?: RaccoonMood; talking?: boolean; shadow?: boolean }) {
  const shock = mood === 'shock', smug = mood === 'smug';
  return (
    <g>
      {shadow && <ellipse cx="4" cy="117" rx="76" ry="9" fill={C.ink} opacity="0.24" />}
      {/* tail */}
      <g transform="translate(40 92)"><g class="a-tail">
        <path d="M-10 14C26 22 58 4 62 -34C64 -52 58 -66 50 -78C40 -72 28 -60 26 -46C22 -20 16 -8 -10 -10Z" fill={F.furDark} />
        <path d="M50 -78C40 -72 31 -63 27.500 -52L58 -56C56 -64 54 -71 50 -78ZM26 -42C24.500 -32 22.500 -25 19 -20L55 -10C59 -17 61.500 -26 62 -35ZM12 -14C7 -11 0 -10 -10 -10L-6 14.500C12 17 28 13 40 5Z" fill={C.ink} />
      </g></g>
      <g transform="translate(0 116)"><g class="a-breathe"><g transform="translate(0 -116)">
        {/* body and feet */}
        <path d="M-46 112C-54 60 -44 18 -22 6H24C46 18 56 60 48 112Q46 117 40 117H-38Q-44 117 -46 112Z" fill={F.fur} />
        <path d="M30 10C48 24 55 64 48 112Q46 117 40 117H24C38 90 40 40 30 10Z" fill={F.furDark} opacity="0.55" />
        <ellipse cx="0" cy="80" rx="27" ry="35" fill={F.belly} />
        <path d="M-40 118C-44 106 -16 104 -12 118ZM12 118C16 104 44 106 40 118Z" fill={C.ink} />
        {/* arms */}
        {shock
          ? <><path d="M-38 34C-62 32 -70 14 -64 -2" fill="none" stroke={F.furDark} stroke-width="17" stroke-linecap="round" /><path d="M40 34C64 32 72 14 66 -2" fill="none" stroke={F.furDark} stroke-width="17" stroke-linecap="round" /><circle cx="-63" cy="-6" r="10" fill={C.ink} /><circle cx="65" cy="-6" r="10" fill={C.ink} /></>
          : smug
            ? <><path d="M40 36C60 44 62 66 46 74" fill="none" stroke={F.furDark} stroke-width="17" stroke-linecap="round" /><circle cx="43" cy="76" r="9.500" fill={C.ink} /><path d="M-36 38C-56 48 -66 40 -70 24" fill="none" stroke={F.furDark} stroke-width="17" stroke-linecap="round" /><circle cx="-70" cy="20" r="10" fill={C.ink} /><path d="M-76 14L-80 4M-70 11V0M-64 14L-60 5" stroke={C.ink} stroke-width="5.500" stroke-linecap="round" /></>
            : <><path d="M38 38C54 56 36 68 6 62" fill="none" stroke={F.furDark} stroke-width="17" stroke-linecap="round" /><path d="M-36 38C-54 58 -30 74 6 68" fill="none" stroke="#847b74" stroke-width="17" stroke-linecap="round" /><circle cx="14" cy="66" r="10" fill={C.ink} /><circle cx="-10" cy="58" r="9" fill={C.ink} /></>}
        {/* ears, under the cap */}
        <path d="M-52 -44C-62 -66 -58 -80 -50 -84C-36 -84 -24 -74 -20 -62ZM52 -44C62 -66 58 -80 50 -84C36 -84 24 -74 20 -62Z" fill={F.furDark} />
        {/* head with cheek tufts */}
        <path d="M0 -76C32 -76 56 -58 58 -34L70 -26L60 -20L66 -9L53 -9C44 8 22 16 0 16C-22 16 -44 8 -53 -9L-66 -9L-60 -20L-70 -26L-58 -34C-56 -58 -32 -76 0 -76Z" fill={F.fur} />
        <path d="M0 -76C10 -76 20 -74 28 -71L4 -44H-4L-28 -71C-20 -74 -10 -76 0 -76Z" fill={F.furLight} />
        <path d="M-60 -24C-58 -48 -30 -54 -14 -46C-6 -42 -4 -34 0 -34C4 -34 6 -42 14 -46C30 -54 58 -48 60 -24C52 -6 26 -8 14 -16C6 -21 4 -26 0 -26C-4 -26 -6 -21 -14 -16C-26 -8 -52 -6 -60 -24Z" fill={F.mask} />
        <path d="M0 -26C14 -26 25 -12 22 0C19 11 8 14 0 14C-8 14 -19 11 -22 0C-25 -12 -14 -26 0 -26Z" fill={F.belly} />
        {/* eyes */}
        {[-29, 29].map((x) => (
          <g key={x}>
            <circle cx={x} cy="-28" r={shock ? 14 : 11.500} fill={C.white} />
            <circle cx={x + (shock ? 0 : 3)} cy={shock ? -28 : -26} r={shock ? 4 : 5.500} fill={C.ink} class="a-look" />
            {!shock && <path d={x < 0 || !smug ? `M${x - 12.500} -28A12.500 12.500 0 0 1 ${x + 12.500} -28Z` : `M${x - 12.300} -25A12.500 12.500 0 1 1 ${x + 12.300} -25Z`} fill={F.furDark} />}
            <g class="a-blink"><circle cx={x} cy="-28" r={shock ? 14.500 : 12.300} fill={F.furDark} /><path d={`M${x - 10} -25Q${x} -18 ${x + 10} -25`} fill="none" stroke={C.ink} stroke-width="3" stroke-linecap="round" /></g>
          </g>))}
        {smug && <path d="M16 -51L42 -57" stroke={F.furLight} stroke-width="5" stroke-linecap="round" />}
        {/* nose, mouth */}
        <path d="M-9 -17Q0 -22 9 -17Q8 -7 0 -6Q-8 -7 -9 -17Z" fill={C.ink} /><path d="M-4 -15.500L1 -16.500" stroke={C.white} stroke-width="2.500" stroke-linecap="round" />
        {talking ? <g transform="translate(1 -2)"><g class="a-talk"><path d="M-10 1Q0 -2 10 1Q10 13 0 13Q-10 13 -10 1Z" fill={C.ink} /><path d="M-5 11Q0 5 5 11Q2 13 0 13Q-2 13 -5 11Z" fill={C.pink} /></g></g>
          : shock ? <ellipse cy="5" rx="7" ry="8" fill={C.ink} />
            : smug ? <><path d="M-11 0Q2 8 15 -4" fill="none" stroke={C.ink} stroke-width="4" stroke-linecap="round" /><path d="M5 2.500L11 -.500L10.500 5.500Z" fill={C.white} /></>
              : <path d="M-7 3Q0 0 8 3" fill="none" stroke={C.ink} stroke-width="4" stroke-linecap="round" />}
        {/* the NIGHT cap */}
        <g transform={shock ? 'translate(0 -16) rotate(-5)' : undefined}>
          <path d="M-46 -72C-46 -112 -26 -130 0 -130C26 -130 46 -112 46 -72Z" fill={F.cap} />
          <path d="M22 -125C38 -116 46 -98 46 -72H28C30 -92 30 -110 22 -125Z" fill={F.capDark} />
          <rect x="-9" y="-137" width="18" height="10" rx="5" fill={F.capDark} />
          <Letters text="NIGHT" x={-3} y={-86} h={17} mid fill={C.cream} />
          <rect x="-66" y="-82" width="132" height="19" rx="8" fill={F.cap} /><path d="M-66 -71H66A8 8 0 0 1 58 -63H-58A8 8 0 0 1 -66 -71Z" fill={F.capDark} />
        </g>
      </g></g></g>
    </g>
  );
}
export interface RaccoonProps extends ArtProps { mood?: RaccoonMood; talking?: boolean; shadow?: boolean }
/** 200:272, standing on the bottom edge. */
export function Raccoon({ mood, talking, shadow, ...rest }: RaccoonProps) {
  return <Svg vb={[-88, -144, 200, 272]} {...rest}><RaccoonFigure mood={mood} talking={talking} shadow={shadow} /></Svg>;
}
