import { CREDITS } from '../../content';
import { Dennis, ItemArt, Raccoon, Rays, type DennisSkin } from '../../art';
import { go } from '../../app/store';
import { Button, Tag } from '../kit';
import './Credits.css';

const CAST: [DennisSkin, string][] = [['soggy', 'Soggy Dennis'], ['nice', 'Suspiciously Nice Dennis'], ['gamer', 'Gamer Dennis'], ['corporate', 'Corporate Dennis'], ['idea', 'The Idea of Dennis']];
const NOTICES: [string, string][] = [
  ['Titan One', 'Rodrigo Fuenzalida. SIL Open Font License 1.1'],
  ['Nunito', 'The Nunito Project Authors. SIL Open Font License 1.1'],
  ['Preact and Preact Signals', 'Jason Miller and the Preact team. MIT License'],
];
export function CreditsScreen() {
  return (
    <div class="scroll creds">
      <div class="creds-top"><Rays colour="#ff4f9a" colour2="#ff79b1" cy={100} /><h1>Credits</h1>
        <ul class="creds-cast">{CAST.map(([k, name]) => <li key={k}><Dennis skin={k} mood={k === 'soggy' ? 'meh' : k === 'corporate' ? 'suspicious' : 'happy'} open={k === 'gamer'} /><b>{name}</b></li>)}<li class="creds-coon"><Raccoon mood="smug" /><b>Management</b></li></ul>
      </div>
      <div class="wrap">
        <div class="creds-list">{CREDITS.map((c) => <section key={c.title}><h2>{c.title}</h2>{c.lines.map((l) => <p key={l}>{l}</p>)}</section>)}</div>
        <div class="creds-row" aria-hidden="true">{['wet-bread', 'plain-left', 'pigeon-law', 'argyle-left', 'signed-potato'].map((id) => <ItemArt key={id} id={id} />)}</div>
        <section class="creds-notes"><h2>Notices</h2>
          <dl>{NOTICES.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <p>All pictures, music, sounds and words were made for this game. The full licence texts are in the NOTICES file that comes with it.</p>
          <p><Tag tilt={-1} colour="var(--yellow)">Version {__APP_VERSION__}</Tag></p>
        </section>
        <p class="creds-back"><Button tone="lime" big onClick={() => go('play')}>Back to the boxes</Button></p>
      </div>
    </div>
  );
}
