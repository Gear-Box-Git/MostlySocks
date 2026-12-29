import { C, Letters, lettersWidth, Svg, type ArtProps } from './base';

export interface RegretMachineProps extends ArtProps { /** 0 up, 1 pulled right down. */ lever?: number; lamp?: 'idle' | 'busy' | 'done'; /** Words on the screen. Shrinks to fit. */ label?: string; /** The upgrade. */ bigFunnel?: boolean }
const R = { red: C.red, dark: '#b3231b', light: '#ff6a4d', rim: '#7e1510' } as const;

/** 372:440. The funnel mouth is centred 41% across and 8% down. */
export function RegretMachine({ lever = 0, lamp = 'idle', label = '???', bigFunnel, ...rest }: RegretMachineProps) {
  const pull = Math.max(0, Math.min(1, lever)), busy = lamp === 'busy', done = lamp === 'done';
  const w = lettersWidth(label, 30), h = Math.min(30, (30 * 122) / Math.max(1, w));
  const f = bigFunnel ? 1.22 : 1;
  return (
    <Svg vb={[-152, -220, 372, 440]} {...rest}>
      <ellipse cx="4" cy="207" rx="158" ry="12" fill={C.ink} opacity="0.3" />
      <g class={busy ? 'a-shake' : undefined}>
        {/* exhaust */}
        <path d="M-96 40H-120V-40" fill="none" stroke="#5f6a72" stroke-width="16" stroke-linejoin="round" /><rect x="-133" y="-54" width="26" height="14" rx="4" fill="#859099" />
        {busy && <g class="a-puff" fill={C.cream}><path d="M-128 -62C-146 -62 -148 -82 -134 -84C-136 -100 -116 -106 -110 -94C-98 -98 -90 -82 -100 -76C-98 -64 -114 -58 -119 -66C-121 -62 -124 -61 -128 -62Z" /><circle cx="-106" cy="-116" r="6" /><circle cx="-124" cy="-122" r="4" /></g>}
        {/* funnel */}
        <g transform={`translate(0 -88) scale(${f} 1)`}>
          <path d="M-92 -96L92 -96L46 4H-46Z" fill="#c9660e" />
          <path d="M-92 -96H92L52 0H-52Z" fill={C.orange} />
          <path d="M92 -96L52 0H24L52 -96Z" fill="#dd7413" />
          <path d="M-74 -84L-46 -14" stroke="#ffb469" stroke-width="8" stroke-linecap="round" />
          <ellipse cx="0" cy="-97" rx="98" ry="14" fill="#ffae5c" /><ellipse cx="0" cy="-97" rx="86" ry="8.500" fill="#5a2a05" />
        </g>
        <rect x="-60" y="-94" width="120" height="14" rx="5" fill="#5f6a72" />
        {/* body */}
        <rect x="-98" y="-84" width="196" height="272" rx="22" fill={R.red} />
        <path d="M62 -84H76A22 22 0 0 1 98 -62V166A22 22 0 0 1 76 188H62Z" fill={R.dark} />
        <path d="M-84 -56V-40M-84 -28V60" stroke={R.light} stroke-width="7" stroke-linecap="round" />
        {/* screen */}
        <rect x="-76" y="-62" width="146" height="78" rx="14" fill={R.rim} /><rect x="-70" y="-56" width="134" height="66" rx="10" fill={C.ink} />
        <path d="M-70 -40L-54 -56H-40L-70 -26ZM36 10L64 -18V-4L50 10Z" fill="#462811" />
        <Letters text={label} x={-3} y={-23 + h / 2} h={h} mid fill={done ? C.yellow : C.lime} />
        {/* lamps and dial */}
        {([[C.yellow, '#8a7414', busy], [C.lime, '#5e7a14', done]] as const).map(([on, off, lit], i) => (
          <g key={i} transform={`translate(${-52 + i * 46} 50)`}><circle r="19" fill={R.rim} /><circle r="15" fill={lit || lamp === 'idle' ? on : off} class={lit && busy ? 'a-led' : undefined} /><path d="M-8 -5A9 9 0 0 1 0 -9.500" fill="none" stroke={C.white} stroke-width="4" stroke-linecap="round" />
            {lit && <path d="M0 -24V-31M17 -17L22 -22M-17 -17L-22 -22" stroke={on} stroke-width="4.500" stroke-linecap="round" />}</g>))}
        <g transform="translate(46 50)"><circle r="21" fill={C.cream} /><path d="M-13 9A16 16 0 0 1 -13 -9" fill="none" stroke={C.lime} stroke-width="5" /><path d="M-9 -13A16 16 0 0 1 9 -13" fill="none" stroke={C.yellow} stroke-width="5" /><path d="M13 -9A16 16 0 0 1 13 9" fill="none" stroke={R.red} stroke-width="5" />
          <g class="a-lever" style={{ transform: `rotate(${-70 + (busy ? 150 : done ? 60 : pull * 90)}deg)` }}><path d="M-3 0L0 -15L3 0Z" fill={C.ink} /></g><circle r="4" fill={C.ink} /></g>
        {/* the no-refunds plate */}
        <g transform="rotate(-3 -8 92)"><rect x="-70" y="80" width="126" height="24" rx="4" fill={C.yellow} /><Letters text="NO REFUNDS" x={-7} y={97.500} h={11.500} mid /></g>
        {/* chute */}
        <rect x="-62" y="116" width="112" height="56" rx="10" fill={R.rim} /><path d="M-54 124H42V164H-54Z" fill={C.ink} />
        <path d="M-54 124H42V146C26 150 14 143 -2 147C-20 151 -36 143 -54 147Z" fill="#8a4a24" /><path d="M-36 124V146M-18 124V147M0 124V146M18 124V146" stroke="#6f3a1a" stroke-width="3" />
        <path d="M-66 166H54L62 180H-74Z" fill="#859099" /><path d="M-74 180H62V185H-74Z" fill="#5f6a72" />
        {/* rivets */}
        <g fill={R.rim}><circle cx="80" cy="-64" r="4.500" /><circle cx="80" cy="168" r="4.500" /><circle cx="-84" cy="168" r="4.500" /></g>
        <path d="M72 96H88M72 106H88M72 116H88M72 126H88" stroke={R.rim} stroke-width="5" stroke-linecap="round" />
        {/* base */}
        <rect x="-118" y="184" width="236" height="24" rx="9" fill={C.ink} /><path d="M-104 190H60" stroke="#5a3a22" stroke-width="4" stroke-linecap="round" />
        {/* lever */}
        <rect x="94" y="22" width="26" height="46" rx="8" fill="#5f6a72" />
        <g transform="translate(116 45)"><g class="a-lever" style={{ transform: `rotate(${(14 + pull * 118).toFixed(1)}deg)` }}>
          <path d="M0 0V-74" stroke={C.cream} stroke-width="13" stroke-linecap="round" /><path d="M4 -6V-70" stroke="#d9c7a3" stroke-width="5" />
          <circle cy="-86" r="24" fill={C.pink} /><path d="M20 -99A24 24 0 0 1 -14 -66.500A26 26 0 0 0 20 -99Z" fill={C.pinkDark} /><path d="M-13 -91A14 14 0 0 1 -4 -99" fill="none" stroke={C.white} stroke-width="6" stroke-linecap="round" /></g>
          <circle r="13" fill="#859099" /><circle r="5" fill="#5f6a72" /></g>
      </g>
    </Svg>
  );
}
