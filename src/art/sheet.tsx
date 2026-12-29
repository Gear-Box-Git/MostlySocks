// Dev only: every picture on one page. Open /src/art/sheet.html?p=dennis on the Vite dev server. Never imported by the game.
import '@fontsource/titan-one';
import { render, type ComponentChildren } from 'preact';
import type { DennisMood } from '../core/types';
import { ITEMS, GLOVES } from '../content/items';
import { STICKERS } from '../content/season';
import { Burst, C, ConfettiPiece, Dennis, Hand, Icon, ICON_NAMES, ItemArt, LidLight, LintIcon, Logo, Raccoon, Rays, RegretMachine, Room, ROOM_OBJECTS, SpeechTail, Sticker, Tongue, type DennisSkin } from './index';

const q = new URLSearchParams(location.search), page = q.get('p') ?? 'dennis';
if (!q.has('move')) document.documentElement.classList.add('reduced-motion');
const SKINS: DennisSkin[] = ['soggy', 'nice', 'gamer', 'corporate', 'idea', 'pity', 'tiny'];
const MOODS: DennisMood[] = ['meh', 'happy', 'grin', 'wow', 'sulk', 'burp', 'suspicious', 'sleepy', 'tender'];
const Card = ({ id, w = 130, lam }: { id: string; w?: number; lam?: boolean }) => <div style={{ width: `${w}px`, background: C.cream, borderRadius: '10px', paddingBottom: '4px', font: '11px Titan One', textAlign: 'center', color: C.ink }}><ItemArt id={id} size={w} laminated={lam} />{id}</div>;
const Grid = ({ children, bg = C.yellow }: { children: ComponentChildren; bg?: string }) => <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', padding: '10px', background: bg, alignItems: 'end' }}>{children}</div>;

const PAGES: Record<string, () => ComponentChildren> = {
  dennis: () => <>{(['#ffdd1f', '#5b7ba8'] as const).map((bg) => <Grid key={bg} bg={bg}>{SKINS.map((s) => <Dennis key={s} skin={s} mood="meh" size={170} />)}{SKINS.map((s) => <Dennis key={s + 1} skin={s} mood="wow" open size={170} />)}</Grid>)}</>,
  moods: () => <Grid bg="#8b5cf0">{MOODS.map((m) => <Dennis key={m} mood={m} size={300} />)}{MOODS.map((m) => <Dennis key={m} mood={m} open size={300} skin={m === 'sleepy' ? 'pity' : 'soggy'} />)}</Grid>,
  skinmoods: () => <Grid bg="#1f8f9b">{SKINS.flatMap((s) => MOODS.map((m) => <Dennis key={s + m} skin={s} mood={m} open={s === 'gamer' || s === 'tiny'} size={150} />))}</Grid>,
  small: () => <Grid>{[24, 32, 44, 60, 90].flatMap((n) => SKINS.map((s) => <Dennis key={s + n} skin={s} mood={n === 44 ? 'happy' : 'meh'} size={n} />))}<Dennis size={600} mood="happy" open stickers={['sock', 'heart', 'star', 'bread', 'moon', 'zzz']} /><Dennis size={300} talking look={-1} tie /><Dennis size={300} tongue mood="wow" look={1} /></Grid>,
  socks: () => <Grid bg="#ff9ecb">{ITEMS.filter((i) => i.rarity === 'sock').map((i) => <Card key={i.id} id={i.id} />)}<Card id="right-sock" /><Card id="plain-left" lam /><Card id="night-left" lam /></Grid>,
  gloves: () => <Grid bg="#ff9ecb">{GLOVES.map((i) => <Card key={i.id} id={i.id} w={170} />)}<Card id="right-glove" w={170} /><Card id="glove-plain" lam w={170} /><Card id="very-small-dennis" w={170} /><Card id="unknown" w={170} /></Grid>,
  items: () => <Grid bg="#ff9ecb">{ITEMS.filter((i) => i.rarity !== 'sock').map((i) => <Card key={i.id} id={i.id} w={120} />)}</Grid>,
  cast: () => <Grid bg="#2b6c74"><RegretMachine size={330} label="???" /><RegretMachine size={330} lever={1} lamp="busy" label="REGRETTING" /><RegretMachine size={200} lever={0.5} lamp="done" label="TWO!" bigFunnel /><Raccoon size={230} /><Raccoon size={230} mood="smug" /><Raccoon size={230} mood="shock" /><Raccoon size={120} talking /><Raccoon size={44} /></Grid>,
  bits: () => <><Grid bg="#fff3dc">{ICON_NAMES.map((n) => <div key={n} style={{ color: C.ink, font: '11px Titan One', textAlign: 'center', width: '60px' }}><Icon name={n} size={44} />{n}<Icon name={n} size={20} /></div>)}<LintIcon size={90} /><LintIcon size={24} />{STICKERS.map((s) => <Sticker key={s.id} id={s.id} size={56} title={s.name} />)}</Grid>
    <Grid bg="#1f3d73"><Logo size={460} /><Logo size={460} gloves /><Logo line size={420} /><Hand size={170} /><Hand tone="mid" size={120} /><Hand tone="dark" size={120} sleeve={C.pink} /><SpeechTail size={40} /><SpeechTail size={40} flip /><SpeechTail size={40} up /><LidLight size={240} /><Burst size={150} />{[0, 1, 2, 3, 4, 5].map((i) => <ConfettiPiece key={i} i={i} size={50} />)}</Grid>
    <div style={{ position: 'relative', height: '300px', overflow: 'hidden' }}><Rays colour="#8b5cf0" colour2="#7a4be0" cy={30} /><div style={{ position: 'absolute', left: '500px', top: '10px' }}><Dennis size={260} tongue mood="wow" /></div><div style={{ position: 'absolute', left: '0px', right: '0px', top: '200px', height: '90px' }}><Tongue /></div></div>
    <div style={{ width: '500px', height: '80px', margin: '10px' }}><Tongue tip="right" /></div><div style={{ width: '300px', height: '60px', margin: '10px' }}><Tongue tip="both" /></div></>,
  room: () => { const n = Number(q.get('n') ?? 0), u = q.get('u') === 'all' ? ROOM_OBJECTS : (q.get('u') ?? '').split(','); return <div style={{ position: 'fixed', inset: 0 }}><Room upgrades={u} socks={n} stickers={['sock', 'heart']} /><div style={{ position: 'absolute', left: '50%', top: '78%', transform: 'translate(-50%,-92%)' }}><Dennis size={innerWidth < 600 ? 230 : 380} mood="tender" /></div></div>; },
};
render(<>{(PAGES[page] ?? PAGES.dennis!)()}</>, document.getElementById('app')!);
