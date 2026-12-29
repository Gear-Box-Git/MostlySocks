import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  BOXES, duplicates, favouriteLimit, has, itemValue, RARITIES, RARITY, run, setProgress, shelfCap, shelfUsed,
  type ItemDef, type Rarity,
} from '../../core';
import { CERTIFICATES, GLOVE_SET, GLOVES, ITEM, ITEMS, ITEMS_BY_RARITY, SETS, UPGRADES } from '../../content';
import { Icon, ItemArt, LintIcon } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, go, line, refused, say } from '../../app/store';
import { Button, Meter, Modal, RarityMark, announce, cx, fmt, rarityName, useArrival, useLayout } from '../kit';
import { SHARE_SAID, shareImage } from '../share';
import { rank, stackUp, useCells, type Stack } from './AlbumParts';
import './Album.css';

type View = 'shelf' | 'found' | 'sets';
type Sort = 'best' | 'new' | 'many' | 'name';
const VIEWS: [View, string][] = [['shelf', 'My shelf'], ['found', 'Collection'], ['sets', 'Sets']];
const SORTS: Record<Sort, [string, (a: Stack, b: Stack) => number]> = {
  best: ['Best first', (a, b) => b.value - a.value || rank(b.rarity) - rank(a.rarity) || a.name.localeCompare(b.name)],
  new: ['Newest first', (a, b) => b.newest - a.newest],
  many: ['Most copies', (a, b) => b.loot.length - a.loot.length || b.value - a.value],
  name: ['By name', (a, b) => a.name.localeCompare(b.name) || b.value - a.value],
};
const plural = (n: number, one: string, many = `${one}s`) => `${fmt(n)} ${n === 1 ? one : many}`;
const labelMaker = UPGRADES.find((u) => u.effect.kind === 'bulkSell')?.name ?? 'an upgrade';
/** Kept while the game is open, so coming back lands where you were. */
let lastView: View | null = null;

export function AlbumScreen() {
  const tabs = useRef<HTMLDivElement>(null); const body = useRef<HTMLDivElement>(null);
  const s = game.value;
  // With nothing on the shelf, the things already found are the better welcome.
  const [view, show] = useState<View>(() => lastView ?? (run(s).shelf.length ? 'shelf' : 'found')); const setView = (v: View) => { lastView = v; show(v); };
  const found = ITEMS.filter((i) => s.album[i.id]).length;
  const count: Record<View, string> = { shelf: `${shelfUsed(s)} of ${shelfCap(s)}`, found: `${found} of ${ITEMS.length}`, sets: `${s.setsDone.length} of ${SETS.length}` };
  useEffect(() => { body.current?.scrollTo(0, 0); }, [view]);
  const move = (e: KeyboardEvent) => {
    const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!by) return;
    e.preventDefault(); const i = (VIEWS.findIndex(([v]) => v === view) + by + VIEWS.length) % VIEWS.length;
    setView(VIEWS[i]![0]); audio.sfx('tap'); (tabs.current?.children[i] as HTMLElement)?.focus();
  };
  return (
    <div class="al">
      <header class="al-top">
        <h1>Album</h1>
        <div class="al-tabs" role="tablist" aria-label="Album pages" ref={tabs} onKeyDown={move}>
          {VIEWS.map(([v, name]) => (
            <button type="button" role="tab" key={v} id={`al-tab-${v}`} aria-controls="al-body" aria-selected={view === v} tabIndex={view === v ? 0 : -1}
              onClick={() => { audio.sfx('tap'); setView(v); }}><b>{name}</b><small>{count[v]}</small></button>
          ))}
        </div>
      </header>
      <div class="al-body" id="al-body" role="tabpanel" aria-labelledby={`al-tab-${view}`} ref={body} key={view}>
        {view === 'shelf' ? <Shelf /> : view === 'found' ? <Collection /> : <Sets />}
      </div>
    </div>
  );
}

/** Beside the grid on desktop, a card from the bottom on phones. */
function Side({ title, open, onClose, empty, children }: { title: string; open: boolean; onClose: () => void; empty: string; children: ComponentChildren }) {
  if (useLayout() === 'phone') return open ? <Modal title={title} bare class="al-sheet" onClose={onClose}><button type="button" class="al-close" onClick={onClose} aria-label="Close"><Icon name="close" size={20} /></button>{children}</Modal> : null;
  return <aside class="al-side" aria-label="Details">{open ? children : <p class="al-hint">{empty}</p>}</aside>;
}
function Portrait({ id, rarity, laminated, dark }: { id: string; rarity: Rarity; laminated?: boolean; dark?: boolean }) {
  return <div class={cx('al-portrait', `r-${rarity}`, dark && 'al-dark')}><ItemArt id={id} laminated={laminated} title={dark ? 'A dark cut-out' : ITEM[id]?.alt ?? GLOVES.find((g) => g.id === id)?.alt} /></div>;
}

