import { useMemo, useRef, useState } from 'preact/hooks';
import { boxesOpened, run } from '../../core';
import { Dennis, Icon, ItemArt, Logo, Raccoon, Rays, Sock, type IconName } from '../../art';
import { game, go, saveProblem, takeBox, type Screen } from '../../app/store';
import { audio } from '../../audio';
import { Button, cx, useKeys, useReducedMotion } from '../kit';
import { Says, poke, useTalk } from './ShelfTalk';
import './Title.css';

const DYE = [['#e8372c', 'red'], ['#ff4f9a', 'pink'], ['#18b7e8', 'blue'], ['#8b5cf0', 'violet'], ['#ff9326', 'orange']] as const;
/** x and y are percent of the scene, turn in degrees, k scales. The arc from the concept picture. */
const ARC: [number, number, number, number, number][] = [
  [7, 72, 205, 1, 0], [17, 42, -72, .95, 2], [9, 10, -140, .85, 4], [30, 33, -38, 1.1, 1], [27, 3, -8, 1, 3],
  [72, 2, 28, 1.1, 0], [73, 38, 68, 1.05, 1], [90, 12, 98, .95, 2], [93, 52, 128, 1, 3],
];
const FLY = Array.from({ length: 7 }, (_, i) => ({ x: [-58, 34, -20, 62, -40, 14, 48][i]!, turn: [-200, 260, 150, -240, 310, -160, 220][i]!, dye: i }));

export function TitleScreen() {
  const s = game.value; const r = run(s);
  const fresh = boxesOpened(s) === 0 && r.phase === 'shelf' && !s.runs.gloves;
  const reduced = useReducedMotion(); const { speech, talking } = useTalk();
  const dennis = useRef<HTMLSpanElement>(null); const [burst, setBurst] = useState(0);
  const play = () => { go('play'); if (fresh) takeBox('soggy'); };
  useKeys({ Enter: (e) => { if (!e.repeat) { audio.sfx('tap'); play(); } } });
  const problem = saveProblem.value;
  const socks = useMemo(() => ARC.map(([x, y, turn, k, dye], i) => (
    <span key={i} class={cx('title-sock', i > 1 && i < 7 && 'title-mid')} style={{ left: `${x}%`, top: `${y}%`, '--k': k, animationDelay: `${-i * 0.7}s` }}>
      <span style={{ rotate: `${turn}deg` }}><Sock base={DYE[dye]![0]} accent="#fff3dc" pattern="stripes" /></span>
    </span>)), []);
  const link = (to: Screen, icon: IconName, name: string) => <Button key={to} class="title-link" onClick={() => go(to)}><Icon name={icon} size={22} />{name}</Button>;
  return (
    <div class="title">
      <Rays cx={50} cy={58} spin={!reduced} />
      <div class="title-floor" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 14Q50 -10 100 14V100H0Z" fill="#7a4520" /></svg></div>
      <div class="title-scene">
        <div class="title-socks" aria-hidden="true">{socks}</div>
        <div class="title-cast">
          <span class="title-pigeon"><ItemArt id="pigeon-law" /></span>
          <span class="title-coon"><i class="title-ladder"><ItemArt id="half-ladder" /></i><Raccoon mood="shock" /></span>
          <div class="title-dennis">
            {!reduced && <span class="title-flights" aria-hidden="true">{FLY.map((f, i) => (
              <i key={i} style={{ '--x': `${f.x}cqw`, '--t': `${f.turn}deg`, animationDelay: `${i * 1.3 - 2}s` }}><Sock base={DYE[f.dye % 5]![0]} accent="#fff3dc" pattern="stripes" /></i>))}</span>}
            {burst > 0 && !reduced && <span class="title-flights title-burst" key={burst} aria-hidden="true">{FLY.slice(0, 5).map((f, i) => (
              <i key={i} style={{ '--x': `${f.x * 0.8}cqw`, '--t': `${f.turn}deg`, animationDelay: `${i * 0.05}s` }}><Sock base={DYE[(f.dye + 2) % 5]![0]} accent="#fff3dc" pattern="stripes" /></i>))}</span>}
            <span class="title-bread" aria-hidden="true"><ItemArt id="wet-bread" /></span>
            <span class="title-potato" aria-hidden="true"><ItemArt id="signed-potato" /></span>
            <button type="button" class="title-poke" aria-label="Poke Dennis" onClick={() => { poke(dennis.current, reduced); setBurst(burst + 1); }}>
              <span ref={dennis}><Dennis skin="soggy" mood={speech ? speech.mood : 'wow'} open talking={talking} stickers={s.stickers} /></span>
            </button>
          </div>
        </div>
        {speech && <div class="title-say"><Says speech={speech} /></div>}
      </div>
      <h1 class="title-logo"><span class="sr">Mostly {s.run === 'gloves' ? 'Gloves' : 'Socks'}</span><Logo gloves={s.run === 'gloves'} /></h1>
      <div class="title-foot">
        {problem && (
          <div class="title-problem" role="alert">
            <b>{problem.startsWith('This browser') ? 'Your game may not be kept' : 'Your save would not open'}</b>
            <span>{problem}{problem.startsWith('This browser') ? '' : ' A copy of it has been kept in this browser. Nothing was thrown away.'}</span>
          </div>
        )}
        <Button tone="lime" big class="title-play" onClick={play}>{fresh ? 'Play' : 'Carry on'}</Button>
        <div class="title-links">{link('settings', 'settings', 'Settings')}{link('odds', 'odds', 'Odds')}{link('credits', 'credits', 'Credits')}</div>
        <p class="title-small">No real money, ever. Lint only, and lint is worthless. <span>Version {__APP_VERSION__}</span></p>
      </div>
    </div>
  );
}
