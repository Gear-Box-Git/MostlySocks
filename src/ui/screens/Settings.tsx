/** Settings, the save, and the way between the two runs. */
import type { ComponentChildren } from 'preact';
import { useMemo, useRef, useState } from 'preact/hooks';
import { boxesOpened, exportCode, importCode, run, type GameState, type Settings } from '../../core';
import { Dennis, Icon } from '../../art';
import { audio } from '../../audio';
import { dispatch, eraseGame, game, go, line, refused, replaceGame, writesHeld } from '../../app/store';
import { Button, Modal, announce, fmt } from '../kit';
import { SaveNotice } from '../SaveNotice';
import { copyText, saveFile } from '../share';
import './Settings.css';

const set = (patch: Partial<Settings>) => { dispatch({ type: 'settings', patch }); };
const OFFLINE = 'https://github.com/gear-box-git/mostlysocks/releases/latest';

function Volume({ k, label, test }: { k: 'music' | 'sfx' | 'voice'; label: string; test?: () => void }) {
  const v = Math.round(game.value.settings[k] * 100);
  return (
    <div class="set-row"><label for={`set-${k}`}>{label}</label>
      <input id={`set-${k}`} type="range" min={0} max={100} step={5} value={v} aria-valuetext={`${v}%`} style={{ '--v': `${v}%` }} onInput={(e) => set({ [k]: Number(e.currentTarget.value) / 100 })} onChange={() => test?.()} />
      <output for={`set-${k}`}>{v}%</output></div>
  );
}
function Switch({ k, label, note, flip }: { k: 'muted' | 'subtitles' | 'quickReveals' | 'popups' | 'highContrast' | 'letterKeys'; label: string; note?: string; flip?: boolean }) {
  const on = game.value.settings[k] !== !!flip;
  return (
    <button type="button" class="set-switch" role="switch" aria-checked={on} onClick={() => { set({ [k]: !game.value.settings[k] }); audio.sfx('tap'); }}>
      <span><b>{label}</b>{note && <small>{note}</small>}</span><i aria-hidden="true"><em>{on ? 'On' : 'Off'}</em></i>
    </button>
  );
}
function Choice<K extends 'motion' | 'textSize'>({ k, label, of }: { k: K; label: string; of: [Settings[K], string][] }) {
  return (
    <fieldset class="set-choice"><legend>{label}</legend><div>
      {of.map(([v, name]) => <label key={v}><input type="radio" name={`set-${k}`} checked={game.value.settings[k] === v} onChange={() => { set({ [k]: v }); audio.sfx('tap'); }} /><span>{name}</span></label>)}
    </div></fieldset>
  );
}
const Sect = ({ title, children }: { title: string; children: ComponentChildren }) => <section class="panel"><h2>{title}</h2>{children}</section>;

