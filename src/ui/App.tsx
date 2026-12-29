import type { FunctionComponent } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { run } from '../core';
import { Icon, LintIcon, type IconName } from '../art';
import { audio } from '../audio';
import type { MusicScene } from '../audio/names';
import { dropToast, game, go, hud, otherTab, popup, say, screen, toasts, type Screen } from '../app/store';
import { Button, Modal, cx, short, useLayout, useReducedMotion } from './kit';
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

/** New systems appear one at a time, as the player has a use for them. Settings and odds are always there. */
export function unlocked(s: Screen) {
  const g = game.value; const boxes = Object.values(g.stats.opened).reduce((a, b) => a + b, 0);
  if (s === 'album') return boxes >= 2;
  if (s === 'room') return boxes >= 4;
  if (s === 'machine') return g.stats.trades > 0 || run(g).shelf.length >= 10 || boxes >= 25;
  if (s === 'season') return boxes >= 10;
  if (s === 'daily' || s === 'gifts') return boxes >= 15;
  return true;
}

function Hud() {
  const h = hud.value;
  return (
    <header class="hud">
      <div class="hud-chip hud-lint"><LintIcon /><span><span class="sr">Lint: </span>{short(h.lint)}</span></div>
      <button class="hud-chip" type="button" onClick={() => { audio.sfx('tap'); go('odds'); }}>
        <span><small>{game.value.run === 'gloves' ? 'Right glove' : 'Right sock'}</small>{h.rightFound ? 'Found' : `1 in ${short(h.oneIn)}`}</span>
      </button>
      <button class="hud-chip" type="button" onClick={() => { audio.sfx('tap'); go('odds'); }}>
        <span><small>Pity</small>{h.pityBoxes ? 'Box ready' : `${h.pity} of ${h.pityLimit}`}</span>
      </button>
      <span class="grow" />
      <button class="hud-chip" type="button" aria-label="Settings" onClick={() => { audio.sfx('tap'); go('settings'); }}><Icon name="settings" /></button>
    </header>
  );
}

const PHONE_NAV: Screen[] = ['play', 'album', 'room', 'machine'];
const MORE: Screen[] = ['season', 'daily', 'gifts', 'stats', 'odds', 'settings', 'credits', 'title'];
function Nav({ desktop }: { desktop: boolean }) {
  const [more, setMore] = useState(false);
  const list = (desktop ? ([...PHONE_NAV, 'season', 'daily', 'gifts', 'stats', 'odds', 'credits'] as Screen[]) : PHONE_NAV).filter(unlocked);
  const item = (s: Screen) => (
    <button type="button" key={s} aria-current={screen.value === s ? 'page' : undefined} onClick={() => { audio.sfx('tap'); go(s); }}>
      {ICONS[s] && <Icon name={ICONS[s]!} />}{NAMES[s]}
    </button>
  );
  return (
    <nav class="nav" aria-label="Places">
      {list.map(item)}
      {!desktop && <button type="button" aria-haspopup="dialog" onClick={() => { audio.sfx('tap'); setMore(true); }}><Icon name="home" />More</button>}
      {more && (
        <Modal title="Everything else" onClose={() => setMore(false)}>
          <div class="more-grid">
            {MORE.filter(unlocked).map((s) => <Button key={s} onClick={() => { setMore(false); go(s); }}>{NAMES[s]}</Button>)}
          </div>
          <p style={{ marginTop: '14px', textAlign: 'center' }}><Button tone="ink" onClick={() => setMore(false)}>Back</Button></p>
        </Modal>
      )}
    </nav>
  );
}

function Toasts() {
  const list = toasts.value;
  useEffect(() => {
    const first = list[0]; if (!first) return;
    audio.sfx(first.kind === 'set' ? 'setDone' : first.kind === 'level' ? 'level' : first.kind === 'pity' ? 'pity' : 'achievement');
    const t = setTimeout(() => dropToast(first.id), 5000); return () => clearTimeout(t);
  }, [list[0]?.id]);
  return (
    <div class="toasts" role="status" aria-live="polite">
      {list.slice(0, 1).map((t) => <button type="button" class={cx('toast', `toast-${t.kind}`)} key={t.id} onClick={() => dropToast(t.id)}><b>{t.title}</b><span>{t.text}</span></button>)}
    </div>
  );
}

export function App() {
  const layout = useLayout(); const reduced = useReducedMotion();
  const s = game.value; const r = run(s); const where = screen.value;
  const ending = where === 'play' && r.phase === 'ending';
  useEffect(() => {
    const c = document.documentElement.classList;
    c.toggle('reduced-motion', reduced); c.toggle('full-motion', s.settings.motion === 'full');
    c.toggle('large-text', s.settings.textSize === 'large'); c.toggle('high-contrast', s.settings.highContrast);
  }, [reduced, s.settings]);
  useEffect(() => {
    if (ending) return; // the ending conducts its own music
    const idle: MusicScene = s.run === 'gloves' ? 'gloves' : 'shelf';
    const byPhase: Record<string, MusicScene> = { shelf: r.pityBoxes ? 'pity' : idle, table: 'table', loot: r.revealing ? 'reel' : idle, idea: 'idea' };
    audio.music(where === 'play' ? byPhase[r.phase] ?? idle : MUSIC[where] ?? idle);
  }, [where, r.phase, r.revealing, r.pityBoxes, s.run, ending]);
  const Body = where === 'title' ? TitleScreen : where === 'play' ? PHASES[r.phase]! : SCREENS[where]!;
  const chrome = where !== 'title' && !ending;
  return (
    <div class={cx('app', layout)}>
      {chrome ? <Hud /> : <span />}
      {chrome && layout === 'desktop' && <Nav desktop />}
      <main class="stage" style={chrome ? undefined : { gridColumn: '1/-1', gridRow: '1/-1' }} aria-label={where === 'play' ? undefined : NAMES[where]}>
        <Body key={where === 'play' ? r.phase : where} />
      </main>
      {chrome && layout === 'phone' && <Nav desktop={false} />}
      <Toasts />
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
