// Dev only: the pictures that scripts/render-icons.mjs photographs. Never imported by the game.
import '@fontsource/titan-one';
import { render } from 'preact';
import { C, Svg } from './base';
import { DennisFigure } from './dennis';
import { rays } from './geom';
import { ItemShape, Logo, RaccoonFigure } from './index';
import { SockShape } from './sock';

document.documentElement.classList.add('reduced-motion');

/** Full bleed, with everything important inside the middle 80% so it survives being cut into a circle. */
const AppIcon = () => (
  <Svg vb={[0, 0, 512, 512]} fill>
    <rect width="512" height="512" fill={C.yellow} /><path d={rays(256, 250, 400, 14, 0, 0.5, 0.25)} fill={C.gold} />
    <g transform="translate(262 118) rotate(9) scale(1.900)"><SockShape base={C.pink} accent={C.cream} pattern="stripes" /></g>
    <g transform="translate(256 304) scale(1.420)"><DennisFigure skin="soggy" mood="happy" open plain /></g>
  </Svg>
);

const flying: [id: string, x: number, y: number, r: number, k: number][] = [
  ['argyle-left', 552, 92, -22, 1.05], ['plain-left', 90, 330, 38, 1], ['wave-left', 1120, 262, 24, 0.95], ['wet-bread', 514, 232, -12, 0.9], ['jazz-toaster', 330, 330, -8, 0.95],
  ['night-left', 1118, 86, -22, 0.95], ['signed-potato', 940, 70, 12, 0.8], ['check-left', 720, 62, 16, 0.95], ['zig-left', 70, 540, -30, 1],
];
const Social = () => (
  <Svg vb={[0, 0, 1200, 630]} fill par="xMidYMid slice">
    <rect width="1200" height="630" fill={C.yellow} /><path d={rays(770, 420, 1300, 22, 0, 0.5, 0.25)} fill={C.gold} />
    <path d="M0 540Q600 470 1200 540V630H0Z" fill="#7a4321" />
    {flying.map(([id, x, y, r, k]) => <g key={id} transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}><ItemShape id={id} /></g>)}
    <g transform="translate(334 482) scale(1.450)"><ItemShape id="pigeon-law" /></g>
    <g transform="translate(1062 472) scale(.86)"><RaccoonFigure mood="smug" /></g>
    <g transform="translate(748 440) scale(1.420)"><DennisFigure skin="soggy" mood="wow" open /></g>
    <svg x="22" y="22" width="452" height="240" overflow="visible"><Logo /></svg>
  </Svg>
);
const p = new URLSearchParams(location.search).get('p');
render(<div style={{ position: 'fixed', inset: '0' }}>{p === 'social' ? <Social /> : <AppIcon />}</div>, document.getElementById('app')!);
