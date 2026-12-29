/**
 * The reveal. The items are already owned and saved: everything here is theatre over that, and then the choice of what to keep.
 * If the last item is the right one, nothing here says so. The reveal ends on "One more…" and the ending takes over.
 */
import { useLayoutEffect, useState } from 'preact/hooks';
import { isRight, itemValue, rarityOf, run, type BoxId, type LootItem } from '../../core';
import { audio } from '../../audio';
import { dispatch, game, lastEvents, say } from '../../app/store';
import { Big } from './RevealBig';
import { skipping, freshIn, rank, remark } from './RevealKit';
import { Many } from './RevealLoot';
import { Single } from './RevealReel';
import { Report } from './RevealReport';
import { Tens } from './RevealTens';
import './Reveal.css';

/** The last tray whose theatre started. Leaving in the middle and coming back goes to the result. */
let begun = 0;

export function RevealScreen() {
  const tray = run(game.value).tray;
  return tray.length ? <Show key={tray[0]!.uid} /> : null;
}

/** Best last, for the showing. The right one is always last already. */
function lineUp(tray: readonly LootItem[]): LootItem[] {
  const end = tray.at(-1)!; const s = game.value;
  const by = (a: LootItem, b: LootItem) => rank(a) - rank(b) || itemValue(s, a) - itemValue(s, b);
  if (tray.length > 15) { const rest = tray.filter((l) => !isRight(l.item)).sort(by); return isRight(end.item) ? [...rest, end] : rest; }
  if (isRight(end.item)) return [...tray];
  const best = tray.reduce((a, b) => (by(a, b) < 0 ? b : a));
  return [...tray.filter((l) => l !== best), best];
}

function Show() {
  const [show] = useState(() => {
    const s = game.value; const r = run(s); const opened = lastEvents.value.find((e) => e.type === 'opened');
    const live = r.revealing && opened?.type === 'opened' && opened.items[0]?.uid === r.tray[0]!.uid && begun !== r.tray[0]!.uid;
    begun = r.tray[0]!.uid; skipping.on = false;
    const items = lineUp(r.tray);
    return { items, from: (r.trayFrom ?? 'soggy') as BoxId, fresh: freshIn(s, r.tray), theatre: live && !s.settings.quickReveals, right: isRight(items.at(-1)!.item) };
  });
  const { items, from, fresh, theatre, right } = show; const one = items.length === 1;
  const [stage, setStage] = useState<'show' | 'big' | 'choose'>(theatre ? 'show' : 'choose');
  const [{ bigs, ohnos }] = useState(() => {
    const some = items.filter((l) => !isRight(l.item)); const mums = some.filter((l) => rarityOf(l.item) === 'mum');
    const ohnos = some.filter((l) => rarityOf(l.item) === 'ohno');
    if (mums.length || !ohnos.length) return { bigs: mums, ohnos: 0 };
    // In a box of forty an Oh no is nearly certain. The full alarm is for a new one, or for a crowd.
    const loud = items.length <= 15 ? ohnos.at(-1) : ohnos.findLast((l) => fresh.has(l.uid)) ?? (ohnos.length > 2 ? ohnos.at(-1) : undefined);
    return { bigs: loud ? [loud] : [], ohnos: ohnos.length };
  });
  const [big, setBig] = useState(0);
  const done = () => { if (run(game.value).revealing) dispatch({ type: 'revealDone' }); };
  const choose = () => { say.value = null; done(); if (right) return; setStage('choose'); setTimeout(() => { if (run(game.value).phase === 'loot') remark(items, fresh); }, 500); };

  useLayoutEffect(() => {
    if (theatre) return;
    done();
    if (one || right) return;
    audio.fanfare(rarityOf(items.at(-1)!.item));
  }, []);

  if (right && stage === 'choose') return null;
  if (one) return <Single loot={items[0]!} from={from} fresh={fresh} theatre={theatre} onShown={done} />;
  if (stage === 'choose') return <Many order={items.map((l) => l.uid)} from={from} fresh={fresh} />;
  const after = () => (bigs.length ? setStage('big') : choose());
  if (stage === 'big') return <div class="rv rv-hold"><Big key={big} loot={bigs[big]!} from={from} count={ohnos} onDone={() => (big + 1 < bigs.length ? setBig(big + 1) : choose())} /></div>;
  return items.length > 15 ? <Report items={items} loud={bigs.length > 0} onDone={after} /> : <Tens items={items} onDone={after} />;
}
