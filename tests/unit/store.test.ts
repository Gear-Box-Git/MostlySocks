/** The bridge, without a page: talk, the story's pace, beats, toasts and the shuffle. */
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { LINES, RACCOON_LINES } from '../../src/content';
import { newGame, parseSave, serialise, type GameState } from '../../src/core';

type Store = typeof import('../../src/app/store');
const shelf = new Map<string, string>(); let full = false;
const storage = {
  getItem: (k: string) => shelf.get(k) ?? null, removeItem: (k: string) => { shelf.delete(k); },
  setItem: (k: string, v: string) => { if (full && v.length > (shelf.get(k)?.length ?? 0)) throw new DOMException('full', 'QuotaExceededError'); shelf.set(k, v); },
};
const KEY = 'mostlysocks.save', BACKUP = 'mostlysocks.backup';
async function start(text?: string): Promise<Store> {
  if (text !== undefined) shelf.set(KEY, text);
  vi.resetModules(); return import('../../src/app/store');
}
const played = (patch: Partial<GameState['runs']['socks']> = {}, boxes = 30): GameState => {
  const s = newGame(3, 0); s.stats.opened.soggy = boxes; s.settings.muted = true; Object.assign(s.runs.socks, { lint: 50_000, ...patch }); return s;
};
beforeAll(() => { vi.stubGlobal('localStorage', storage); });
beforeEach(() => { shelf.clear(); full = false; });

describe('the machine’s door', () => {
  const socks = (n: number, extra = {}) => Array.from({ length: n }, (_, i) => ({ uid: i + 1, item: 'plain-left', mult: 1, ...extra }));
  it('opens with ten of one kind it would take, and not with more boxes or a favourite', async () => {
    const S = await start(); S.replaceGame(played({ shelf: [...socks(9), { uid: 90, item: 'plain-left', mult: 1, fav: true }, { uid: 91, item: 'wet-bread', mult: 1 }] as never }, 200));
    expect(S.unlocked('machine')).toBe(false); expect(S.lockedBy('machine')?.needs).toMatch(/ten of one kind/);
    S.replaceGame(played({ shelf: socks(10) as never })); expect(S.unlocked('machine')).toBe(true);
  });
  it('stays open once it has been open', async () => {
    const S = await start(); S.replaceGame(played({ shelf: socks(10) as never }));
    S.dispatch({ type: 'sell', uids: socks(10).map((l) => l.uid) } as never); expect(S.game.value.runs.socks.shelf).toHaveLength(0);
    expect(S.unlocked('machine')).toBe(true);
  });
});

describe('talk', () => {
  it('says everything in a pool before anything comes round again', async () => {
    const S = await start(); S.go('play');
    const n = LINES.filter((l) => l.on === 'poked' && l.run !== 'gloves' && !l.after).length;
    for (let round = 0; round < 3; round++) {
      const said = new Set<string>();
      for (let i = 0; i < n; i++) { S.line('poked'); said.add(S.say.value!.text); }
      expect(said.size).toBe(n);
    }
    expect(S.line('poked', { quiet: 1 })).toBe(false);
  });
  it('keeps its promise when what may be said changes half way, and for the raccoon too', async () => {
    const S = await start(); S.go('play');
    const plain = LINES.filter((l) => l.on === 'shop-popup' && l.run !== 'gloves' && !l.after && !l.needs && !l.popup).map((l) => l.text);
    const clock = LINES.find((l) => l.popup === 'countdown')!.text; const heard: string[] = [];
    const say = (popup: string) => { S.line('shop-popup', { popup }); heard.push(S.say.value!.text); };
    say('bundle'); say('bundle'); while (!heard.includes(clock)) say('countdown'); while (heard.length < plain.length + 1) say('bundle');
    expect(new Set(heard).size).toBe(plain.length + 1); expect([...heard].sort()).toEqual([...plain, clock].sort());
    for (const on of ['offer', 'offer-low', 'offer-high']) {
      const n = RACCOON_LINES.filter((l) => l.on === on).length; expect(n).toBeGreaterThanOrEqual(14); const all: string[] = [];
      // Another pool in between must not disturb this one.
      for (let i = 0; i < n * 3; i++) { S.raccoonLine(on); all.push(S.say.value!.text); S.raccoonLine('greet'); }
      for (let k = 0; k < 3; k++) expect(new Set(all.slice(k * n, (k + 1) * n)).size).toBe(n);
      // Nor does the end of one round run into the start of the next.
      for (let i = 1; i < all.length; i++) expect(all.slice(Math.max(0, i - 4), i)).not.toContain(all[i]);
    }
  });
  it('mentions a thing in the room, or on a pop-up, only when it is there', async () => {
    const S = await start(); S.go('play'); const rug = LINES.filter((l) => l.needs === 'rug').map((l) => l.text); expect(rug.length).toBeGreaterThan(1);
    const texts = (on: 'shop-no' | 'shop-popup', popup?: string) => new Set(Array.from({ length: 80 }, () => { S.line(on, { popup }); return S.say.value!.text; }));
    expect([...texts('shop-no')].filter((t) => rug.includes(t))).toEqual([]);
    expect([...texts('shop-popup', 'bundle')].filter((t) => LINES.some((l) => l.text === t && l.popup))).toEqual([]);
    const s = structuredClone(S.game.value); s.upgrades = ['rug']; S.game.value = s;
    expect([...texts('shop-no')].some((t) => rug.includes(t))).toBe(true);
  });
  it('tells the story in order, five boxes apart, and catches up when it is far behind', async () => {
    const S = await start(); S.replaceGame(played({ socksFound: 45 }));
    expect(S.story()).toBe(true); expect(S.say.value).toMatchObject({ story: true });
    expect(S.story()).toBe(false);
    const more = (n: number, socks: number) => { const g = structuredClone(S.game.value); g.stats.opened.soggy += n; g.runs.socks.socksFound = socks; S.game.value = g; };
    more(4, 45); expect(S.story()).toBe(false);
    more(1, 45); expect(S.story()).toBe(true);
    expect(S.game.value.seen.filter((k) => k.startsWith('story@'))).toEqual(['story@35']);
    const lines = LINES.filter((l) => l.on === 'lost-sock').sort((a, b) => a.after! - b.after!);
    expect(S.game.value.seen).toEqual(expect.arrayContaining([lines[0]!.id, lines[1]!.id]));
    more(5, 4438); expect(S.story()).toBe(true);
    const due = lines.filter((l) => l.after! <= 4438);
    expect(S.say.value!.text).toBe(due.at(-1)!.text);
    expect(due.every((l) => S.game.value.seen.includes(l.id))).toBe(true);
    more(50, 4438); expect(S.story()).toBe(false);
  });
});

