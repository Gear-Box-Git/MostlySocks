/** Daily Dennis: the same ten boxes for everyone on the date. Five to open, nothing to miss. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { BOXES, DAILY_BOXES, DAILY_PICKS, RARITIES, RARITY, dailyBoxes, rarityOf, run, type DennisMood, type ItemId } from '../../core';
import { ITEM } from '../../content';
import { Dennis, ItemArt, Rays, type DennisSkin } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, go, line, refused, say } from '../../app/store';
import { Bubble, Button, RarityMark, announce, cx, fmt, useKeys, useLayout } from '../kit';
import { SHARE_SAID, shareImage, shareText } from '../share';
import './Daily.css';

/** The date where the player is. */
export function localDate(d = new Date()) {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}
const spoken = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const POSE: { skin: DennisSkin; mood: DennisMood; look: number }[] = [
  { skin: 'soggy', mood: 'meh', look: 0 }, { skin: 'soggy', mood: 'suspicious', look: 0 }, { skin: 'soggy', mood: 'sleepy', look: 0 }, { skin: 'soggy', mood: 'happy', look: 0 },
  { skin: 'soggy', mood: 'wow', look: -0.6 }, { skin: 'soggy', mood: 'burp', look: 0 }, { skin: 'soggy', mood: 'sulk', look: 0 }, { skin: 'soggy', mood: 'meh', look: 0.9 },
  { skin: 'soggy', mood: 'tender', look: 0 }, { skin: 'soggy', mood: 'suspicious', look: -0.9 },
];

/** Plain text, in the order they were opened. It never says which box held what. */
export function dailyText(date: string, items: readonly ItemId[]) {
  const rs = items.map(rarityOf);
  const counts = RARITIES.map((r) => [r, rs.filter((x) => x === r).length] as const).filter(([, n]) => n);
  return [
    `Daily Dennis, ${spoken(date)}`,
    rs.map((r) => RARITY[r].symbol).join(' '),
    counts.map(([r, n]) => `${RARITY[r].symbol} ${RARITY[r].name}${n > 1 ? ` x${n}` : ''}`).join(', '),
    rs.every((r) => r === 'sock') ? 'All socks. All left.' : 'Same ten boxes for everybody. Mostly Socks.',
  ].join('\n');
}

