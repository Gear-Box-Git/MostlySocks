/** Many items at once: choose what stays. */
import { useMemo, useRef, useState } from 'preact/hooks';
import { has, itemValue, rarityOf, run, sellAllButNew, shelfCap, shelfUsed, type BoxId, type LootItem } from '../../core';
import { Icon } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, refused, say } from '../../app/store';
import { Button, RarityMark, announce, cx, fmt } from '../kit';
import { Pic, RANK, another, nameOf, rank, roomFor, settle, useArrival } from './RevealKit';

type Preset = 'new' | 'sell' | 'keep';
/** What was chosen last time, so a habit takes one tap. */
let habit: Preset | null = null;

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
  const [sell, setSell] = useState<Set<number>>(() => {
    const p = habit ?? (auto ? 'new' : 'keep');
    // A habit never sells something to ring home about.
    return p === 'new' ? new Set(sellAllButNew(s)) : p === 'sell' ? fill((l) => rank(l) >= RANK.mum) : fill(() => true);
  });
  const [at, setAt] = useState(0); const [note, setNote] = useState('');
  const sold = tray.filter((l) => sell.has(l.uid)), kept = tray.filter((l) => !sell.has(l.uid));
  const total = sold.reduce((n, l) => n + itemValue(s, l), 0);
  const room = roomFor(kept); const space = Math.max(0, shelfCap(s) - shelfUsed(s));
  const next = another(from, sold, kept);
  const verb = !sold.length ? 'Keep' : !kept.length ? 'Sell' : 'Settle';
  const doing = !sold.length ? `Done, keep all ${kept.length}` : !kept.length ? `Done, sell all ${sold.length}` : `Done, keep ${kept.length}, sell ${sold.length}`;

  const preset = (p: Preset) => {
    habit = p; const set = p === 'new' ? new Set(sellAllButNew(s)) : p === 'sell' ? fill(() => false) : fill(() => true);
    setSell(set); const keeps = tray.length - set.size;
    setNote(p === 'keep' && set.size ? `Room for ${keeps}. The best ones stay.` : ''); announce(`Keeping ${keeps}, selling ${set.size}.`);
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
  const best = tray[0]!; const words = say.value?.who === 'dennis' ? say.value.text : null;
  return (
    <div class={cx('rv rv-many', tray.length > 15 && 'is-lots')} ref={root} tabIndex={-1}>
      <header class="rv-many-head"><h1>What stays?</h1><p>{words ? <>Dennis: “{words}”</> : `Best of the box: ${nameOf(best.item)}.`}</p></header>
      <div class="rv-many-grid" ref={grid} role="group" aria-label="Loot. Arrows move, Enter swaps keep and sell, F makes a favourite.">
        {tray.map((l, i) => {
          const going = sell.has(l.uid); const rarity = rarityOf(l.item);
          return (
            <div key={l.uid} class={cx('rv-pick', `r-${rarity}`, going && 'is-going')}>
              <button type="button" class="rv-pick-main" tabIndex={i === at ? 0 : -1} aria-pressed={!going} onClick={press(() => { setAt(i); toggle(l); })} onKeyDown={(e) => key(e, i)}
                aria-label={`${nameOf(l.item)}, worth ${itemValue(s, l)} lint, ${fresh.has(l.uid) ? 'new' : `found ${s.album[l.item] ?? 0}`}. ${going ? 'Selling' : 'Keeping'}`}>
                <span class="rv-card-art"><Pic id={l.item} laminated={l.laminated} /></span>
                <span class="rv-pick-name">{nameOf(l.item)}</span>
                <span class="rv-card-foot"><RarityMark rarity={rarity} name={false} />{fmt(itemValue(s, l))}</span>
                {fresh.has(l.uid) && <span class="rv-new">New</span>}
                <span class="rv-fate">{going ? 'Sell' : 'Keep'}</span>
              </button>
              <button type="button" class={cx('rv-heart', l.fav && 'is-on')} tabIndex={-1} aria-pressed={!!l.fav} aria-label={`Favourite ${nameOf(l.item)}`} onClick={() => heart(l)}><Icon name="heart" /></button>
            </div>
          );
        })}
      </div>
      <footer class="rv-till">
        <p class="rv-sum" role="status"><b>{sold.length ? `${fmt(total)} lint` : 'Nothing sold'}</b><span>{note || (room ? `Keeping ${kept.length}, selling ${sold.length}. Shelf space: ${space}.` : `${kept.length} won’t fit. The shelf has room for ${space}.`)}</span></p>
        <div class="rv-presets">
          {auto && <Button onClick={press(() => preset('new'))}>Keep new ones, sell the rest</Button>}
          <Button onClick={press(() => preset('sell'))}>Sell the lot</Button>
          <Button onClick={press(() => preset('keep'))}>Keep the lot</Button>
        </div>
        <Button class="rv-do" tone="ink" sound={null} why={room ? undefined : 'Too many for the shelf'} data-main={next.why ? '' : undefined} onClick={press(() => settle([...sell]))}>{doing}</Button>
        <Button class="rv-next" tone="lime" sound={null} why={room ? next.why : 'Too many for the shelf'} data-main={next.why ? undefined : ''} onClick={press(() => settle([...sell], next.box))}>{verb} and take {next.text}</Button>
      </footer>
    </div>
  );
}