describe('beats and news', () => {
  it('the odds doubling waits for the loot to be settled, then Dennis says so, also when chaining', async () => {
    const S = await start(); S.replaceGame(played({ socksFound: 499 })); S.go('play');
    S.takeBox('corporate'); S.dispatch({ type: 'open' });
    expect(S.toasts.value).toEqual([]);
    S.dispatch({ type: 'revealDone' }); expect(S.toasts.value).toEqual([]);
    S.dispatch({ type: 'settle', sell: S.game.value.runs.socks.tray.map((l) => l.uid) });
    if (S.game.value.runs.socks.phase === 'idea') { S.dispatch({ type: 'ideaKeep' }); S.dispatch({ type: 'ideaDone' }); }
    expect(S.toasts.value[0]).toMatchObject({ kind: 'odds', text: '1 in 10,000,000 → 1 in 5,000,000' });
    const said = S.say.value!; expect(LINES.find((l) => l.text === said.text)?.on).toBe('odds-up');
    S.takeBox('corporate'); expect(S.say.value).toBe(said); // no small talk over it
  });
  it('a place that opens says hello once, and an old save has met them all', async () => {
    const S = await start(); S.go('play'); expect(S.unlocked('album')).toBe(false); expect(S.lockedBy('room')?.needs).toMatch(/four boxes/);
    for (let i = 0; i < 2; i++) { S.dispatch({ type: 'take', box: 'soggy' }); S.dispatch({ type: 'open' }); S.dispatch({ type: 'revealDone' }); S.dispatch({ type: 'settle', sell: [] }); }
    expect(S.toasts.value.filter((t) => t.kind === 'info')).toHaveLength(1); expect(S.isNew('album')).toBe(true);
    S.go('album'); expect(S.isNew('album')).toBe(false);
    S.replaceGame(played()); expect(S.toasts.value).toEqual([]); expect(S.isNew('room')).toBe(false); expect(S.unlocked('gifts')).toBe(true);
  });
  it('no pop-up on a visit when a box comes out of its wrapping', async () => {
    const S = await start(); const g = played({ lint: 120 }); S.replaceGame(g); S.go('play');
    expect(S.unwrapping()).toEqual(['nice']); S.maybePopup(); expect(S.popup.value).toBeNull();
    S.dispatch({ type: 'seen', key: 'box-nice' }); S.maybePopup(); expect(S.popup.value?.price).toBe(0);
    S.quietVisit(); expect(S.popup.value).toBeNull(); S.maybePopup(); expect(S.popup.value).toBeNull();
  });
});

