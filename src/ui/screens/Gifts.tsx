/** Gifts travel as plain text. No servers, no accounts, no lint. */
import { useMemo, useRef, useState } from 'preact/hooks';
import { RARITIES, RARITY, makeGift, rarityOf, readGift, run, type ItemId, type LootItem, type Rarity } from '../../core';
import { ITEM, ITEMS } from '../../content';
import { ItemArt } from '../../art';
import { audio } from '../../audio';
import { dispatch, game, line, refused, say } from '../../app/store';
import { Bubble, Button, Modal, RarityMark, announce, cx } from '../kit';
import { SHARE_SAID, copyText, shareImage, shareText } from '../share';
import './Gifts.css';

const giftable = new Set(ITEMS.map((i) => i.id));

export function GiftsScreen() {
  const s = game.value;
  const [picked, setPicked] = useState<ItemId | null>(null);
  const [only, setOnly] = useState<Rarity | 'all'>('all');
  const [got, setGot] = useState<{ item: LootItem; from: string } | null>(null);
  const [code, setCode] = useState(''); const [no, setNo] = useState('');
  const field = useRef<HTMLTextAreaElement>(null);
  const owned = useMemo(() => {
    const ids = [...new Set(run(s).shelf.map((l) => l.item))].filter((i) => giftable.has(i));
    return ids.sort((a, b) => RARITIES.indexOf(rarityOf(b)) - RARITIES.indexOf(rarityOf(a)) || a.localeCompare(b));
  }, [run(s).shelf]);
  const list = only === 'all' ? owned : owned.filter((i) => rarityOf(i) === only);

  function redeem(e: Event) {
    e.preventDefault();
    const fail = (why: string) => { setNo(why); audio.sfx('refuse'); field.current?.focus(); };
    const g = readGift(code);
    if (!g.ok) return fail(g.reason);
    const events = dispatch({ type: 'redeem', code });
    const r = refused(events);
    if (r) {
      return fail(r.reason === 'code-used' ? `You’ve opened that one already. It was the ${ITEM[g.item]?.name}. Each code works once.`
        : r.reason === 'shelf-full' ? 'The shelf is full. Sell something, then come back. The code will keep.'
          : r.reason === 'phase' ? 'Not just now. Finish what Dennis is in the middle of first.' : 'That code didn’t work. Ask them to send it again.');
    }
    const hit = events.find((x) => x.type === 'gifted'); if (hit?.type !== 'gifted') return;
    setNo(''); setCode(''); setGot({ item: hit.item, from: g.from });
    audio.sfx('flipGlow'); line('gift');
    announce(`A present from ${g.from}: ${ITEM[g.item]?.name}.`);
  }
  return (
    <div class="scroll gifts"><div class="wrap gifts-in">
      <header><h1>Gifts</h1><p>Send somebody a thing from your shelf. It travels as a line of text, and you keep yours. Dennis doesn’t ask how.</p></header>

      <section class="panel gifts-open" aria-labelledby="gifts-open-h">
        <h2 id="gifts-open-h">Been sent one?</h2>
        <form onSubmit={redeem}>
          <label for="gift-code">Paste the whole message, or only the code</label>
          <textarea id="gift-code" ref={field} rows={3} value={code} spellcheck={false} autocapitalize="off" autocomplete="off" placeholder="SOCKS-WET-BREAD-…" aria-invalid={!!no} aria-describedby="gift-no"
            onInput={(e) => { setCode(e.currentTarget.value); setNo(''); }} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) redeem(e); }} />
          <p id="gift-no" class="gifts-no" role="alert">{no}</p>
          <Button tone="lime" type="submit" sound={null}>Open the present</Button>
        </form>
        <p class="gifts-small">Presents are worth 0 lint and the Regret Machine won’t take them. They do count for your album. The right sock is never in one.</p>
      </section>

      <section class="gifts-send" aria-labelledby="gifts-send-h">
        <h2 id="gifts-send-h">Send one</h2>
        {owned.length === 0 ? (
          <div class="panel"><p>Your shelf is empty, so there’s nothing to wrap. Keep something from a box and it will turn up here.</p></div>
        ) : (
          <>
            <div class="gifts-filter" role="group" aria-label="Show">
              {(['all', ...RARITIES] as const).filter((r) => r === 'all' || owned.some((i) => rarityOf(i) === r)).map((r) => (
                <button type="button" key={r} aria-pressed={only === r} class={cx(r !== 'all' && `r-${r}`)} onClick={() => { audio.sfx('tap'); setOnly(r); }}>{r === 'all' ? 'Everything' : <><i aria-hidden="true">{RARITY[r].symbol}</i> {RARITY[r].name}</>}</button>
              ))}
            </div>
            <ul class="gifts-grid">
              {list.map((id) => (
                <li key={id}><button type="button" class={cx('gifts-item', `r-${rarityOf(id)}`)} onClick={() => { audio.sfx('tap'); setPicked(id); }}>
                  <ItemArt id={id} /><b>{ITEM[id]?.name}</b><span><RarityMark rarity={rarityOf(id)} item={id} name={false} /></span>
                </button></li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
      {picked && <Wrap id={picked} onClose={() => setPicked(null)} />}
      {got && (
        <Modal title={`A present from ${got.from}`} onClose={() => setGot(null)}>
          <div class="gifts-got">
            <div class={cx('gifts-pic', 'gifts-unwrap')}><ItemArt id={got.item.item} /></div>
            <RarityMark rarity={rarityOf(got.item.item)} item={got.item.item} />
            <h3>{ITEM[got.item.item]?.name}</h3><p>{ITEM[got.item.item]?.blurb}</p>
            {say.value && <Bubble side="up">{say.value.text}</Bubble>}
            <Button tone="lime" data-autofocus onClick={() => setGot(null)}>Put it on the shelf</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Wrap({ id, onClose }: { id: ItemId; onClose: () => void }) {
  const [from, setFrom] = useState(''); const [text, setText] = useState(''); const [said, setSaid] = useState('');
  const made = useRef<HTMLTextAreaElement>(null);
  const make = (e: Event) => {
    e.preventDefault();
    setText(makeGift(id, from)); dispatch({ type: 'giftMade' }); audio.sfx('stamp');
    setTimeout(() => made.current?.focus(), 0);
  };
  return (
    <Modal title={text ? 'Wrapped' : 'Wrap this up?'} onClose={onClose}>
      <div class="gifts-wrap">
        <div class="gifts-pic"><ItemArt id={id} /></div>
        <h3>{ITEM[id]?.name}</h3>
        {!text ? (
          <form onSubmit={make}>
            <label for="gift-from">Who is it from? (You can leave this blank)</label>
            <input id="gift-from" value={from} maxLength={24} autocomplete="off" placeholder="a friend" data-autofocus onInput={(e) => setFrom(e.currentTarget.value)} />
            <div class="gifts-row"><Button tone="lime" type="submit" sound={null}>Make the code</Button><Button onClick={onClose}>Never mind</Button></div>
          </form>
        ) : (
          <>
            <textarea ref={made} readOnly rows={5} value={text} aria-label="Your gift message" onFocus={(e) => e.currentTarget.select()} />
            <div class="gifts-row">
              <Button tone="lime" onClick={async () => setSaid(SHARE_SAID[await shareText(text)])}>Send it</Button>
              <Button onClick={async () => setSaid((await copyText(text)) ? SHARE_SAID.copied : SHARE_SAID.failed)}>Copy</Button>
              <Button onClick={async () => { setSaid('Drawing it…'); setSaid(SHARE_SAID[await shareImage({ kind: 'item', item: id, note: 'A present, worth 0 lint' })]); }}>Picture</Button>
              <Button onClick={onClose}>Done</Button>
            </div>
            <p class="gifts-small" role="status">{said || 'You still have yours. One person can open this code once in each game.'}</p>
          </>
        )}
      </div>
    </Modal>
  );
}
