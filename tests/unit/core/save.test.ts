import { describe, expect, it } from 'vitest';
import { exportCode, importCode, newGame, parseSave, reduce, run, SAVE_VERSION, serialise, type Action, type GameState } from '../../../src/core';
import { game, loot, step } from './helpers';

const load = (s: GameState) => { const r = parseSave(serialise(s)); if (!r.ok) throw new Error(r.reason); return r.state; };
/** Saves in every phase, played from one seed. */
function phases(): Record<string, GameState> {
  const shelf = game(5, { lint: 9000 });
  const table = step(shelf, { type: 'take', box: 'corporate' }, { type: 'clue', clue: 'lick' });
  const revealing = step(table, { type: 'open' });
  const loot1 = step(revealing, { type: 'revealDone' });
  const idea = game(5, { phase: 'idea', idea: { depth: 2, survives: Array(9).fill(true), status: 'choosing' } });
  let end = game(6, { lint: 5000, socksFound: 8998 });
  end = step(end, { type: 'take', box: 'corporate' }, { type: 'open' });
  const ending = step(end, { type: 'revealDone' });
  const gloves = step(ending, { type: 'endingDone' }, { type: 'startGloves' }, { type: 'take', box: 'soggy' });
  return { shelf, table, revealing, loot: loot1, idea, rightInTray: end, ending, gloves };
}

