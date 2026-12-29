/** Everything Dennis has been counting. */
import { useState } from 'preact/hooks';
import { BOXES, RARITIES, RARITY, boxesOpened, rightOdds, run, seasonProgress, type BoxId, type GameState, type Rarity } from '../../core';
import { ACHIEVEMENTS, ITEMS, SETS } from '../../content';
import { Dennis, Icon } from '../../art';
import { game } from '../../app/store';
import { Bubble, Button, Meter, RarityMark, cx, fmt, rarityName, thing } from '../kit';
import { SHARE_SAID, shareText } from '../share';
import './Stats.css';

const time = (ms: number) => { const m = Math.floor(ms / 6e4), h = Math.floor(m / 60); return h ? `${h} h ${m % 60} min` : `${m} min`; };
const percent = (x: number) => (x === 0 ? '0%' : x < 1 ? `${x.toFixed(2)}%` : `${x.toFixed(1)}%`);

/** What the printed odds would give for exactly these boxes. */
function expected(s: GameState) {
  const sums = RARITIES.map((_, i) => (Object.keys(BOXES) as BoxId[]).reduce((a, b) => a + (s.stats.opened[b] * BOXES[b].count * BOXES[b].odds[i]!) / 100, 0));
  const all = sums.reduce((a, b) => a + b, 0);
  return sums.map((x) => (all ? (x / all) * 100 : 0));
}
function verdict(s: GameState) {
  const n = boxesOpened(s), socks = s.stats.found.sock; const what = s.runs.gloves ? 'left socks and gloves' : 'left socks';
  if (n === 0) return 'Nothing yet. Best I’ve ever looked.';
  if (n < 20) return 'Early days. I’ve started a page for you.';
  if (socks < 500) return `${fmt(socks)} ${what}. I’ve given each of them a nod.`;
  if (socks < 5000) return `${fmt(socks)} ${what}. We could carpet something.`;
  return `${fmt(socks)} ${what}. I’ve stopped nodding. My lid was coming loose.`;
}