// ---------------------------------------------------------------- my shelf
function Shelf() {
  const s = game.value; const r = run(s);
  const [filter, setFilter] = useState<Rarity | 'all'>('all'); const [sort, setSort] = useState<Sort>('best');
  const [open, setOpen] = useState<string | null>(null); const [note, setNote] = useState(''); const [clearing, setClearing] = useState(false);
  const desktop = useLayout() === 'desktop'; const cells = useCells(); const top = useRef<HTMLSelectElement>(null);
  const all = useMemo(() => stackUp(s, r.shelf), [r.shelf, s.setsDone]);
  const list = useMemo(() => all.filter((k) => filter === 'all' || k.rarity === filter).sort(SORTS[sort][1]), [all, filter, sort]);
  const at = list.find((k) => k.key === open) ?? (desktop && !open ? list[0] : undefined); const here = at?.key;
  const spare = useMemo(() => duplicates(s), [r.shelf, s.setsDone]);
  const spareWorth = useMemo(() => { const u = new Set(spare); return r.shelf.reduce((n, l) => n + (u.has(l.uid) ? itemValue(s, l) : 0), 0); }, [spare]);
  const bulk = has(s, 'bulkSell'), used = shelfUsed(s), cap = shelfCap(s);
  const choose = (k: Stack | null) => { setNote(''); setOpen(k?.key ?? null); };
  // The last copy went: the card is gone, so put the focus somewhere useful.
  useEffect(() => {
    if (!open || at) return;
    setOpen(null);
    if (desktop || document.activeElement === document.body) setTimeout(() => (cells.current?.querySelector<HTMLElement>('[data-cell][tabindex="0"]') ?? top.current)?.focus(), 30);
  }, [open, at]);

  const sell = (uids: number[]) => {
    const sold = dispatch({ type: 'sell', uids }).find((e) => e.type === 'sold');
    if (sold?.type !== 'sold') { audio.sfx('refuse'); setNote('That one is staying put.'); return; }
    audio.sfx(sold.count > 3 ? 'sellLots' : 'sell');
    const text = `Sold ${sold.count === 1 ? 'one' : fmt(sold.count)} for ${fmt(sold.amount)} lint.`;
    setNote(text); announce(text);
  };
  // The pictures are drawn once and handed back unchanged, so choosing a card stays quick with hundreds of them.
  const art = useMemo(() => new Map(all.map((k) => [k.key, <ItemArt id={k.item} laminated={k.laminated} />])), [all]);
  const grid = useMemo(() => list.map((k) => (
    <button type="button" key={k.key} data-cell={k.key === here ? 'here' : ''} class={cx('al-cell', `r-${k.rarity}`)} aria-pressed={k.key === here} onClick={() => { audio.sfx('tap'); choose(k); }}
      aria-label={`${k.name}${k.laminated ? ', laminated' : ''}, ${rarityName(k.rarity, k.item)}, ${plural(k.loot.length, 'copy', 'copies')}, ${k.gift ? 'a gift' : `${fmt(k.value)} lint each`}${k.favs ? ', favourite' : ''}`}>
      <span class="al-stand">{art.get(k.key)}
        {k.loot.length > 1 && <span class="al-count">×{fmt(k.loot.length)}</span>}
        {k.favs > 0 && <span class="al-heart"><Icon name="heart" size={20} /></span>}
        {k.gift && <span class="al-gift"><Icon name="gift" size={18} /></span>}</span>
      <span class="al-plank"><span class="al-price">{k.gift ? 'Gift' : <><LintIcon size={18} />{fmt(k.value)}</>}</span><span class="al-name"><span class="al-sym">{RARITY[k.rarity].symbol}</span>{k.name}</span></span>
    </button>
  )), [list, here]);

  if (!r.shelf.length) {
    return (
      <div class="al-empty">
        <div class="al-bare" aria-hidden="true"><span /><span /></div>
        <h2>A very tidy shelf</h2><p>Nothing on it. Keep something from a box and it will stand here, being yours.</p>
        <Button tone="lime" onClick={() => go('play')}>Back to the boxes</Button>
        <Specials />
      </div>
    );
  }
  return (
    <div class="al-split">
      <div class="al-main">
        <div class="al-room"><span id="al-used"><b>{fmt(used)}</b> of {fmt(cap)} spaces used{used >= cap ? '. Full.' : used > cap * 0.9 ? '. Nearly full: sell something before buying more.' : ''}</span>
          <Meter value={used} max={cap} label="Shelf spaces used" colour={used > cap * 0.9 ? 'var(--orange)' : 'var(--lime)'} />
          {has(s, 'sockDrawer') && <small>Left socks live in the sock drawer and take no space.</small>}
        </div>
        <div class="al-tools">
          <div class="al-chips" role="group" aria-label="Show">
            {(['all', ...RARITIES] as const).map((f) => {
              const n = f === 'all' ? r.shelf.length : all.reduce((t, k) => t + (k.rarity === f ? k.loot.length : 0), 0);
              return <button type="button" key={f} class={cx('al-chip', f !== 'all' && `r-${f}`)} aria-pressed={filter === f} onClick={() => { audio.sfx('tap'); setFilter(f); }}>
                {f === 'all' ? 'All' : <><span class="al-sym" aria-hidden="true">{RARITY[f].symbol}</span><span class="al-chipname">{rarityName(f)}</span></>} <i>{fmt(n)}</i></button>;
            })}
          </div>
          <label class="al-sort"><span>Sort</span><select ref={top} value={sort} onChange={(e) => setSort(e.currentTarget.value as Sort)}>{Object.entries(SORTS).map(([k, [name]]) => <option key={k} value={k}>{name}</option>)}</select></label>
          <Button class="al-dupes" tone={bulk && spare.length ? 'pink' : 'cream'} why={!bulk ? `Needs the ${labelMaker}, from the Room` : !spare.length ? 'No spare copies' : undefined} onClick={() => setClearing(true)}>Sell duplicates{bulk && spare.length ? ` (${fmt(spare.length)})` : ''}</Button>
        </div>
        {!at && note && <p class="al-note" role="status">{note}</p>}
        {list.length ? <div class="al-grid" ref={cells}>{grid}</div> : <p class="al-none">No {filter === 'all' ? 'loot' : `“${rarityName(filter as Rarity)}”`} on the shelf. Not today.</p>}
        <Specials />
      </div>
      <Side title={at?.name ?? 'Item'} open={!!at} onClose={() => choose(null)} empty="Pick something off the shelf to have a proper look at it.">
        {at && <StackDetail k={at} note={note} setNote={setNote} sell={sell} />}
      </Side>
      {clearing && (
        <Modal title={`Sell ${plural(spare.length, 'duplicate')}?`} onClose={() => setClearing(false)}>
          <p>You get <b>{fmt(spareWorth)} lint</b>. The best copy of everything stays. So do favourites, gifts and anything laminated.</p>
          <div class="al-acts"><Button tone="lime" sound={null} onClick={() => { setClearing(false); setOpen(null); sell(spare); }}>Sell {fmt(spare.length)}</Button><Button data-autofocus onClick={() => setClearing(false)}>Keep them all</Button></div>
        </Modal>
      )}
    </div>
  );
}

