import type { AchievementDef, GameState, ItemId, LootItem, Rarity } from '../core/types';
import { ITEMS, ITEMS_BY_RARITY } from './items';

type S = Readonly<GameState>;
const has = (s: S, id: ItemId) => (s.album[id] ?? 0) > 0;
/** Different items found, out of the 122. */
const seen = (s: S) => ITEMS.filter((i) => has(s, i.id)).length;
const seenOf = (s: S, r: Rarity) => ITEMS_BY_RARITY[r].filter((i) => has(s, i.id)).length;
const opened = (s: S) => Object.values(s.stats.opened).reduce((a, b) => a + b, 0);
const found = (s: S) => Object.values(s.stats.found).reduce((a, b) => a + b, 0);
const kept = (s: S): LootItem[] => [...s.runs.socks.shelf, ...(s.runs.gloves?.shelf ?? [])];

const a = (id: string, name: string, hint: string, blurb: string, test: AchievementDef['test']): AchievementDef =>
  ({ id, name, hint, blurb, test });

export const ACHIEVEMENTS: AchievementDef[] = [
  // the first half hour
  a('first-sock', 'It Begins', 'Find a left sock.', 'One down. The word “down” is doing a lot there.', (s) => s.stats.found.sock >= 1),
  a('bread', 'Bread, Wet', 'Find the Wet Bread.', 'You held it. You didn’t have to hold it.', (s) => has(s, 'wet-bread')),
  a('ten-boxes', 'Regular Customer', 'Open 10 boxes.', 'Dennis has started recognising your knock.', (s) => opened(s) >= 10),
  a('three-clues', 'All the Wrong Senses', 'Shake, sniff and lick. Different boxes are fine.', 'You have now licked a parcel, professionally.', (s) => s.stats.shakes > 0 && s.stats.sniffs > 0 && s.stats.licks > 0),
  a('first-nice', 'Taken In by a Lid', 'Open a Suspiciously Nice Dennis.', 'It glowed. You knew. You went anyway.', (s) => s.stats.opened.nice >= 1),
  a('first-upgrade', 'Interior Decorator', 'Buy something for the room.', 'It’s a room now. Before this it was a floor with an attitude.', (s) => s.upgrades.length >= 1),
  a('raccoon', 'Unlicensed Trader', 'Sell a box to the raccoon without opening it.', 'The receipt is a leaf. Keep it somewhere dry.', (s) => s.stats.soldUnopened >= 1),
  a('oh-no', 'Oh No', 'Find something you’ll need to explain.', 'It’s worth a lot. It’s also on the curtains.', (s) => s.stats.found.ohno >= 1),
  a('first-trade', 'No Refunds', 'Pull the lever on the Regret Machine.', 'Ten things went in and a feeling came out.', (s) => s.stats.trades >= 1),
  a('album-25', 'Mild Collector', 'Find 25 different items.', 'It’s not hoarding if there’s an album.', (s) => seen(s) >= 25),

  // settling in
  a('hundred-boxes', 'Cardboard Hands', 'Open 100 boxes.', 'There’s a cream for that.', (s) => opened(s) >= 100),
  a('first-gamer', 'Too Many Lights', 'Open a Gamer Dennis.', 'He asked if you were “on”. You said yes, to be polite.', (s) => s.stats.opened.gamer >= 1),
  a('first-corporate', 'Per My Last Box', 'Open a Corporate Dennis.', 'Forty items, nine of them on the agenda.', (s) => s.stats.opened.corporate >= 1),
  a('ten-meetings', 'This Could Have Been a Box', 'Sit through 10 meetings.', 'You’re now the most senior person here.', (s) => s.stats.meetings >= 10),
  a('first-set', 'They Go Together', 'Finish a set.', 'Look at them. Like a family, or a small fire.', (s) => s.setsDone.length >= 1),
  a('first-idea', 'Having an Idea', 'Find the Idea of Dennis.', 'You can’t buy one. Dennis tried.', (s) => s.stats.ideasFound >= 1),
  a('idea-three', 'Boxes All the Way', 'Get three boxes deep in an idea.', 'It’s smaller in here, and somebody has put up a shelf.', (s) => s.stats.ideasDeepest >= 3),
  a('pity', 'Oh, Mate', 'Be given a pity box.', 'He’d written SORRY inside the lid. The S was backwards.', (s) => s.stats.pityBoxes >= 1),
  a('machine-two', 'Clerical Error', 'Get two things out of the Regret Machine at once.', 'The raccoon has asked you not to mention it to the machine.', (s) => s.stats.tradeDoubles >= 1),
  a('first-mum', 'She’ll Be Thrilled', 'Find something worth ringing home about.', 'She said “that’s nice, love” and asked if you’d eaten.', (s) => s.stats.found.mum >= 1),

  // odd ones
  a('rock', 'Geology', 'Make the Regular Rock a favourite.', 'The geologist rang. Still “yep”.', (s) => kept(s).some((l) => l.item === 'rock-normal' && l.fav)),
  a('sock-friends', 'The Inner Circle', 'Have five left socks marked as favourites.', 'Dennis saw. He pretended to be reading his own label.', (s) => kept(s).filter((l) => l.fav && ITEMS_BY_RARITY.sock.some((i) => i.id === l.item)).length >= 5),
  a('lid-and-tub', 'Reunited at Last', 'Own Lid, No Container and Container, No Lid at the same time.', 'It’s a different size. Of course it’s a different size.', (s) => ['soup-lid', 'container-nolid'].every((id) => kept(s).some((l) => l.item === id))),
  a('poke', 'Personal Space', 'Poke Dennis 50 times.', 'He’s filed a complaint with himself and is taking it seriously.', (s) => s.stats.pokes >= 50),
  a('no-means-no', 'Firm but Fair', 'Say no to the shop 10 times.', 'It cried a bit. It cries at bus timetables.', (s) => s.stats.popupsNo >= 10),
  a('gift', 'Regifting', 'Make a gift code from something you found.', 'It’s the thought that counts. The thought was lettuce.', (s) => s.stats.giftsMade >= 1),
  a('daily', 'Same Ten Boxes as Everyone', 'Finish one Daily Dennis. Any day will do.', 'There’s no prize for tomorrow. Tomorrow’s just tomorrow.', (s) => s.stats.dailies >= 1),
  a('hundred-clues', 'Licensed Sniffer', 'Use 100 clues.', 'You can tell a mitten from a muffin at nine paces.', (s) => s.stats.shakes + s.stats.sniffs + s.stats.licks >= 100),

  // the long ones
  a('five-hundred-boxes', 'Part of the Furniture', 'Open 500 boxes.', 'Somebody just tried to put a cup on you.', (s) => opened(s) >= 500),
  a('thousand-socks', 'A Thousand Lefts', 'Find 1,000 left socks.', 'Turn left a thousand times and you’re dizzy, and still here.', (s) => s.stats.found.sock >= 1000),
  a('five-thousand-items', 'Inventory', 'Find 5,000 items of any kind.', 'If you laid them end to end, please stop doing that.', (s) => found(s) >= 5000),
  a('album-61', 'Exactly Half', 'Find 61 different items.', 'The album shuts now, if you sit on it.', (s) => seen(s) >= 61),
  a('all-socks', 'Know Your Lefts', 'Find all 40 kinds of left sock.', 'You could teach a course. Nobody would come. It’d be a good course.', (s) => seenOf(s, 'sock') >= 40),
  a('all-ohno', 'Unfit for Tenancy', 'Find all 16 Oh no items.', 'You won’t be getting the bond back.', (s) => seenOf(s, 'ohno') >= 16),
  a('season-fifty', 'Fully Damp', 'Reach level 50 of the Season of Damp.', 'Eight hundred and fifty to go. There aren’t, though.', (s) => s.season.level >= 50),
  a('million', 'Comfortably Fluffy', 'Earn 1,000,000 lint altogether.', 'You could knit a whole other house and be itchy in it.', (s) => s.stats.lintEarned >= 1_000_000),
  a('all-upgrades', 'Every Modern Convenience', 'Buy everything for the room.', 'He thanked you with his back turned. He said there was something on the wall.', (s) => s.upgrades.length >= 15),
  a('album-122', 'The Whole Drawer', 'Find all 122 items.', 'It won’t shut. It was never going to shut.', (s) => seen(s) >= 122),
  a('right-sock', 'A Matching Pair', 'Find the right sock.', 'Two socks. He’s checked, and it’s still two.', (s) => s.runs.socks.rightFound),
  a('right-glove', 'Round of Applause', 'Finish Mostly Gloves.', 'You can clap now. Go on. He’s earned it.', (s) => s.runs.gloves?.rightFound === true),
];
