/** What stands around the shelf: a wrapped box, bits of Dennis's room, and the sock pile. */
import { memo } from 'preact/compat';
import { DENNIS_VB, Glove, Sock } from '../../art';

const DYE = ['#e8372c', '#18b7e8', '#ff4f9a', '#8b5cf0', '#ff9326', '#1b8f9c'];
const SHAPES = [
  '', // soggy is never wrapped
  'M-100 -66L-84 -88L-4 -84L6 -78L20 -86L88 -88L100 -66L96 84H-96Z',
  'M-100 -66L-150 -108L-62 -134L-66 -90H66L62 -134L150 -108L100 -66L96 84H-96Z',
  'M-100 -66L-88 -92H88L100 -66L96 84H-96Z',
];
/** A box in brown paper. The silhouette is the only hint. */
export function Parcel({ n }: { n: number }) {
  return (
    <svg class="art" viewBox={DENNIS_VB.join(' ')} width="100%" aria-hidden="true" focusable="false">
      <ellipse cx="2" cy="85" rx="120" ry="11" fill="#2a1608" opacity=".22" />
      <path d={SHAPES[n]} fill="#a86a14" stroke="#a86a14" stroke-width="8" stroke-linejoin="round" />
      <path d="M61 -66H100L96 84H66Z" fill="#8f5810" />
      <path d="M-26 -88L-22 84M-98 8H98" stroke="#fff3dc" stroke-width="6" fill="none" />
      <path d="M-24 8C-60 -30 -74 0 -24 8C22 -34 30 2 -24 8L-44 34M-24 8L-4 32" stroke="#fff3dc" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <text x="26" y="66" font-family="Titan One" font-size="58" fill="#fff3dc" text-anchor="middle">?</text>
    </svg>
  );
}

/** Tone on tone, so the boxes stay the loudest thing in the room. */
export const RoomHints = memo(() => (
  <svg class="shelf-room" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
    <g fill="#ffc928">
      <path d="M60 70H290V300H60Z" /><path d="M880 0H888V92H880ZM842 130L866 90H902L926 130Z" />
      <path d="M470 60L620 52L626 196L476 204Z" /><path d="M1010 96H1150V262H1010Z" />
    </g>
    <g fill="#ffdd1f"><path d="M74 84H168V178H74ZM182 84H276V178H182ZM74 192H168V286H74ZM182 192H276V286H182Z" /><path d="M484 72L608 65L613 184L489 191Z" /><path d="M1022 108H1138V250H1022Z" /></g>
    <g fill="#ffc928"><path d="M524 92L556 90L558 126L588 142Q598 160 578 166L540 156L526 140Z" /><circle cx="1080" cy="160" r="26" /><path d="M1040 232Q1080 180 1120 232Z" /><circle cx="884" cy="138" r="13" /></g>
  </svg>
));

/** One more sock for every few found, up to a proper mess. */
export const SockPile = memo(({ found, gloves }: { found: number; gloves: boolean }) => {
  const n = Math.min(34, Math.floor(Math.sqrt(found) * 1.15));
  const Thing = gloves ? Glove : Sock;
  return (
    <div class="shelf-pile" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const side = i % 2; const k = Math.floor(i / 2); const row = k < 7 ? 0 : k < 12 ? 1 : 2; const c = k - [0, 7, 12][row]!;
        const x = c * 3.4 + row * 1.7 + ((i * 7) % 3) * 0.5;
        return <span key={i} style={{ [side ? 'right' : 'left']: `calc(${x}% - 16px)`, bottom: `${row * 15 + ((i * 5) % 7)}px`, rotate: `${(i * 67) % 150 - 75}deg` }}>
          <Thing base={DYE[(i * 5 + 1) % 6]!} accent="#fff3dc" pattern="stripes" /></span>;
      })}
    </div>
  );
});