function StackDetail({ k, note, setNote, sell }: { k: Stack; note: string; setNote: (t: string) => void; sell: (uids: number[]) => void }) {
  const s = game.value; const n = k.loot.length; const free = k.loot.filter((l) => !l.fav); const spare = k.favs ? free : free.slice(1);
  // Selling one leaves the button where it was, for a different copy. A breath between sales keeps a double tap to one.
  const once = useArrival(250, `${k.key} ${n}`);
  const heart = () => {
    if (k.favs) { k.loot.filter((l) => l.fav).forEach((l) => dispatch({ type: 'favourite', uid: l.uid, on: false })); audio.sfx('tap'); setNote('No longer a favourite. It took it well.'); return; }
    const no = refused(dispatch({ type: 'favourite', uid: k.loot[0]!.uid, on: true }));
    audio.sfx(no ? 'refuse' : 'favourite');
    const text = no ? `You already have ${favouriteLimit(s)} favourites. That is half the shelf, and the limit.`
      : `Favourite. It can’t be sold, traded or fed to anything.${line('favourite') && say.value ? ` Dennis: “${say.value.text}”` : ''}`;
    setNote(text); announce(text);
  };
  return (
    <div class="al-detail">
      <Portrait id={k.item} rarity={k.rarity} laminated={k.laminated} />
      <div class="al-words">
        <h2>{k.name}</h2>
        <p class="al-kind"><RarityMark rarity={k.rarity} item={k.item} />{k.laminated && <span>Laminated</span>}</p>
        <p>{ITEM[k.item]?.blurb}</p>
        {CERTIFICATES[k.item] && <p class="al-cert">{CERTIFICATES[k.item]}</p>}
        <dl class="al-facts">
          <div><dt>On the shelf</dt><dd>{fmt(n)}</dd></div>
          <div><dt>Worth</dt><dd>{k.gift ? 'Nothing. It’s a gift.' : `${fmt(k.value)} lint${n > 1 ? ' each' : ''}`}</dd></div>
          {k.mult > 1 && <div><dt>Box bonus</dt><dd>×{k.mult}</dd></div>}
        </dl>
      </div>
      <div class="al-acts">
        <button type="button" class="btn al-fav" aria-pressed={k.favs > 0} onClick={heart}><span class="btn-face"><Icon name="heart" size={22} />{k.favs ? (n > 1 ? `${fmt(k.favs)} of ${fmt(n)} safe` : 'Favourite') : n > 1 ? 'Keep one safe' : 'Make favourite'}</span></button>
        <Button sound={null} why={free.length ? undefined : 'Favourites stay'} onClick={once(() => sell([free.at(-1)!.uid]))}>{k.gift ? 'Let one go' : `Sell one for ${fmt(k.value)}`}</Button>
        {n > 1 && <Button sound={null} why={spare.length ? undefined : 'Favourites stay'} onClick={once(() => sell(spare.map((l) => l.uid)))}>Sell {fmt(spare.length)}, keep {fmt(n - spare.length)}{spare.length > 0 && <small>{fmt(spare.length * k.value)} lint</small>}</Button>}
      </div>
      {n === 1 && !k.favs && <p class="al-small">Your only one here. The Collection remembers it either way.</p>}
      <p class="al-note" role="status">{note}</p>
    </div>
  );
}

