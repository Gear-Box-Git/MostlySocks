/** Many items at once: choose what stays. */
import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { RARITIES, RARITY, has, itemValue, nextGoal, rarityOf, run, shelfCap, shelfUsed, type BoxId, type LootItem } from '../../core';
import { Dennis, Icon } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, refused, say } from '../../app/store';
import { Button, RarityMark, announce, cx, fmt, rarityName } from '../kit';
import { Pic, RANK, SKIN, another, nameOf, rank, roomFor, settle, useArrival } from './RevealKit';

type Preset = 'sell' | 'keep';

/** "28 left socks, 8 junk drawer", for the summary and for a screen reader. */
const tally = (tray: readonly LootItem[]) => RARITIES.map((k) => ({ k, n: tray.filter((l) => rarityOf(l.item) === k).length })).filter((x) => x.n);

export function Many({ order, from, fresh }: { order: number[]; from: BoxId; fresh: Set<number> }) {
  const root = useRef<HTMLDivElement>(null); const press = useArrival(root, true); const grid = useRef<HTMLDivElement>(null);
  const s = game.value; const r = run(s); const auto = has(s, 'autoSort');
  const tray = useMemo(() => [...r.tray].sort((a, b) => order.indexOf(b.uid) - order.indexOf(a.uid)), [r.tray]);
  /** Best first, as many as the shelf can take. Favourites always stay. */
  const fill = (want: (l: LootItem) => boolean) => {
    const keep = tray.filter((l) => l.fav);
    for (const l of [...tray].sort((a, b) => itemValue(s, b) - itemValue(s, a))) if (!l.fav && want(l) && roomFor([...keep, l])) keep.push(l);
    return new Set(tray.filter((l) => !keep.includes(l)).map((l) => l.uid));
  };
  // New things stay, spares go, and nobody sells something to ring home about without meaning to.
  const [sell, setSell] = useState<Set<number>>(() => fill((l) => fresh.has(l.uid) || rank(l) >= RANK.mum));
  /** Folded up when there is nothing to decide: the basket has sorted it, or there is nothing new in it. */
  const [folded, setFolded] = useState(auto || !fresh.size);
  const [at, setAt] = useState(0); const [note, setNote] = useState('');
  const sold = tray.filter((l) => sell.has(l.uid)), kept = tray.filter((l) => !sell.has(l.uid));
  const total = sold.reduce((n, l) => n + itemValue(s, l), 0);
  const room = roomFor(kept); const space = Math.max(0, shelfCap(s) - shelfUsed(s));
  const next = another(from, sold, kept);
  const verb = !sold.length ? `Keep all ${kept.length}` : !kept.length ? `Sell all ${sold.length}` : `Sell ${sold.length}`;
  const doing = !sold.length ? `Done, keep all ${kept.length}` : !kept.length ? `Done, sell all ${sold.length}` : `Done, keep ${kept.length}, sell ${sold.length}`;
  const ahead = next.note ?? nextGoal(s, tray.filter((l) => fresh.has(l.uid)).map((l) => l.item))[0]?.text;
  const best = tray[0]!; const news = tray.filter((l) => fresh.has(l.uid));

  // However the show ended, this says what came out of it. Once.
  useLayoutEffect(() => {
    announce(`${tray.length} items: ${tally(tray).map((x) => `${rarityName(x.k)} ${x.n}`).join(', ')}. The best is ${nameOf(best.item)}. ${
      news.length ? `New: ${news.slice(0, 6).map((l) => nameOf(l.item)).join(', ')}${news.length > 6 ? ` and ${news.length - 6} more` : ''}.` : 'Nothing new.'} Keeping ${kept.length}, selling ${sold.length} for ${fmt(total)} lint.`);
  }, []);
  const look = () => {
    setFolded(false); announce('Everything, one by one.');
    setTimeout(() => root.current?.querySelector<HTMLElement>('.rv-pick-main')?.focus({ preventScroll: true }), 0);
  };
  const preset = (p: Preset) => {
    const set = p === 'sell' ? fill(() => false) : fill(() => true);
    setSell(set); const keeps = tray.length - set.size;
    setNote(p === 'keep' && set.size ? `Room for ${keeps}. The best ones stay.` : ''); announce(`Marked. Keeping ${keeps}, selling ${set.size}.`);
  };
  const toggle = (l: LootItem) => {
    if (l.fav) { audio.sfx('refuse'); setNote('Favourites always stay. Tap the heart to change that.'); return; }
    const set = new Set(sell); if (set.has(l.uid)) set.delete(l.uid); else set.add(l.uid);
    audio.sfx(set.has(l.uid) ? 'back' : 'tap'); setSell(set); setNote(''); announce(`${nameOf(l.item)}: ${set.has(l.uid) ? 'sell' : 'keep'}.`);
  };
  const heart = (l: LootItem) => {
    if (refused(dispatch({ type: 'favourite', uid: l.uid, on: !l.fav }))) { audio.sfx('refuse'); setNote('That’s as many favourites as the shelf allows.'); return; }
    audio.sfx('favourite'); if (!l.fav) { const set = new Set(sell); set.delete(l.uid); setSell(set); } announce(l.fav ? 'Not a favourite any more.' : 'Favourite. It stays.');
  };
  const key = (e: KeyboardEvent, i: number) => {
    const cells = grid.current!.querySelectorAll<HTMLElement>('.rv-pick'); const top = cells[0]!.offsetTop;
    let cols = [...cells].findIndex((c) => c.offsetTop !== top); if (cols < 1) cols = cells.length;
    const d = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols } as Record<string, number>)[e.key];
    if (e.key === 'f' || e.key === 'F') { heart(tray[i]!); e.preventDefault(); }
    if (!d) return;
    e.preventDefault(); const to = Math.max(0, Math.min(tray.length - 1, i + d)); setAt(to); cells[to]!.querySelector<HTMLElement>('.rv-pick-main')!.focus();
  };
  const words = say.value?.who === 'dennis' ? say.value.text : null;
  const words_ = words ? <>Dennis: “{words}”</> : null;
  const go = (
    <>
      <Button class="rv-do" tone="ink" sound={null} why={room ? undefined : 'Too many for the shelf'} onClick={press(() => settle([...sell]))}>{doing}</Button>
      <Button class="rv-next" tone="lime" sound={null} data-main why={room ? undefined : 'Too many for the shelf'} onClick={press(() => settle([...sell], next.box))}>{verb} and {next.text}</Button>
    </>
  );
  if (folded) {
    const top = tray.slice(0, 3); const others = tray.slice(3);
    return (
      <div class={cx('rv rv-many is-folded', tray.length > 15 && 'is-lots')} ref={root} tabIndex={-1}>
        <header class="rv-many-head"><h1>{auto ? 'The basket has sorted it' : 'Nothing new in there'}</h1><p>{words_ ?? (auto && news.length ? `${news.length} new. ${news.length === 1 ? 'It stays' : 'They stay'}.` : auto ? 'Spares to the left. All of them.' : 'The album has all of it. Safe to sell.')}</p></header>
        <div class="rv-best">
          <div class="rv-best-him"><Dennis skin={SKIN[from]} mood={say.value?.story ? say.value.mood : rank(best) > 2 ? 'wow' : 'happy'} shadow={false} stickers={from === 'soggy' ? s.stickers : undefined} /></div>
          <ul aria-label="The best three">
            {top.map((l) => (
              <li key={l.uid} class={`rv-top3 r-${rarityOf(l.item)}`}>
                <span class="rv-card-art"><Pic id={l.item} laminated={l.laminated} /></span>
                <span class="rv-pick-name">{nameOf(l.item)}</span>
                <span class="rv-card-foot"><RarityMark rarity={rarityOf(l.item)} name={false} />{fmt(itemValue(s, l))}</span>
                {fresh.has(l.uid) && <span class="rv-new">New</span>}
                {!sell.has(l.uid) && <span class="rv-stays">Stays</span>}
              </li>
            ))}
          </ul>
          <p class="rv-others"><b>{others.length} others</b>{tally(others).map(({ k, n }) => <span key={k} class={`rv-chip r-${k}`}><i aria-hidden="true">{RARITY[k].symbol}</i> {n}<span class="sr"> {rarityName(k)}</span></span>)}</p>
        </div>
        <footer class="rv-till">
          <p class="rv-sum" role="status"><b>{sold.length ? `${fmt(total)} lint` : 'Nothing sold'}</b><span>{kept.length ? `Keeping ${kept.length}, selling ${sold.length}.` : `For all ${sold.length}.`} <span class="rv-ahead">{ahead}</span></span></p>
          <div class="rv-presets"><Button onClick={press(look)}>Look through them</Button></div>
          {go}
        </footer>
      </div>
    );
  }
  return (
    <div class={cx('rv rv-many', tray.length > 15 && 'is-lots')} ref={root} tabIndex={-1}>
      <header class="rv-many-head"><h1>What stays?</h1><p>{words_ ?? 'New ones stay. The album has the rest, so spares are safe to sell.'}</p></header>
      <div class="rv-many-grid" ref={grid} role="group" aria-label="Loot. Arrows move, Enter swaps keep and sell, F makes a favourite.">
        {tray.map((l, i) => {
          const going = sell.has(l.uid); const rarity = rarityOf(l.item);
          return (
            <div key={l.uid} class={cx('rv-pick', `r-${rarity}`, going && 'is-going')}>
              <button type="button" class="rv-pick-main" tabIndex={i === at ? 0 : -1} aria-pressed={!going} onClick={press(() => { setAt(i); toggle(l); })} onKeyDown={(e) => key(e, i)}
                aria-label={`${nameOf(l.item)}, ${rarityName(rarity)}, worth ${itemValue(s, l)} lint, ${fresh.has(l.uid) ? 'new' : `found ${s.album[l.item] ?? 0}`}. ${going ? 'Selling' : 'Keeping'}`}>
                <span class="rv-card-art"><Pic id={l.item} laminated={l.laminated} /></span>
                <span class="rv-pick-name">{nameOf(l.item)}</span>
                <span class="rv-fate">{going ? 'Sell' : 'Keep'}</span>
                <span class="rv-card-foot"><RarityMark rarity={rarity} name={false} />{fmt(itemValue(s, l))}</span>
                {fresh.has(l.uid) && <span class="rv-new">New</span>}
              </button>
              <button type="button" class={cx('rv-heart', l.fav && 'is-on')} tabIndex={-1} aria-pressed={!!l.fav} aria-label={`Favourite ${nameOf(l.item)}`} onClick={() => heart(l)}><Icon name="heart" /></button>
            </div>
          );
        })}
      </div>
      <footer class="rv-till">
        <p class="rv-sum" role="status"><b>{sold.length ? `${fmt(total)} lint` : 'Nothing sold'}</b><span>{note || (room ? <>Keeping {kept.length}, selling {sold.length}. <span class="rv-ahead">{ahead ?? `Shelf space: ${space}.`}</span></> : `${kept.length} won’t fit. The shelf has room for ${space}.`)}</span></p>
        <div class="rv-presets">
          <Button onClick={press(() => preset('sell'))}>Mark all to sell</Button>
          <Button onClick={press(() => preset('keep'))}>Mark all to keep</Button>
        </div>
        {go}
      </footer>
    </div>
  );
}