export function StatsScreen() {
  const s = game.value, t = s.stats, odds = rightOdds(s);
  const [said, setSaid] = useState('');
  const items = RARITIES.reduce((a, r) => a + t.found[r], 0); const boxes = boxesOpened(s);
  const want = expected(s);
  const kinds = ITEMS.filter((i) => s.album[i.id]).length;
  const got = new Set(s.achievements);
  const both = (r: Rarity) => (r === 'sock' && s.runs.gloves ? 'Left socks and gloves' : rarityName(r, 'plain-left'));
  const groups: [string, [string, string][]][] = [
    ['Boxes', (Object.keys(BOXES) as BoxId[]).map((b) => [BOXES[b].name, fmt(t.opened[b])])],
    ['Lint', [['In your pocket', fmt(run(s).lint)], ['Earned, ever', fmt(t.lintEarned)], ['Spent', fmt(t.lintSpent)], ['Best single sale', fmt(t.bestSale)], ['Things sold', fmt(t.soldItems)], ['Boxes sold to the raccoon', fmt(t.soldUnopened)]]],
    ['Senses', [['Parcels shaken', fmt(t.shakes)], ['Parcels sniffed', fmt(t.sniffs)], ['Parcels licked', fmt(t.licks)], ['Times you poked Dennis', fmt(t.pokes)]]],
    ['Regrets', [['Lever pulls', fmt(t.trades)], ['Got two back', fmt(t.tradeDoubles)], ['Longest run without an Oh no', `${fmt(t.longestDry)} items`], ['Meetings sat through', fmt(t.meetings)], ['Said yes to the shop', fmt(t.popupsYes)], ['Said no to the shop', fmt(t.popupsNo)]]],
    ['Ideas', [['Ideas of Dennis found', fmt(t.ideasFound)], ['Deepest', `${fmt(t.ideasDeepest)} ${t.ideasDeepest === 1 ? 'box' : 'boxes'}`], ['Ideas that were socks', fmt(t.ideasLost)], ['Very Small Dennis', s.smallDennis ? 'At home' : 'Not met']]],
    ['Other people', [['Presents opened', fmt(t.gifts)], ['Presents sent', fmt(t.giftsMade)], ['Daily Dennises finished', fmt(t.dailies)]]],
  ];
  const share = async () => setSaid(SHARE_SAID[await shareText(
    `Mostly Socks, so far\n${fmt(boxes)} boxes opened\n${RARITIES.map((r) => `${RARITY[r].symbol} ${both(r)}: ${fmt(t.found[r])}`).join('\n')}\n${run(s).rightFound ? 'Right one: found.' : `Right one: still out there, 1 in ${fmt(odds.oneIn)}.`}`)]);
  return (
    <div class="scroll stats"><div class="wrap">
      <header class="stats-top">
        <div class="stats-den"><Dennis mood={boxes ? 'suspicious' : 'sleepy'} stickers={s.stickers} /></div>
        <div><h1>Stats</h1><Bubble>{verdict(s)}</Bubble></div>
      </header>

      <ul class="stats-big">
        <li><b>{fmt(boxes)}</b>boxes opened</li>
        <li><b>{fmt(items)}</b>things found</li>
        <li><b>{kinds} of {ITEMS.length}</b>different things</li>
        <li><b>{time(t.playMs)}</b>spent here. He noticed</li>
      </ul>

      <section class="panel stats-odds">
        <h2>What you found, against the odds</h2>
        <div class="stats-scroll"><table>
          <caption class="sr">Share of everything found by rarity, compared with the printed odds of the boxes you opened</caption>
          <thead><tr><th scope="col">Rarity</th><th scope="col">Found</th><th scope="col">Yours</th><th scope="col">Printed</th></tr></thead>
          <tbody>{RARITIES.map((r, i) => {
            const mine = items ? (t.found[r] / items) * 100 : 0;
            return (
              <tr key={r} class={`r-${r}`}>
                <th scope="row">{r === 'sock' && s.runs.gloves ? <span class="rarity"><span aria-hidden="true">{RARITY.sock.symbol}</span><b>{both(r)}</b></span> : <RarityMark rarity={r} />}</th><td>{fmt(t.found[r])}</td><td>{percent(mine)}</td><td>{percent(want[i]!)}</td>
                <td class="stats-bars" aria-hidden="true"><i style={{ transform: `scaleX(${mine / 100})` }} /><u style={{ left: `${want[i]}%` }} /></td>
              </tr>
            );
          })}</tbody>
        </table></div>
        <p class="stats-small">The bar is yours. The black line is what the odds say for exactly the boxes you’ve opened. “Found” also counts what the Regret Machine and ideas gave you, so machine fans will see a little drift. Nothing is nudged to make the two agree.</p>
      </section>

      <section class="panel stats-right">
        <h2>The right {thing()}</h2>
        {run(s).rightFound ? <p>Found. It’s with the other one.</p> : <>
          <p>{fmt(odds.found)} left ones so far. The next is <b>1 in {fmt(odds.oneIn)}</b> to be it, and it’s certain within {fmt(odds.guaranteedIn)}.</p>
          <Meter value={odds.found} max={odds.found + odds.guaranteedIn} label={`Left ${thing()}s found on the way to certain`} />
        </>}
      </section>

      <div class="stats-groups">{groups.map(([name, rows]) => (
        <section class="panel" key={name}><h2>{name}</h2><dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>
      ))}
        <section class="panel"><h2>Progress</h2><dl>
          <div><dt>Sets finished</dt><dd>{s.setsDone.length} of {SETS.length}</dd></div>
          <div><dt>Season of Damp</dt><dd>Level {seasonProgress(s).level} of 50</dd></div>
          <div><dt>Things for the room</dt><dd>{s.upgrades.length} of 15</dd></div>
        </dl></section>
      </div>
      <p class="stats-share"><Button onClick={share}><Icon name="share" size={20} /> Share the numbers</Button><span role="status">{said}</span></p>

      <section class="stats-ach">
        <h2>Achievements: {got.size} of {ACHIEVEMENTS.length}</h2>
        <ul>{ACHIEVEMENTS.map((a) => {
          const on = got.has(a.id);
          return <li key={a.id} class={cx(!on && 'stats-no')}><span class="stats-icon"><Icon name={on ? 'tick' : 'lock'} size={22} /></span><div><h3>{a.name}</h3><p>{on ? a.blurb : <><b>Not yet.</b> {a.hint}</>}</p></div></li>;
        })}</ul>
      </section>
    </div></div>
  );
}