export function DailyScreen() {
  const s = game.value; const layout = useLayout();
  const [date, setDate] = useState(localDate);
  const [last, setLast] = useState<{ date: string; index: number; item: ItemId; sold: boolean } | null>(null);
  const [said, setSaid] = useState(''); const [others, setOthers] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const boxes = useMemo(() => dailyBoxes(date), [date]);
  useEffect(() => { line('daily'); }, []);
  // If midnight goes by, the page simply has new boxes next time it is looked at. Yesterday's result goes with yesterday.
  useEffect(() => { const f = () => { if (!document.hidden) setDate(localDate()); }; document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);

  useLayoutEffect(() => { setLast(null); setSaid(''); setOthers(false); }, [date]);

  const picked = s.daily?.date === date ? s.daily.picked : [];
  const done = picked.length >= DAILY_PICKS;
  const early = !!s.daily && s.daily.date > date;
  const busy = run(s).phase !== 'shelf';
  const items = picked.map((i) => boxes[i]!.items[0]!);

  function open(index: number) {
    if (picked.includes(index) || done) return;
    const events = dispatch({ type: 'dailyOpen', date, index });
    if (refused(events)) { audio.sfx('refuse'); return; }
    const e = events.find((x) => x.type === 'daily'); if (e?.type !== 'daily') return;
    const id = e.items[0]!.item, rarity = rarityOf(id);
    const sold = events.some((x) => x.type === 'sold');
    setLast({ date, index, item: id, sold });
    audio.sfx('flip'); audio.fanfare(rarity);
    line(`got-${rarity}`);
    announce(`Box ${index + 1}: ${ITEM[id]?.name}. ${RARITY[rarity].name}. ${sold ? 'The shelf was full, so it was sold.' : 'It is on your shelf.'} ${e.done ? 'That was your fifth.' : `${DAILY_PICKS - picked.length - 1} to go.`}`);
  }
  // The box that was pressed is gone, so focus goes to the next shut one, or to sharing.
  const before = useRef(picked.length);
  useEffect(() => {
    if (picked.length === before.current) return;
    before.current = picked.length;
    if (done) { document.querySelector<HTMLElement>('.daily-share .btn')?.focus({ preventScroll: true }); return; }
    const all = [...(grid.current?.children ?? [])] as HTMLElement[];
    const at = last?.index ?? 0;
    [...all.slice(at), ...all.slice(0, at)].find((x) => x.tagName === 'BUTTON')?.focus({ preventScroll: true });
  }, [picked.length]);
  const move = (by: number) => {
    const all = [...(grid.current?.querySelectorAll<HTMLElement>('button') ?? [])]; if (!all.length) return;
    const at = all.indexOf(document.activeElement as HTMLElement);
    all[at < 0 ? 0 : (at + by + all.length) % all.length]?.focus();
  };
  const row = layout === 'desktop' ? 5 : 4;
  useKeys({ ArrowRight: () => move(1), ArrowLeft: () => move(-1), ArrowDown: () => move(row), ArrowUp: () => move(-row) });

  const id = last?.date === date ? last.item : null;
  return (
    <div class={cx('daily', `daily-${layout}`)}>
      <Rays cy={70} />
      <div class="scroll"><div class="daily-in">
        <header>
          <h1>Daily Dennis</h1>
          <p>{spoken(date)}. Ten boxes, the same for everybody. Open five.</p>
        </header>
        {(busy || early) && (
          <div class="panel daily-stop" role="status">
            {early ? 'Your calendar has gone backwards since last time. Dennis will wait for it to catch up.' : <>You’ve still got something open on the shelf. Finish that first. These aren’t going anywhere. <Button tone="lime" onClick={() => go('play')}>Go and finish it</Button></>}
          </div>
        )}
        <div class="daily-photo" ref={grid} role="group" aria-label="Ten boxes">
          {boxes.map((b, i) => {
            const open_ = picked.includes(i); const item = b.items[0]!; const show = open_ || (done && others);
            const p = POSE[i]!;
            return show ? (
              <div key={i} class={cx('daily-got', `r-${rarityOf(item)}`, !open_ && 'daily-left', last?.index === i && 'daily-new')} role="img" aria-label={`Box ${i + 1}: ${ITEM[item]?.name}, ${RARITY[rarityOf(item)].name}${open_ ? '' : '. You left this one'}`}>
                <ItemArt id={item} /><span aria-hidden="true">{RARITY[rarityOf(item)].symbol}</span>
              </div>
            ) : (
              <button key={i} type="button" class="daily-box" disabled={done || busy || early} aria-label={`Open box ${i + 1}`} onClick={() => open(i)}>
                <Dennis {...p} /><b>{i + 1}</b>
              </button>
            );
          })}
        </div>
        <div class="daily-low">
          <p class="daily-count">{done ? 'That’s your five' : `${picked.length} of ${DAILY_PICKS} opened`}</p>
          {id && last && (
            <div class="panel daily-last" key={last.index}>
              <div class="daily-pic"><ItemArt id={id} /></div>
              <div><RarityMark rarity={rarityOf(id)} item={id} /><h2>{ITEM[id]?.name}</h2><p>{ITEM[id]?.blurb}</p><p><b>{last.sold ? 'Shelf full, so it was sold.' : 'It’s on your shelf.'}</b></p></div>
            </div>
          )}
          {!id && say.value && <Bubble side="up">{say.value.text}</Bubble>}
          {done && (
            <div class="daily-share">
              <p class="daily-marks" role="img" aria-label={items.map((x) => RARITY[rarityOf(x)].name).join(', ')}>{items.map((x, i) => <span key={i} class={`r-${rarityOf(x)}`}>{RARITY[rarityOf(x)].symbol}</span>)}</p>
              <Button tone="lime" onClick={async () => setSaid(SHARE_SAID[await shareText(dailyText(date, items))])}>Share as text</Button>
              <Button onClick={async () => { setSaid('Drawing it…'); setSaid(SHARE_SAID[await shareImage({ kind: 'daily', date: spoken(date), rarities: items.map(rarityOf) })]); }}>Share as a picture</Button>
              <Button onClick={() => setOthers(!others)} aria-pressed={others}>{others ? 'Hide the ones I left' : 'Show the ones I left'}</Button>
              <p role="status" class="daily-said">{said || 'Neither one says which box held what, so nothing is spoiled.'}</p>
            </div>
          )}
          <p class="daily-small">No streak, no countdown. Skip a day, or a year, and you’ve missed nothing you can’t find elsewhere. The right sock is never in here. Odds per box: {BOXES.daily.odds.map((o, i) => `${RARITY[RARITIES[i]!].name} ${o}%`).join(', ')}. All {fmt(DAILY_BOXES)} were settled by the date, not by you.</p>
        </div>
      </div></div>
    </div>
  );
}