/** The things that are not for sale. Before they turn up, only their shapes are missed. */
function Specials() {
  const s = game.value;
  const list = [
    { id: 'very-small-dennis', got: s.smallDennis, name: 'A Very Small Dennis', text: 'He lives here now. Not for sale.' },
    { id: 'right-sock', got: s.runs.socks.rightFound, name: 'The Right Sock', text: 'It was a real sock the whole time. Not for sale.' },
    ...(s.runs.gloves ? [{ id: 'right-glove', got: s.runs.gloves.rightFound, name: ITEM['right-glove']?.name ?? 'The Right Glove', text: 'The other hand. Not for sale.' }] : []),
  ];
  return (
    <section class="al-special" aria-label="Not for sale">
      <h2>Not for sale</h2>
      <ul>{list.map((x) => (
        <li key={x.id} class={x.got ? 'al-got' : ''}><div class={cx('al-frame', !x.got && 'al-q')}>{x.got ? <ItemArt id={x.id} /> : <span aria-hidden="true">?</span>}</div>
          <p><b>{x.got ? x.name : '???'}</b>{x.got ? x.text : 'Not found yet. A space has been left.'}</p></li>
      ))}</ul>
    </section>
  );
}

// ---------------------------------------------------------------- the collection
function Collection() {
  const s = game.value; const desktop = useLayout() === 'desktop'; const cells = useCells();
  const [picked, setOpen] = useState<ItemDef | null>(null); const open = picked ?? (desktop ? ITEMS.find((i) => s.album[i.id]) ?? null : null);
  const gloves = !!s.runs.gloves;
  const groups = useMemo(() => [
    ...RARITIES.map((r) => ({ key: r as string, rarity: r, title: RARITY[r].name, items: ITEMS_BY_RARITY[r] })),
    ...(gloves ? [{ key: 'gloves', rarity: 'sock' as Rarity, title: 'Left gloves', items: GLOVES }] : []),
  ], [gloves]);
  const all = useMemo(() => groups.map((g) => {
    const have = g.items.filter((i) => s.album[i.id]).length;
    return (
      <section class={cx('al-group', `r-${g.rarity}`)} key={g.key} aria-label={`${g.title}: ${have} of ${g.items.length} found`}>
        <h2><span class="al-sym" aria-hidden="true">{RARITY[g.rarity].symbol}</span>{g.title}<small>{have} of {g.items.length}</small></h2>
        <div class="al-minis">{g.items.map((i, n) => {
          const got = s.album[i.id] ?? 0;
          return (
            <button type="button" key={i.id} data-cell={open?.id === i.id ? 'here' : ''} class={cx('al-mini', !got && 'al-dark')} aria-pressed={open?.id === i.id} onClick={() => { audio.sfx('tap'); setOpen(i); }}
              aria-label={got ? `${i.name}, found ${plural(got, 'time')}` : `Number ${n + 1}, not found yet`}>
              <ItemArt id={i.id} /><span>{got ? i.name : '???'}</span>
            </button>
          );
        })}</div>
      </section>
    );
  }), [groups, s.album, open]);
  const got = open ? s.album[open.id] ?? 0 : 0; const total = ITEMS.filter((i) => s.album[i.id]).length;
  const special = s.smallDennis || s.runs.socks.rightFound;
  const glove = open?.id.startsWith('glove-');
  return (
    <div class="al-split">
      <div class="al-main" ref={cells}>
        <div class="al-room"><span><b>{total}</b> of {ITEMS.length} found{total === ITEMS.length ? '. All of it. Dennis is speechless, briefly.' : ''}</span><Meter value={total} max={ITEMS.length} label="Collection found" /></div>
        {special && <Specials />}
        {all}
        {!special && <Specials />}
      </div>
      <Side title={got ? open!.name : 'Not found yet'} open={!!open} onClose={() => setOpen(null)} empty="Pick a card. The dark ones are still in a box somewhere.">
        {open && (
          <div class="al-detail">
            <Portrait id={open.id} rarity={open.rarity} dark={!got} />
            <div class="al-words">
              <h2>{got ? open.name : '???'}</h2>
              <p class="al-kind">{glove ? <span>Left glove</span> : <RarityMark rarity={open.rarity} item={open.id} />}</p>
              {got ? <p>{open.blurb}</p> : <p>Not found yet. {glove ? 'Left gloves turn up in the second run.' : `A Soggy Dennis holds something from “${RARITY[open.rarity].name}” ${BOXES.soggy.odds[rank(open.rarity)]}% of the time.`}</p>}
              {got > 0 && CERTIFICATES[open.id] && <p class="al-cert">{CERTIFICATES[open.id]}</p>}
              {got > 0 && <dl class="al-facts"><div><dt>Found</dt><dd>{plural(got, 'time')}</dd></div><div><dt>On the shelf</dt><dd>{fmt(run(s).shelf.filter((l) => l.item === open.id).length)}</dd></div></dl>}
              {got > 0 && SETS.filter((x) => x.items.includes(open.id)).map((x) => <p class="al-small" key={x.id}>Part of the set “{x.name}”.</p>)}
            </div>
          </div>
        )}
      </Side>
    </div>
  );
}

