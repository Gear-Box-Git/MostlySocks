/** Trouble with the save, in plain words, with every way out of it. Draws nothing when there is none. */
import { useState } from 'preact/hooks';
import { boxesOpened, exportCode } from '../core';
import { backup, game, notSaving, saveProblem, writesHeld, type KeptSave } from '../app/store';
import { Button, Modal, announce, cx, fmt } from './kit';
import { copyText, saveFile } from './share';

/**
 * `title`: only what matters now. `settings`: also any old save that is simply being kept.
 * Everything in it is a real button, none of them lime: the screen's own main button stays the main one.
 */
export function SaveNotice({ place }: { place: 'title' | 'settings' }) {
  const [said, setSaid] = useState(''); const [ask, setAsk] = useState<{ k: KeptSave; what: 'use' | 'drop' } | null>(null);
  const held = writesHeld.value; const why = saveProblem.value; const stuck = notSaving.value;
  const kept = backup.list.value.filter((k) => place === 'settings' || held || k.opens || (why && !stuck));
  // On the title one old save is enough to deal with at a time.
  const list = place === 'title' ? kept.slice(0, 1) : kept;
  if (!why && !stuck && !list.length) return null;

  const copy = async (text: string) => { const t = (await copyText(text)) ? 'Copied. Paste it somewhere safe.' : 'Your browser won’t copy it. Save it as a file instead.'; setSaid(t); announce(t); };
  const file = (text: string) => { saveFile(new Blob([text], { type: 'text/plain' }), `mostly-socks-old-save-${new Date().toISOString().slice(0, 10)}.txt`); setSaid('Saved with your downloads.'); };
  const sum = (k: KeptSave) => (k.opens ? `${fmt(boxesOpened(k.opens))} boxes opened` : `${fmt(Math.max(1, Math.round(k.text.length / 1000)))} kB of it`);
  const first = list[0];
  const act = (k: KeptSave, what: 'use' | 'drop') => {
    const ok = backup[what](k); setAsk(null);
    const t = what === 'drop' ? (ok ? 'Gone.' : 'Your browser wouldn’t let go of it.')
      : ok ? 'That’s your save now.' : 'There’s no room to keep both, so nothing has changed. Copy the old save, then bring it back in Settings. That puts it in place of the one you have now.';
    setSaid(ok ? '' : t); announce(t);
  };
  return (
    <div class={cx('savenote', `savenote-${place}`)} role="alert">
      <b>{held ? 'Nothing is being saved yet' : stuck ? 'Your game isn’t being saved' : why ? 'Your save would not open' : first?.opens ? 'Your old save opens again' : 'An old save is being kept'}</b>
      <span>{held ? `${why ?? 'Your save would not open.'} It is still here, untouched, and there’s no room for a second copy. Take a copy, then start saving over it.`
        : stuck ? why
          : why ? `${why} A copy is kept in this browser. Nothing was thrown away.`
            : first?.opens ? 'This version of the game can read it.' : 'It would not open last time. It stays until you say otherwise.'}</span>
      {stuck && !held && <span class="savenote-row"><Button onClick={() => copy(exportCode(game.value))}>Copy save code</Button><Button onClick={() => { backup.retry(); if (!notSaving.value) announce('Saving works again.'); else setSaid('Still no luck.'); }}>Try again</Button></span>}
      {list.map((k) => (
        <span class="savenote-row" key={k.key}>
          {place === 'settings' && list.length > 1 && <em>{sum(k)}</em>}
          <Button onClick={() => copy(k.text)}>Copy old save</Button>
          <Button onClick={() => file(k.text)}>Save as a file</Button>
          {k.opens && <Button onClick={() => setAsk({ k, what: 'use' })}>Play old save</Button>}
          {(held || place === 'settings') && <Button onClick={() => setAsk({ k, what: 'drop' })}>{k.opens || !held ? 'Throw it out' : 'Start saving here'}</Button>}
        </span>
      ))}
      {said && <span role="status">{said}</span>}
      {ask && (
        <Modal title={ask.what === 'use' ? 'Play the old save?' : 'Let the old save go?'} onClose={() => setAsk(null)}>
          <p>{ask.what === 'use' ? `It has ${sum(ask.k)}. ${boxesOpened(game.value) ? 'The game you have now is kept in its place, so you can swap back.' : ''}` : 'It can’t be opened here, but a copy might open somewhere else. Once it’s gone, it’s gone.'}</p>
          <p class="savenote-row"><Button data-autofocus onClick={() => setAsk(null)}>Leave it</Button>
            <Button tone={ask.what === 'use' ? 'lime' : 'red'} onClick={() => act(ask.k, ask.what)}>{ask.what === 'use' ? 'Play it' : 'Let it go'}</Button></p>
        </Modal>
      )}
    </div>
  );
}