describe('leaving', () => {
  it('walking out on a reveal finishes it, but not when the right one is in there', async () => {
    const S = await start(); S.replaceGame(played()); S.go('play');
    S.dispatch({ type: 'take', box: 'soggy' }); S.dispatch({ type: 'open' }); S.go('odds');
    expect(S.game.value.runs.socks).toMatchObject({ phase: 'loot', revealing: false });
    S.replaceGame(played({ socksFound: 8998 })); S.go('play');
    S.dispatch({ type: 'take', box: 'corporate' }); S.dispatch({ type: 'open' }); S.go('stats');
    expect(S.game.value.runs.socks).toMatchObject({ phase: 'loot', revealing: true, rightFound: false });
  });
  it('another choice, or another place, stops the shuffle', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    try {
      const S = await start(); S.replaceGame(played()); S.go('play');
      const done = () => { S.dispatch({ type: 'open' }); S.dispatch({ type: 'revealDone' }); S.dispatch({ type: 'settle', sell: [] }); if (S.game.value.runs.socks.phase === 'idea') { S.dispatch({ type: 'ideaKeep' }); S.dispatch({ type: 'ideaDone' }); } };
      S.takeBox('soggy'); done(); S.takeBox('soggy'); expect(S.shuffling.value).toBe(true);
      S.go('daily'); vi.advanceTimersByTime(5000); expect(S.game.value.runs.socks.phase).toBe('shelf');
      S.go('play'); S.takeBox('soggy'); done(); S.takeBox('soggy'); S.takeBox('nice');
      expect(S.game.value.runs.socks.box?.type).toBe('nice'); vi.advanceTimersByTime(5000); expect(S.game.value.runs.socks.box?.type).toBe('nice');
    } finally { vi.useRealTimers(); }
  });
});

describe('the save', () => {
  it('a full disk is said to be a full disk, and saving carries on when there is room', async () => {
    const S = await start(serialise(played())); full = true;
    for (let i = 0; i < 6; i++) S.dispatch({ type: 'seen', key: `padding-${i}` });
    expect(S.otherTab.value).toBe(false); expect(S.notSaving.value).toBe(true); expect(S.saveProblem.value).toMatch(/^This browser/);
    full = false; S.dispatch({ type: 'poke' });
    expect(S.notSaving.value).toBe(false); expect(S.saveProblem.value).toBeNull();
    expect(parseSave(shelf.get(KEY)!)).toMatchObject({ ok: true, state: { stats: { pokes: 1 } } });
  });
  it('an unreadable save is never written over while there is no room for a copy', async () => {
    shelf.set(KEY, 'broken '.repeat(9)); full = true;
    const S = await start(); expect(S.writesHeld.value).toBe(true);
    full = false; S.dispatch({ type: 'poke' }); expect(shelf.get(KEY)).toMatch(/^broken/);
    expect(S.backup.list.value).toMatchObject([{ key: KEY, opens: null }]);
    S.backup.drop(S.backup.list.value[0]!); expect(parseSave(shelf.get(KEY)!).ok).toBe(true); expect(S.writesHeld.value).toBe(false);
  });
  it('keeps every old save, and can play one that opens after all', async () => {
    await start('first bad one'); await start('second bad one'); await start('second bad one');
    expect([shelf.get(BACKUP), shelf.get(`${BACKUP}.2`), shelf.has(`${BACKUP}.3`)]).toEqual(['first bad one', 'second bad one', false]);
    shelf.clear(); shelf.set(BACKUP, serialise(played({ lint: 777 })));
    const S = await start(serialise(played({ lint: 5 }))); const [k] = S.backup.list.value; expect(k!.opens).not.toBeNull();
    S.backup.use(k!); expect(S.game.value.runs.socks.lint).toBe(777); expect(parseSave(shelf.get(KEY)!)).toMatchObject({ ok: true, state: { runs: { socks: { lint: 777 } } } });
    expect(S.backup.list.value[0]!.opens?.runs.socks.lint).toBe(5); // the other one took its place
  });
  it('says so when an old save can’t be played, or a new one can’t be kept', async () => {
    shelf.set(BACKUP, serialise(played({ lint: 777 })));
    const S = await start(serialise(played({ lint: 5 }))); full = true;
    const big = structuredClone(S.game.value); big.seen.push('padding'.repeat(20)); S.game.value = big;
    expect(S.backup.use(S.backup.list.value[0]!)).toBe(false); expect(S.game.value.runs.socks.lint).toBe(5); expect(shelf.has(BACKUP)).toBe(true);
    full = false; expect(S.replaceGame(played())).toBe(true);
    shelf.clear(); full = true; shelf.set(KEY, 'broken '.repeat(9)); const T = await start();
    expect(T.replaceGame(played())).toBe(false); expect(shelf.get(KEY)).toMatch(/^broken/);
  });
});