// ---------------------------------------------------------------- sets
function Sets() {
  const s = game.value; const [said, setSaid] = useState({ id: '', text: '' });
  const share = async (x: { id: string; name: string; items: readonly string[] }) => { setSaid({ id: x.id, text: 'Drawing it…' }); const r = await shareImage({ kind: 'set', name: x.name, items: x.items }); setSaid({ id: x.id, text: SHARE_SAID[r] }); };
  const list = useMemo(() => [...(s.run === 'gloves' ? [GLOVE_SET] : []), ...SETS].map((x) => { const p = setProgress(s, x.id); return { x, ...p, done: x === GLOVE_SET ? p.have === p.of : s.setsDone.includes(x.id) }; }), [s.album, s.setsDone, s.run]);
  return (
    <div class="al-main al-setpage">
      <p class="al-intro">Find every piece once and the perk is yours for good. You can sell the pieces: the album remembers.</p>
      <ul class="al-sets">{list.map(({ x, have, of, done }) => (
        <li key={x.id} class={cx('al-set', done && 'al-done')}>
          <h2>{x.name}</h2><p class="al-blurb">{x.blurb}</p>
          <ul class="al-pieces">{x.items.map((id) => {
            const got = !!s.album[id]; const d = ITEM[id] ?? GLOVES.find((g) => g.id === id);
            return <li key={id} class={got ? '' : 'al-dark'}><ItemArt id={id} /><span>{got ? d?.name : <><span aria-hidden="true">???</span><span class="sr">Not found yet</span></>}</span></li>;
          })}</ul>
          <div class="al-prog"><Meter value={have} max={of} label={`${x.name}: ${have} of ${of} pieces`} colour={done ? 'var(--lime)' : 'var(--pink)'} /><b>{have} of {of}</b></div>
          <p class="al-perk">{done ? <Icon name="tick" size={18} /> : <Icon name="lock" size={18} />}<span><b>{done ? 'Perk on: ' : 'Perk: '}</b>{x.perkText}</span></p>
          {done && <div class="al-share"><Button onClick={() => share(x)} aria-label={`Share the picture of ${x.name}`}>Share the picture</Button><p role="status">{said.id === x.id ? said.text : ''}</p></div>}
        </li>
      ))}</ul>
    </div>
  );
}