export function SettingsScreen() {
  const s = game.value;
  return (
    <div class="scroll set"><div class="wrap">
      <header><h1>Settings</h1><p>Nothing in here changes the odds.</p></header>
      <SaveNotice place="settings" />
      <div class="set-cols">
        <Sect title="Sound">
          <Switch k="muted" flip label="Sound" note="Everything, or nothing" />
          <Volume k="music" label="Music" />
          <Volume k="sfx" label="Noises" test={() => audio.sfx('take')} />
          <Volume k="voice" label="Mumbling" test={() => audio.mumble('Is this me? Is this how loud I am?', 'suspicious')} />
        </Sect>
        <Sect title="Seeing and reading">
          <Choice k="motion" label="Movement" of={[['system', 'As my device'], ['reduced', 'Less'], ['full', 'All of it']]} />
          <Choice k="textSize" label="Words" of={[['normal', 'Normal'], ['large', 'Large']]} />
          <Switch k="highContrast" label="Stronger colours" note="Darker backgrounds, clearer words" />
          <Switch k="subtitles" label="Dennis’s idle chat" note="The bubbles when nothing’s happening. The ones that matter always show" />
        </Sect>
        <Sect title="Opening boxes">
          <Switch k="quickReveals" label="Quick reveals" note="Straight to the result, every time" />
          <Switch k="popups" label="Shop pop-ups" note="LAST CHANCE EVER*, or never" />
        </Sect>
        {s.runs.socks.finished && <Runs s={s} />}
        <Save s={s} />
        <Sect title="Keyboard">
          <Switch k="letterKeys" label="Number keys" note="Off means one stray key, or a word said to your device, can’t do anything" />
          <dl class="set-keys">
            {[['Tab', 'Move between buttons'], ['Arrows', 'Browse boxes and cards'], ['Enter', 'Confirm'], ['Space', 'Hurry things along'], ['Escape', 'Skip, or close'], ['1 2 3', 'Shake, sniff, lick']].map(([k, v]) => <div key={k} class={k!.startsWith('1') && !s.settings.letterKeys ? 'set-off' : undefined}><dt><kbd>{k}</kbd></dt><dd>{v}</dd></div>)}
          </dl>
        </Sect>
        <Sect title="Take it with you">
          <p>The whole game fits in one file. Save it, open it in a browser, and it works with no internet at all. Bring your save across with a save code.</p>
          <a class="btn set-link" href={OFFLINE} target="_blank" rel="noopener noreferrer"><span class="btn-face"><Icon name="download" size={20} /> Download page (opens GitHub)</span></a>
        </Sect>
        <Erase />
      </div>
      <p class="set-foot"><Button onClick={() => go('credits')}>Credits</Button><Button onClick={() => go('title')}>Title screen</Button><span>Version {__APP_VERSION__}</span></p>
    </div></div>
  );
}

function Runs({ s }: { s: GameState }) {
  const gloves = s.run === 'gloves', has = !!s.runs.gloves, busy = run(s).phase !== 'shelf';
  const swap = () => {
    const e = has ? dispatch({ type: 'switchRun', run: gloves ? 'socks' : 'gloves' }) : dispatch({ type: 'startGloves' });
    if (refused(e)) { audio.sfx('refuse'); return; }
    announce(`Now playing Mostly ${gloves ? 'Socks' : 'Gloves'}.`); go('play'); line(gloves ? 'after-ending' : 'gloves');
  };
  return (
    <Sect title="Socks or gloves">
      <p>You’re in <b>Mostly {gloves ? 'Gloves' : 'Socks'}</b>. {has ? 'Each has its own lint and shelf. The album and the room are shared.' : 'Mostly Gloves is a shorter run with fresh lint and an empty shelf. Your socks stay put.'}</p>
      <Button tone="lime" onClick={swap} why={busy ? 'Finish the box you’re on first' : undefined}>{has ? `Swap to Mostly ${gloves ? 'Socks' : 'Gloves'}` : 'Start Mostly Gloves'}</Button>
    </Sect>
  );
}

const Sum = ({ s }: { s: GameState }) => <ul class="set-sum"><li><b>{fmt(boxesOpened(s))}</b> boxes opened</li><li><b>{fmt(run(s).lint)}</b> lint</li><li><b>{fmt(Object.keys(s.album).length)}</b> things in the album</li><li>Started {new Date(s.createdAt).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })}</li></ul>;

