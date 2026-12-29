/** Every number the engine uses, printed from the tables the engine uses. */
import type { ComponentChildren } from 'preact';
import {
  BOXES, GAMER_UPDATES, GLOVES_EVERY, IDEA, PITY_LIMIT, RARITIES, RARITY, REGRET, RIGHT_GLOVE, RIGHT_SOCK, glovesOut, ideaPrize, offerRange, pityLimit, priceOf, rightChance, rightOdds, run, scripted, updatesLeft, type BoxId,
} from '../../core';
import { GLOVES } from '../../content';
import { Dennis, type DennisSkin } from '../../art';
import { game } from '../../app/store';
import { Meter, RarityMark, Tag, cx, fmt } from '../kit';
import './Odds.css';

const SKIN: Record<BoxId, DennisSkin> = { soggy: 'soggy', nice: 'nice', gamer: 'gamer', corporate: 'corporate', pity: 'pity', daily: 'soggy' };
const GLOVE_KINDS = GLOVES.length;
const pc = (x: number) => `${+(x * 100).toFixed(1)}%`;
const oneIn = (p: number) => (p >= 1 ? 'Certain' : `1 in ${fmt(1 / p)}`);
const Sect = ({ title, children }: { title: string; children: ComponentChildren }) => <section class="panel"><h2>{title}</h2>{children}</section>;

