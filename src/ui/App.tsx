import type { FunctionComponent } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { roomReady, run } from '../core';
import { Icon, LintIcon, type IconName } from '../art';
import { audio } from '../audio';
import type { MusicScene } from '../audio/names';
import { dropToast, game, go, hud, isNew, lockedBy, notSaving, otherTab, popup, say, screen, tell, toasts, unlocked, writesHeld, type Screen } from '../app/store';
import { Button, Modal, cx, noRepeat, short, useLayout, useReducedMotion } from './kit';
import { TitleScreen } from './screens/Title';
import { ShelfScreen } from './screens/Shelf';
import { TableScreen } from './screens/Table';
import { RevealScreen } from './screens/Reveal';
import { IdeaScreen } from './screens/Idea';
import { EndingScreen } from './screens/Ending';
import { AlbumScreen } from './screens/Album';
import { RoomScreen } from './screens/Room';
import { MachineScreen } from './screens/Machine';
import { SeasonScreen } from './screens/Season';
import { DailyScreen } from './screens/Daily';
import { GiftsScreen } from './screens/Gifts';
import { StatsScreen } from './screens/Stats';
import { OddsScreen } from './screens/Odds';
import { SettingsScreen } from './screens/Settings';
import { CreditsScreen } from './screens/Credits';
import { ShopPopupDialog } from './screens/Popup';

const PHASES: Record<string, FunctionComponent> = { shelf: ShelfScreen, table: TableScreen, loot: RevealScreen, idea: IdeaScreen, ending: EndingScreen };
const SCREENS: Partial<Record<Screen, FunctionComponent>> = {
  album: AlbumScreen, room: RoomScreen, machine: MachineScreen, season: SeasonScreen, daily: DailyScreen, gifts: GiftsScreen,
  stats: StatsScreen, odds: OddsScreen, settings: SettingsScreen, credits: CreditsScreen,
};
const NAMES: Record<Screen, string> = {
  title: 'Title', play: 'Boxes', album: 'Album', room: 'Room', machine: 'Machine', season: 'Season', daily: 'Daily Dennis',
  gifts: 'Gifts', stats: 'Stats', odds: 'Odds', settings: 'Settings', credits: 'Credits',
};
const ICONS: Record<string, IconName> = {
  play: 'shelf', album: 'album', room: 'upgrades', machine: 'machine', season: 'season', daily: 'daily', gifts: 'gift', stats: 'stats', odds: 'odds',
  settings: 'settings', credits: 'credits',
} as Record<string, IconName>;
const MUSIC: Partial<Record<Screen, MusicScene>> = { title: 'title', machine: 'machine', season: 'season', credits: 'credits' };

export { SaveNotice } from './SaveNotice';
export { unlocked };

function Hud() {
  const h = hud.value; const lost = notSaving.value || writesHeld.value;
  const to = (s: Screen) => () => { audio.sfx('tap'); go(s); };
  return (
    <header class="hud">
      <div class="hud-chip hud-lint"><LintIcon /><span><span class="sr">Lint: </span>{short(h.lint)}</span></div>
      <div class="hud-rest">
        <button class="hud-chip" type="button" onClick={to('odds')}>
          <span><small>{game.value.run === 'gloves' ? 'Right glove' : 'Right sock'}</small>{h.rightFound ? 'Found' : h.oneIn === 1 ? 'Certain' : `1 in ${short(h.oneIn)}`}</span>
        </button>
        <button class="hud-chip" type="button" onClick={to('odds')}>
          <span><small>Pity</small>{h.pityBoxes ? 'Box ready' : `${h.pity} of ${h.pityLimit}`}</span>
        </button>
        <Strip />
        {lost && <button class="hud-chip hud-lost" type="button" onClick={to('settings')}>Not saved</button>}
        <button class="hud-chip" type="button" aria-label="Settings" onClick={to('settings')}><Icon name="settings" /></button>
      </div>
    </header>
  );
}

const PHONE_NAV: Screen[] = ['play', 'album', 'room', 'machine'];
const MORE: Screen[] = ['season', 'daily', 'gifts', 'stats', 'odds', 'settings', 'credits', 'title'];
/** Every place has its slot from the first box. The ones that aren't open yet are dimmed and say what opens them. */
function Nav({ desktop }: { desktop: boolean }) {
  const [more, setMore] = useState(false); const where = screen.value;
  const list = desktop ? ([...PHONE_NAV, 'season', 'daily', 'gifts', 'stats', 'odds', 'credits'] as Screen[]) : PHONE_NAV;
  const item = (s: Screen) => {
    const shut = lockedBy(s); const news = isNew(s) ? 'New' : s === 'room' && !shut && where !== 'room' && roomReady(game.value) ? 'You can afford something' : undefined;
    return (
      <button type="button" key={s} class={cx(shut && 'is-shut')} aria-current={where === s ? 'page' : undefined} aria-disabled={shut ? true : undefined} aria-description={shut?.needs ?? news}
        onClick={() => { if (shut) { audio.sfx('refuse'); tell(`${shut.name} isn’t open yet`, shut.needs); return; } audio.sfx('tap'); go(s); }}>
        {ICONS[s] && <Icon name={shut ? 'lock' : ICONS[s]!} />}{NAMES[s]}{news && <i class="nav-dot" />}
      </button>
    );
  };
  return (
    <nav class="nav" aria-label="Places">
      {list.map(item)}
      {!desktop && <button type="button" aria-haspopup="dialog" aria-current={MORE.includes(where) ? 'true' : undefined} aria-description={MORE.some(isNew) ? 'Something new' : undefined} onClick={() => { audio.sfx('tap'); setMore(true); }}><Icon name="home" />More{MORE.some(isNew) && <i class="nav-dot" />}</button>}
      {more && (
        <Modal title="Everything else" onClose={() => setMore(false)}>
          <div class="more-grid">
            {MORE.map((s) => <Button key={s} why={lockedBy(s)?.needs} onClick={() => { setMore(false); go(s); }}>{NAMES[s]}{isNew(s) && <i class="nav-dot" />}</Button>)}
          </div>
          <p style={{ marginTop: '14px', textAlign: 'center' }}><Button tone="ink" onClick={() => setMore(false)}>Back</Button></p>
        </Modal>
      )}
    </nav>
  );
}

