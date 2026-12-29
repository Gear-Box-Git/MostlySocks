/** Props for the clue table. */
/** Light from the open lid. It is the same for every box of a kind, so it can never be a clue. */
export function Light({ kind, ajar }: { kind: 'plain' | 'gold'; ajar: boolean }) {
  const [side, mid] = kind === 'gold' ? ['#c79300', '#ffc92e'] : ['#857d2e', '#c9bd77'];
  return (
    <svg class={ajar ? 'table-light is-ajar' : 'table-light'} viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {ajar ? <><path d="M133 300L-10 0H100L144 300ZM167 300L310 0H200L156 300Z" fill={side} /><path d="M143 300L100 0H200L157 300Z" fill={mid} /></>
        : <><path d="M81 300L-20 0H98L122 300ZM219 300L320 0H202L178 300Z" fill={side} /><path d="M122 300L98 0H202L178 300Z" fill={mid} /></>}
    </svg>
  );
}
export const Nose = () => (
  <svg class="art" viewBox="0 0 150 130" width="100%" aria-hidden="true" focusable="false">
    <path d="M-30 6C30 4 62 24 92 52C128 58 144 78 136 98C128 118 96 122 78 110C52 124 6 122 -30 124Z" fill="#f0b48c" />
    <path d="M92 52C128 58 144 78 136 98C128 118 96 122 78 110C70 98 74 84 86 80" fill="#e39a70" />
    <ellipse cx="112" cy="100" rx="13" ry="7" fill="#8a4a30" transform="rotate(-10 112 100)" />
  </svg>
);
export const Whiffs = () => (
  <svg class="art table-whiffs" viewBox="0 0 160 100" width="100%" aria-hidden="true" focusable="false" fill="none" stroke="#c6f0a0" stroke-width="8" stroke-linecap="round">
    {[0, 1, 2].map((i) => <path key={i} style={{ animationDelay: `${i * 0.12}s` }} d={`M150 ${22 + i * 28}Q130 ${4 + i * 28} 108 ${22 + i * 28}T66 ${22 + i * 28}T24 ${22 + i * 28}`} />)}
  </svg>
);
export const BigTongue = () => (
  <svg class="art" viewBox="0 0 160 420" width="100%" aria-hidden="true" focusable="false">
    <path d="M10 420V84C10 28 38 4 80 4S150 28 150 84V420Z" fill="#ff4f9a" /><path d="M126 14C142 28 150 50 150 84V420H126Z" fill="#d93a80" />
    <path d="M78 56V420" stroke="#d93a80" stroke-width="8" stroke-linecap="round" />
    <g fill="#ff86ba"><circle cx="44" cy="54" r="6" /><circle cx="52" cy="110" r="5" /><circle cx="34" cy="150" r="6" /><circle cx="106" cy="92" r="6" /><circle cx="104" cy="160" r="5" /><circle cx="50" cy="210" r="6" /></g>
  </svg>
);