describe('saves', () => {
  it('survive a reload in every phase, and the future does not change', () => {
    for (const [name, s] of Object.entries(phases())) {
      expect(load(s), name).toEqual(s);
      const play = (from: GameState, reload: boolean) => {
        let x = from;
        const log: string[] = [];
        for (let i = 0; i < 40; i++) {
          const r = run(x);
          const a: Action = r.phase === 'shelf' ? { type: 'take', box: 'soggy' } : r.phase === 'table' ? { type: 'open' } : r.phase === 'ending' ? { type: 'endingDone' }
            : r.phase === 'idea' ? (r.idea!.status === 'choosing' ? { type: 'ideaDeeper' } : { type: 'ideaDone' })
              : r.revealing ? { type: 'revealDone' } : { type: 'settle', sell: r.tray.map((l) => l.uid) };
          const out = reduce(x, a);
          log.push(JSON.stringify(out.events));
          x = reload ? load(out.state) : out.state;
        }
        return log;
      };
      expect(play(s, true), name).toEqual(play(s, false));
    }
  });

  it('save codes round trip and notice missing pieces', () => {
    const s = phases().table!;
    const code = exportCode(s);
    expect(importCode(`here you go:\n${code.replace(/(.{60})/g, '$1\n')}\n`)).toEqual({ ok: true, state: s });
    expect(importCode(serialise(s))).toEqual({ ok: true, state: s });
    for (const bad of [code.slice(0, -9), code.replace('A', 'B'), '', 'hello', 'MOSTLYSOCKS.!!.0000000', null as unknown as string]) expect(importCode(bad).ok).toBe(false);
  });

  it('moves a version 0 save up', () => {
    const { runs, popupAt: _p, redeemed: _r, run: _run, ...rest } = game(1, { lint: 77 });
    const r = parseSave(JSON.stringify({ ...rest, version: 0, game: runs.socks }));
    expect(r).toMatchObject({ ok: true, state: { version: SAVE_VERSION, popupAt: 0, redeemed: [], run: 'socks', runs: { socks: { lint: 77 }, gloves: null } } });
    expect(parseSave(JSON.stringify({ ...newGame(1, 0), version: SAVE_VERSION + 1 }))).toMatchObject({ ok: false, reason: expect.stringContaining('newer') });
  });

  it('gives a save from before presents an empty list, and drops made-up ones', () => {
    const { keepsakes: _, ...old } = game(1);
    expect(parseSave(JSON.stringify(old))).toMatchObject({ ok: true, state: { keepsakes: [] } });
    expect(parseSave(JSON.stringify({ ...old, keepsakes: ['night-light', 'yacht', 'night-light'] }))).toMatchObject({ ok: true, state: { keepsakes: ['night-light'] } });
    expect(parseSave(JSON.stringify({ ...old, keepsakes: 'lots' })).ok).toBe(false);
  });

  it('repairs only harmless things', () => {
    const s = JSON.parse(serialise(game(1, { shelf: [loot('wet-bread')] })));
    s.settings = { music: 99, motion: 'sideways', muted: 'yes', extra: 1 };
    s.achievements = ['made-up']; s.upgrades = ['lamp', 'lamp', 'yacht']; s.nextUid = 1; delete s.stats.pokes; s.junk = 'x';
    const r = parseSave(JSON.stringify(s));
    if (!r.ok) throw new Error(r.reason);
    expect(r.state.settings).toMatchObject({ music: 1, motion: 'system', muted: false });
    expect(r.state.upgrades).toEqual(['lamp']);
    expect(r.state.achievements).toEqual([]);
    expect(r.state.nextUid).toBeGreaterThan(1e6);
    expect(r.state.album['wet-bread']).toBe(1);
    expect(r.state.stats.pokes).toBe(0);
    expect('junk' in r.state).toBe(false);
  });

  it('takes extreme but legal saves, and what they turn into still opens', () => {
    const s = JSON.parse(serialise(game(1, { shelf: [loot('wet-bread')] })));
    s.runs.socks.lint = 2 ** 53 - 1; s.stats.lintEarned = 2 ** 53 - 1; s.stats.found.sock = 2 ** 53 - 1; s.runs.socks.shelf[0].uid = 2 ** 53 - 2;
    s.daily = { date: '9999-12-31', picked: [1], done: false };
    const r = parseSave(JSON.stringify(s)); if (!r.ok) throw new Error(r.reason);
    expect(r.state.daily).toBeNull(); expect(r.state.runs.socks.lint).toBe(1e14); expect(r.state.nextUid).toBe(2);
    let x = r.state;
    for (let i = 0; i < 5; i++) x = load(step(x, { type: 'take', box: 'soggy' }, { type: 'open' }, { type: 'settle', sell: [] }));
    expect(run(x).shelf.length).toBeGreaterThan(1);
  });
  it('forgets a daily from the far future, but not one from another time zone', () => {
    const at = (date: string) => parseSave(serialise({ ...game(1), daily: { date, picked: [2], done: false } }), Date.UTC(2026, 2, 1));
    expect(at('2026-03-02')).toMatchObject({ ok: true, state: { daily: { date: '2026-03-02' } } });
    expect(at('2026-03-09')).toMatchObject({ ok: true, state: { daily: null } });
  });

  it('refuses nonsense, politely', () => {
    const p = phases();
    const change = (from: GameState, path: string, value: unknown) => {
      const s = JSON.parse(serialise(from));
      const keys = path.split('.');
      let o = s;
      for (const k of keys.slice(0, -1)) o = o[k];
      o[keys.at(-1)!] = value;
      return JSON.stringify(s);
    };
    const shelfItem = { uid: 5, item: 'wet-bread', mult: 1 };
    const bad: [GameState, string, unknown][] = [
      [p.shelf!, 'runs.socks.lint', -1], [p.shelf!, 'runs.socks.lint', null], [p.shelf!, 'runs.socks.lint', '5'], [p.shelf!, 'runs.socks.lint', 1.5], [p.shelf!, 'runs.socks.lint', 1e300],
      [p.shelf!, 'rng', [1, 2, 3]], [p.shelf!, 'rng', [1, 2, 3, -4]], [p.shelf!, 'runs', []], [p.shelf!, 'run', 'gloves'], [p.shelf!, 'album', { yacht: 1 }], [p.shelf!, 'album', []],
      [p.shelf!, 'runs.socks.shelf', [{ ...shelfItem, item: 'yacht' }]], [p.shelf!, 'runs.socks.shelf', [{ ...shelfItem, item: '__proto__' }]], [p.shelf!, 'runs.socks.shelf', [{ ...shelfItem, item: 'right-sock' }]],
      [p.shelf!, 'runs.socks.shelf', [shelfItem, shelfItem]], [p.shelf!, 'runs.socks.shelf', [{ ...shelfItem, mult: 1e9 }]], [p.shelf!, 'runs.socks.shelf', [{ ...shelfItem, gift: true }]],
      [p.shelf!, 'runs.socks.shelf', Array.from({ length: 5001 }, (_, i) => ({ ...shelfItem, uid: i + 1 }))], [p.shelf!, 'runs.socks.phase', 'loot'], [p.shelf!, 'runs.socks.phase', 'ending'],
      [p.shelf!, 'daily', { date: '2026-13-01', picked: [], done: false }], [p.shelf!, 'season.level', 51], [p.shelf!, 'stats.pokes', 'many'], [p.shelf!, 'redeemed', Array(20_001).fill('a')],
      [p.table!, 'runs.socks.box.right', true], [p.table!, 'runs.socks.box.items', []], [p.table!, 'runs.socks.box.offer', 1e6], [p.table!, 'runs.socks.box.lickIndex', 40], [p.table!, 'runs.socks.box', null],
      [p.loot!, 'runs.socks.tray', []], [p.idea!, 'runs.socks.idea.depth', 11], [p.idea!, 'runs.socks.idea.survives', [true]], [p.table!, 'runs.socks.box.type', 'constructor'],
    ];
    for (const [s, path, value] of bad) {
      const r = parseSave(change(s, path, value));
      expect(r.ok, `${path} = ${JSON.stringify(value)?.slice(0, 60)}`).toBe(false);
    }
    const polluted = serialise(p.shelf!).replace('"album":{', '"album":{"__proto__":{"polluted":1},');
    expect(parseSave(polluted).ok).toBe(false);
    expect(({} as { polluted?: number }).polluted).toBeUndefined();
    for (const t of ['', 'null', '[]', '7', '"x"', '{', '{}', '{"version":"1"}', '{"version":-1}', '{"version":1}', '{"version":0}', '['.repeat(200_000), 'x'.repeat(4_000_001), undefined as unknown as string]) {
      expect(parseSave(t).ok).toBe(false);
    }
  });
});
