import type { SeasonLevel, SeasonReward } from '../core/types';

export interface StickerDef { id: string; name: string }

/** Stickers for Dennis's cardboard. The last two come from the shop, the rest from the Season of Damp. */
export const STICKERS: StickerDef[] = [
  { id: 'fragile', name: 'FRAGILE (Emotionally)' },
  { id: 'this-way-up', name: 'This Way Up, Probably' },
  { id: 'plaster', name: 'Sticking Plaster' },
  { id: 'googly', name: 'Third Eye, Googly' },
  { id: 'droplet', name: 'Certified Damp' },
  { id: 'fruit', name: 'Sticker Off a Pear' },
  { id: 'moustache', name: 'Emergency Moustache' },
  { id: 'goose', name: 'A Goose Was Here' },
  { id: 'gold-star', name: 'Gold Star for Sitting' },
  { id: 'sorry', name: 'Sorry We Missed You' },
  { id: 'umbrella', name: 'Keep Dry (Too Late)' },
  { id: 'nine-hundred', name: 'Level 50 of 900' },
  { id: 'reduced', name: 'Reduced to Clear' },
  { id: 'handle-with-care', name: 'Handle With a Bit of Care' },
];

const lint = (amount: number): SeasonReward => ({ kind: 'lint', amount });
const sock = (item: string): SeasonReward => ({ kind: 'sock', item });
const shiny = (item: string): SeasonReward => ({ kind: 'sock', item, laminated: true });
const sticker = (id: string): SeasonReward => ({ kind: 'sticker', id });

const row = (free: SeasonReward, fancy: SeasonReward, note?: string) => ({ free, fancy, ...(note ? { note } : {}) });

export const SEASON: SeasonLevel[] = [
  row(sock('plain-left'), shiny('plain-left'), 'The fancy one is laminated. That is the difference.'),
  row(sock('damp-left'), shiny('damp-left'), 'Laminating it sealed the damp in.'),
  row(lint(20), shiny('other-left')),
  row(sticker('droplet'), shiny('gym-left'), 'You are now certified. Please drip responsibly.'),
  row(sock('beach-left'), lint(60)),
  row(lint(30), shiny('dots-left')),
  row(sock('wave-left'), sticker('this-way-up'), 'Dennis has asked which way.'),
  row(lint(40), shiny('zig-left')),
  row(sock('sunday-left'), shiny('sunday-left')),
  row(sticker('fragile'), lint(150), 'Level ten. A fifth of the way, or a ninetieth.'),
  row(lint(50), shiny('check-left')),
  row(sock('sandwich-left'), shiny('sandwich-left'), 'The crumbs are laminated too. We are not sorry.'),
  row(sock('hoops-left'), lint(200)),
  row(lint(60), shiny('heart-left')),
  row(sock('lint-left'), sticker('plaster'), 'For the corner he says does not hurt.'),
  row(lint(75), shiny('flame-left'), 'Lamination has made it 0% faster.'),
  row(sock('toe-left'), shiny('toe-left'), 'The toe did not enjoy the laminator.'),
  row(sock('graph-left'), lint(250)),
  row(lint(90), shiny('star-left')),
  row(sticker('fruit'), shiny('hotel-left'), 'It was on a pear. Now it is on Dennis. The pear is coping.'),
  row(sock('static-left'), shiny('static-left')),
  row(lint(110), lint(300), 'Lint in both rows. The fancy lint has been combed.'),
  row(sock('birthday-left'), shiny('birthday-left')),
  row(lint(130), shiny('argyle-left')),
  row(sock('hole-left'), sticker('googly'), 'Halfway. The carpet has started making a noise.'),
  row(lint(150), shiny('hole-left'), 'You can now see through it and it still wipes clean.'),
  row(sock('thermal-left'), shiny('thermal-left')),
  row(sock('museum-left'), lint(400)),
  row(lint(175), shiny('museum-left'), 'Please do not touch the laminate.'),
  row(sticker('gold-star'), shiny('fancy-left'), 'For sitting. Dennis has never been prouder of a noun.'),
  row(sock('dog-left'), shiny('dog-left')),
  row(lint(200), lint(500)),
  row(sock('inside-left'), sticker('moustache'), 'Break glass, apply moustache, stay calm.'),
  row(lint(225), shiny('inside-left'), 'The inside is now the outside and both are shiny.'),
  row(sock('tall-left'), shiny('tall-left'), 'It took two sheets.'),
  row(sock('baby-left'), shiny('baby-left'), 'It took a very small part of one sheet.'),
  row(lint(250), lint(600)),
  row(sock('fluffy-left'), sticker('goose'), 'We did not order this one. It was just there.'),
  row(lint(275), shiny('fluffy-left'), 'Flat now. It says it feels heard.'),
  row(sticker('sorry'), shiny('office-left'), 'You were in. Dennis was in. They still left a card.'),
  row(sock('lawyer-left'), shiny('lawyer-left'), 'The laminated version is legally a document.'),
  row(lint(300), lint(750)),
  row(sock('eyes-left'), shiny('eyes-left'), 'It watched the whole process.'),
  row(sock('halves-left'), sticker('umbrella'), 'Dennis read this one and laughed for quite a while.'),
  row(lint(350), shiny('halves-left')),
  row(sock('night-left'), shiny('night-left')),
  row(sock('apology-left'), shiny('apology-left'), 'It has been laminated and it is still sorry.'),
  row(lint(400), lint(900)),
  row(sock('invisible-left'), shiny('invisible-left'), 'Trust us.'),
  row(sticker('nine-hundred'), shiny('nearly-left'), 'That is all of them. There were only ever fifty. The 900 was for morale.'),
].map((r, i) => ({ level: i + 1, ...r }));