function Save({ s }: { s: GameState }) {
  const [out, setOut] = useState(''); const [text, setText] = useState(''); const [no, setNo] = useState('');
  const [found, setFound] = useState<GameState | null>(null); const [said, setSaid] = useState('');
  const field = useRef<HTMLTextAreaElement>(null);
  const file = () => { saveFile(new Blob([exportCode(game.value)], { type: 'text/plain' }), `mostly-socks-save-${new Date().toISOString().slice(0, 10)}.txt`); setSaid('Saved with your downloads.'); };
  const copy = async () => { const code = exportCode(game.value); const ok = await copyText(code); setOut(ok ? '' : code); setSaid(ok ? 'Copied. Keep it somewhere dry.' : 'Your browser won’t copy it for you. Here it is, to copy by hand.'); };
  const check = (t: string) => {
    const r = importCode(t);
    if (r.ok) { setNo(''); setFound(r.state); } else { setNo(`${r.reason} Your current save hasn’t been touched.`); audio.sfx('refuse'); field.current?.focus(); }
  };
  const use = (g: GameState) => {
    const kept = replaceGame(g); setFound(null); setText('');
    const t = kept ? 'Done. That’s your save now.'
      : writesHeld.value ? 'Loaded, but not saved yet: an old save is still in its place. Let that one go, at the top of this page, and this one will be kept.'
        : 'Loaded, but not saved: this browser isn’t keeping it. Hang on to your code.';
    setSaid(t); announce(t);
  };
  return (
    <Sect title="Your save">
      <p>The game saves itself, on this device only. A save code is a copy you can keep or move.</p>
      <div class="set-btns"><Button tone="lime" onClick={copy}>Copy save code</Button><Button onClick={file}>Save as a file</Button></div>
      <p role="status" class="set-said">{said}</p>
      {out && <textarea readOnly rows={4} value={out} aria-label="Your save code" onFocus={(e) => e.currentTarget.select()} />}
      <h3>Bring one back</h3>
      <label for="set-in">Paste a save code</label>
      <textarea id="set-in" ref={field} rows={3} value={text} spellcheck={false} autocapitalize="off" autocomplete="off" placeholder="MOSTLYSOCKS.…" aria-invalid={!!no} aria-describedby="set-no" onInput={(e) => { setText(e.currentTarget.value); setNo(''); }} />
      <p id="set-no" class="set-no" role="alert">{no}</p>
      <div class="set-btns">
        <Button onClick={() => check(text)}>Check this code</Button>
        <label class="btn set-file"><input type="file" accept=".txt,.json,text/plain,application/json" onChange={async (e) => { const el = e.currentTarget, f = el.files?.[0]; if (f) { if (f.size > 8e6) setNo('That file is far too big to be a save. Your current save hasn’t been touched.'); else check(await f.text()); } el.value = ''; }} /><span class="btn-face">Choose a file</span></label>
      </div>
      {found && (
        <Modal title="Use this save?" onClose={() => setFound(null)}>
          <div class="set-two"><div><h3>The one you’re bringing in</h3><Sum s={found} /></div><div><h3>The one it replaces</h3><Sum s={s} /></div></div>
          <p>The current one will be gone. If you might want it, go back and copy its code first.</p>
          <div class="set-btns"><Button data-autofocus onClick={() => setFound(null)}>Keep what I have</Button><Button tone="red" onClick={() => use(found)}>Replace it</Button></div>
        </Modal>
      )}
    </Sect>
  );
}

function Erase() {
  const [step, setStep] = useState(0); const mood = useMemo(() => (['meh', 'wow', 'tender'] as const), []);
  return (
    <Sect title="Start again">
      <p>Erases everything: boxes, album, room, the lot. Your settings stay.</p>
      <Button tone="red" onClick={() => setStep(1)}>Erase my save</Button>
      {step > 0 && (
        <Modal key={step} title={step === 1 ? 'Erase everything?' : 'Really, though?'} onClose={() => setStep(0)}>
          <div class="set-den"><Dennis mood={mood[step]} /></div>
          <p>{step === 1 ? `That’s ${fmt(boxesOpened(game.value))} boxes and everything that came out of them. There’s no getting it back, unless you’ve copied a save code.` : 'Last chance, and this one isn’t a joke. Dennis won’t remember you. He’ll be polite about it.'}</p>
          <div class="set-btns">
            <Button data-autofocus tone="lime" onClick={() => setStep(0)}>Keep my save</Button>
            {step === 1 ? <Button onClick={() => setStep(2)}>I’m sure</Button> : <Button tone="red" onClick={() => { const kept = eraseGame(); setStep(0); announce(kept ? 'Save erased.' : 'Started again, but the new game isn’t being saved yet.'); go('title'); }}>Erase it all</Button>}
          </div>
        </Modal>
      )}
    </Sect>
  );
}