/** News, one at a time, inside the bar at the top: it never covers a title, a bubble or a result. */
function Strip() {
  const t = toasts.value[0];
  useEffect(() => {
    if (!t) return;
    if (t.kind !== 'info') audio.sfx(t.kind === 'set' ? 'setDone' : t.kind === 'level' ? 'level' : t.kind === 'pity' ? 'pity' : 'achievement');
    const x = setTimeout(() => dropToast(t.id), t.kind === 'odds' ? 3800 : 2500 + Math.max(0, t.text.length - 40) * 40); return () => clearTimeout(x);
  }, [t?.id]);
  const [was, now] = t?.kind === 'odds' ? t.text.split(' → ') : [];
  return (
    <div class="strip" role="status">
      {t && <button type="button" key={t.id} class={`strip-${t.kind}`} onClick={() => dropToast(t.id)}><b>{t.title}</b>
        {now ? <span><span class="sr">From {was} to {now}</span><span aria-hidden="true">1 in <s>{was?.slice(5)}</s> → <strong>{now.slice(5)}</strong></span></span> : <span>{t.text}</span>}</button>}
    </div>
  );
}

/** When the control that had the focus is gone, the new screen's heading gets it, so nobody is dropped at the top of the page. */
function useFocusKept(where: Screen, phase: string, layout: string) {
  const first = useRef(true); const inNav = useRef(false);
  useEffect(() => { const f = (e: FocusEvent) => { inNav.current = !!(e.target as HTMLElement).closest('.nav'); }; addEventListener('focusin', f); return () => removeEventListener('focusin', f); }, []);
  const lost = () => (!document.activeElement || document.activeElement === document.body) && !document.querySelector('[role=dialog]');
  // Reveals and the ending place the focus themselves, when their moment comes.
  const at = where !== 'play' ? where : phase === 'loot' || phase === 'ending' ? '' : phase;
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    document.querySelector('.app')?.scrollTo(0, 0); // only scrolls when there is very little height
    if (!at) return;
    const t = setTimeout(() => {
      if (!lost()) return;
      const to = document.querySelector<HTMLElement>('main h1') ?? document.querySelector<HTMLElement>('main')!;
      to.tabIndex = -1; to.focus({ preventScroll: true });
    }, 90);
    return () => clearTimeout(t);
  }, [at]);
  useEffect(() => { if (inNav.current && lost()) document.querySelector<HTMLElement>('.nav [aria-current]')?.focus(); }, [layout]);
}

export function App() {
  const layout = useLayout(); const reduced = useReducedMotion();
  const s = game.value; const r = run(s); const where = screen.value;
  const ending = where === 'play' && r.phase === 'ending';
  useFocusKept(where, r.phase, layout);
  useEffect(() => {
    const c = document.documentElement.classList;
    c.toggle('reduced-motion', reduced); c.toggle('full-motion', s.settings.motion === 'full');
    c.toggle('run-gloves', s.run === 'gloves'); c.toggle('large-text', s.settings.textSize === 'large'); c.toggle('high-contrast', s.settings.highContrast);
  }, [reduced, s.settings, s.run]);
  useEffect(() => {
    if (ending) return; // the ending conducts its own music
    const idle: MusicScene = s.run === 'gloves' ? 'gloves' : 'shelf';
    const byPhase: Record<string, MusicScene> = { shelf: r.pityBoxes ? 'pity' : idle, table: 'table', loot: r.revealing ? 'reel' : idle, idea: 'idea' };
    audio.music(where === 'play' ? byPhase[r.phase] ?? idle : MUSIC[where] ?? idle);
  }, [where, r.phase, r.revealing, r.pityBoxes, s.run, ending]);
  // Every button in the game, not only the shared one.
  useEffect(() => { addEventListener('keydown', noRepeat, true); return () => removeEventListener('keydown', noRepeat, true); }, []);
  const Body = where === 'title' ? TitleScreen : where === 'play' ? PHASES[r.phase]! : SCREENS[where]!;
  const chrome = where !== 'title' && !ending;
  return (
    <div class={cx('app', layout)}>
      {chrome ? <Hud /> : <span />}
      {chrome && layout === 'desktop' && <Nav desktop />}
      <main class="stage" tabIndex={-1} style={chrome ? undefined : { gridColumn: '1/-1', gridRow: '1/-1' }} aria-label={where === 'play' ? undefined : NAMES[where]}>
        <Body key={where === 'play' ? r.phase : where} />
      </main>
      {chrome && layout === 'phone' && <Nav desktop={false} />}
      <div class="sr" aria-live="polite">{say.value ? `${say.value.who === 'dennis' ? 'Dennis' : 'Raccoon'}: ${say.value.text}` : ''}</div>
      <div class="sr" id="announce" aria-live="assertive" />
      {popup.value && where === 'play' && r.phase === 'shelf' && <ShopPopupDialog key={popup.value.id} popup={popup.value} />}
      {otherTab.value && (
        <Modal title="Dennis is in two places">
          <p>The game is open in another tab, and that one is saving. This tab has stopped, so nothing gets lost.</p>
          <p style={{ marginTop: '14px' }}><Button tone="lime" onClick={() => location.reload()}>Play here instead</Button></p>
        </Modal>
      )}
    </div>
  );
}