export function OddsScreen() {
  const s = game.value, r = run(s), o = rightOdds(s), gloves = s.run === 'gloves';
  const t = gloves ? RIGHT_GLOVE : RIGHT_SOCK, one = gloves ? 'glove' : 'sock';
  const offer = offerRange(s); const out = glovesOut(s);
  const steps = [...Array.from({ length: Math.ceil((t.guaranteedAt - 1) / t.doubleEvery) }, (_, i) => i * t.doubleEvery), t.guaranteedAt - 1];
  const here = steps.findLastIndex((x) => x <= o.found);
  return (
    <div class="scroll odds"><div class="wrap">
      <header><h1>The odds</h1><p>These are the numbers the game uses, not a description of them. Dennis’s moods change nothing. Neither does the time, how fast you tap, or how much you want it.</p></header>

      <section class="odds-right">
        <div>
          <h2>Right {one}, right now</h2>
          {r.rightFound ? <p class="odds-huge">Found</p> : <>
            <p class="odds-huge">1 in {fmt(o.oneIn)}</p>
            <p>That’s for each left {one} you find. {fmt(o.found)} found so far.</p>
            <Meter value={o.found} max={t.guaranteedAt} label={`Left ${one}s found, out of ${fmt(t.guaranteedAt)}`} colour="var(--lime)" />
          </>}
          <p>It starts at 1 in {fmt(t.baseOneIn)}, doubles every {fmt(t.doubleEvery)} left {one}s, and number {fmt(t.guaranteedAt)} is certain, or the next one from a shelf box if that one came from somewhere else. It takes the place of that left {one}, always comes out last, and the raccoon won’t buy its box.</p>
        </div>
        <div class="odds-look"><Dennis mood={r.rightFound ? 'happy' : o.oneIn < 1000 ? 'wow' : 'suspicious'} look={-0.7} /></div>
        <details><summary>See every step</summary>
          <div class="odds-steps"><table>
            <caption class="sr">Chance of the right {one} by left {one}s found</caption>
            <thead><tr><th scope="col">Left {one}s found</th><th scope="col">Chance each time</th></tr></thead>
            <tbody>{steps.map((x, i) => <tr key={x} class={cx(!r.rightFound && i === here && 'odds-here')}><th scope="row">{fmt(x)}{!r.rightFound && i === here && <small> You are here</small>}</th><td>{oneIn(rightChance(x, s.run))}</td></tr>)}</tbody>
          </table></div>
        </details>
      </section>

      <h2 class="odds-h">What’s in each box</h2>
      <div class="odds-boxes">{(Object.keys(BOXES) as BoxId[]).map((id) => {
        const b = BOXES[id], price = priceOf(s, id);
        return (
          <section class="panel" key={id}>
            <div class="odds-box"><div class="odds-den"><Dennis skin={SKIN[id]} mood={id === 'nice' ? 'happy' : id === 'gamer' ? 'wow' : 'meh'} /></div>
              <div><h3>{b.name}</h3><p>{id === 'pity' ? 'Earned' : b.price ? `${fmt(price)} lint` : 'Free'}{price !== b.price && ` (usually ${fmt(b.price)})`}, {b.count} {b.count === 1 ? 'item' : 'items'}, sells for x{b.mult}</p>{id === 'gamer' && !gloves && <p>Has {GAMER_UPDATES} updates to install first, one for every box you open. {updatesLeft(s) ? `${fmt(updatesLeft(s))} to go.` : 'All done.'}</p>}</div></div>
            <table>
              <caption class="sr">Odds for each item in {b.name}</caption>
              <thead><tr><th scope="col">Rarity</th><th scope="col">Chance</th><th scope="col">Sells for</th></tr></thead>
              <tbody>{RARITIES.map((x, i) => <tr key={x} class={`r-${x}`}><th scope="row"><RarityMark rarity={x} item={id === 'daily' ? 'plain-left' : undefined} /></th><td>{b.odds[i]}%</td><td>{fmt(RARITY[x].value * b.mult)}</td></tr>)}</tbody>
            </table>
          </section>
        );
      })}</div>
      <p class="odds-note">Chances are per item. Every kind of thing within a rarity is equally likely{gloves && out < GLOVE_KINDS ? `, except that gloves turn up gradually: ${out} of ${GLOVE_KINDS} designs are about so far, and every ${GLOVES_EVERY} left gloves bring in another. That changes which glove you get, never whether you get one` : ''}. Selling prices are before any perks from finished sets. The first two Soggy boxes ever are scripted, a plain left sock and then wet bread, so everyone starts the same way{scripted(s) ? '. You haven’t had both yet.' : '. You’ve had yours.'}</p>

      <div class="odds-rules">
        <Sect title="When it’s decided"><p>Everything is settled and saved the moment you take a box: contents, clues, the raccoon’s price, all of it. The tongue, the cards and the lids are theatre. Closing the game changes nothing.</p></Sect>
        <Sect title="Pity"><p>{fmt(pityLimit(s))} items in a row without an Oh no or better earns a free pity box: {BOXES.pity.odds[3]}% Oh no, {BOXES.pity.odds[4]}% Call your mum.{pityLimit(s) !== PITY_LIMIT && ` It’s normally ${PITY_LIMIT}; a set you finished lowered it.`}</p><p>You’re at <b>{r.pity} of {pityLimit(s)}</b>.</p></Sect>
        <Sect title="The raccoon"><p>He offers {pc(offer.min)} to {pc(offer.max)} of what you paid, every price in between equally likely. He never looks inside, so a good offer means nothing. The one exception: he won’t touch the box with the right {one} in it, so he makes no offer.</p></Sect>
        <Sect title="Regret Machine"><p>{REGRET.feed} of one rarity become 1 of the next. {pc(REGRET.doubleChance)} of the time, 2. It keeps the lowest selling price of what you fed it.</p></Sect>
        <Sect title="Clues"><p>Always true. Shake: is anything in there Kinda slaps or better? Sniff: Oh no or better? Lick: the rarity of one item. Suspiciously Nice Dennis glows no matter what. It means nothing.</p></Sect>
        <Sect title="Daily Dennis and gifts"><p>Daily boxes come from the date and are the same for everyone. The right {one} is never in a daily box, a pity box or a present, and the left {one} at the bottom of an Idea is never it either.{gloves && ' Daily boxes hold socks, so they don’t count towards the glove.'}</p></Sect>
      </div>

      <Sect title="The Idea of Dennis">
        <p>1 box in {IDEA.oneIn} also has an idea in it. Each step deeper is {pc(IDEA.deeper)} better, {pc(1 - IDEA.deeper)} sock, and those were settled when the box was packed too. The sock is a real left {one} and counts as one, but it’s never the right one.</p>
        <div class="odds-steps"><table>
          <caption class="sr">Idea of Dennis prizes by depth</caption>
          <thead><tr><th scope="col">Boxes deep</th><th scope="col">Prize</th><th scope="col">Chance of getting there</th></tr></thead>
          <tbody>{Array.from({ length: IDEA.maxDepth }, (_, i) => { const p = IDEA.deeper ** i; return <tr key={i}><th scope="row">{i + 1}</th><td>{fmt(ideaPrize(s, i + 1))}</td><td>{p === 1 ? 'Certain' : `1 in ${fmt(1 / p)}`}</td></tr>; })}</tbody>
        </table></div>
        <p>Box ten also holds a very small somebody.</p>
      </Sect>
      <p class="odds-foot"><Tag colour="var(--ink)" ink="var(--cream)">Lint can’t be bought, and it can’t be cashed out. It’s lint.</Tag></p>
    </div></div>
  );
}
