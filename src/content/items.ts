import { RARITIES } from '../core/types';
import type { ItemDef, ItemId, Rarity, SockPattern } from '../core/types';

/** Ids and names are fixed by docs/ITEMS.md. Saves and gift codes depend on the ids. */

const sock = (
  id: string, name: string, pattern: SockPattern, base: string, accent: string, blurb: string, alt: string,
): ItemDef => ({ id, name, rarity: 'sock', blurb, alt, sock: { base, accent, pattern } });

const of = (rarity: Rarity) => (id: string, name: string, blurb: string, alt: string): ItemDef =>
  ({ id, name, rarity, blurb, alt });
const junk = of('junk');
const slaps = of('slaps');
const ohno = of('ohno');
const mum = of('mum');

const SOCKS: ItemDef[] = [
  sock('plain-left', 'Left Sock', 'stripes', '#18b7e8', '#fff3dc', 'A sock. For the left foot. You will be seeing it again.', 'Blue sock with cream stripes, toe pointing right'),
  sock('other-left', 'Other Left Sock', 'stripes', '#ff4f9a', '#fff3dc', 'Not the same one. Check the colour. See? Progress.', 'Pink sock with cream stripes'),
  sock('damp-left', 'Damp Left Sock', 'waves', '#6f8fa8', '#bfe3f0', 'It was dry when it went in. Dennis would like that noted.', 'Grey-blue sock with pale water marks, dripping'),
  sock('sunday-left', 'Sunday Left Sock', 'plain', '#efbd7c', '#a5622a', 'For lying down in. Has never seen an outdoors.', 'Plain tan sock with a brown cuff'),
  sock('gym-left', 'Gym Bag Left Sock', 'hoops', '#a9ad98', '#4d5a3c', 'Sealed in a gym bag since autumn. It has developed opinions.', 'Greyish sock with dark olive hoops'),
  sock('hole-left', 'Left Sock, Mostly Hole', 'holes', '#ff9326', '#2a1608', 'The hole came first. Somebody knitted around it.', 'Orange sock with several large holes'),
  sock('toe-left', 'Sock With a Visible Toe', 'toe', '#2f9e6e', '#f4b48a', 'There is no foot in it. Please stop asking about the toe.', 'Green sock with a bare toe poking out of the end'),
  sock('lucky-left', 'Lucky Sock (Unproven)', 'patch', '#2d7a3a', '#ffdd1f', 'Worn to eleven exams. Results were mixed. The sock passed.', 'Dark green sock with a yellow patch'),
  sock('lawyer-left', 'Sock on Legal Advice', 'plain', '#2b2f45', '#8d94b8', 'Will not confirm that it is a left sock.', 'Plain navy sock with a grey cuff'),
  sock('birthday-left', 'Birthday Sock From an Aunt', 'dots', '#ffdd1f', '#e8372c', 'She asked if you liked them. Them. There were two at the time.', 'Yellow sock with red dots'),
  sock('static-left', 'Clingy Sock', 'zigzag', '#ffe98a', '#6a3fd0', 'Found stuck to the back of a jumper at a job interview.', 'Pale yellow sock with a purple crackle pattern'),
  sock('beach-left', 'Sock Full of Beach', 'waves', '#f2d49b', '#18a0a8', 'You can empty it as often as you like. There is always more beach.', 'Sandy sock with teal waves'),
  sock('argyle-left', 'Sock That Golfs', 'argyle', '#3f7d4e', '#f7c6d9', 'Once held up a queue of nine people to look for a ball.', 'Green sock with pink diamonds'),
  sock('fancy-left', 'Sock for Weddings', 'plain', '#4a1f5c', '#ffdd1f', 'Has cried at four ceremonies and danced badly at all of them.', 'Plain deep purple sock with a gold cuff'),
  sock('office-left', 'Business Casual Sock', 'grid', '#5d6b7a', '#dfe6ec', 'Circling back to you about the other sock.', 'Slate grey sock with a pale grid'),
  sock('hoops-left', 'Sock From a Losing Team', 'hoops', '#b3202a', '#ffdd1f', 'Forty-one nil. It would like to talk about the first half.', 'Dark red sock with yellow hoops'),
  sock('flame-left', 'Fast Sock', 'flames', '#2a1608', '#ff6a1a', 'The flames are printed on. So is the speed.', 'Black sock with orange flames'),
  sock('star-left', 'Astronomy Sock', 'stars', '#20245e', '#fff3dc', 'Every star is in the wrong place, and one of them is soup.', 'Midnight blue sock with cream stars'),
  sock('dots-left', 'Dotty the Sock', 'dots', '#ff9ecb', '#7a1f4f', 'Someone named it. That makes selling it slightly worse.', 'Light pink sock with plum dots'),
  sock('check-left', 'Picnic Sock', 'check', '#e8372c', '#fff3dc', 'Smells of grass and a disagreement about who brought plates.', 'Red and cream checked sock'),
  sock('zig-left', 'Nervous Sock', 'zigzag', '#c6f135', '#1f5f3a', 'It heard the lid open. It has been like this since.', 'Lime sock with dark green zigzags'),
  sock('wave-left', 'Sock That Misses the Sea', 'waves', '#1d5fa8', '#a8f0e0', 'Hold it to your ear. That is a tumble dryer. Do not tell it.', 'Deep blue sock with pale green waves'),
  sock('heart-left', 'Sentimental Sock', 'hearts', '#fff3dc', '#e8372c', 'Kept every receipt from the day they met.', 'Cream sock with red hearts'),
  sock('eyes-left', 'Sock That Saw Everything', 'eyes', '#7c4dd8', '#fff3dc', 'It was on the bedroom floor for the whole conversation.', 'Purple sock covered in open eyes'),
  sock('lint-left', 'Mostly Lint Sock', 'lint', '#8f8a94', '#d8d4dc', 'Remove the lint and you will have some lint.', 'Fuzzy grey sock covered in lint'),
  sock('halves-left', 'Two Halves of Different Socks', 'halves', '#18b7e8', '#ff9326', 'Together they make one sock. It is a left one. They are sorry.', 'Sock that is half blue and half orange'),
  sock('graph-left', 'Maths Sock', 'grid', '#fff3dc', '#18b7e8', 'If one sock is left, how many socks are left? Show your working.', 'Cream sock with a blue graph paper grid'),
  sock('fluffy-left', 'Bed Sock', 'fluffy', '#c9b3f2', '#fff3dc', 'Retired at half past seven and will not be coming to the door.', 'Fluffy lavender sock'),
  sock('invisible-left', 'Ankle Sock, Allegedly', 'invisible', '#e9ddc6', '#b87a3a', 'Went into a shoe on Monday. The shoe denies everything.', 'Dashed outline of a very low sock'),
  sock('tall-left', 'Sock With Ambition', 'stripes', '#2a1608', '#ff4f9a', 'Passed the knee and kept going. Its parents are thrilled.', 'Black sock with pink stripes, pulled very high'),
  sock('baby-left', 'Extremely Small Sock', 'dots', '#bfe9ff', '#ff9326', 'Fits a baby, or one confident thumb.', 'Tiny pale blue sock with orange dots'),
  sock('inside-left', 'Inside-Out Sock', 'patch', '#d6c3a5', '#c23b7a', 'Technically every other sock is inside it.', 'Beige sock with its seams and loose threads showing'),
  sock('night-left', 'Midnight Sock', 'stars', '#0f2f3d', '#ffdd1f', 'Goes to the kitchen in the dark. Finds the wet bit.', 'Dark teal sock with yellow stars'),
  sock('dog-left', 'Sock the Dog Had', 'holes', '#b87a3a', '#5a2f10', 'He brought it to you with great ceremony. You said thank you.', 'Brown sock with chewed holes'),
  sock('hotel-left', 'Sock From a Hotel Dryer', 'stripes', '#fdfaf2', '#a8894a', 'Room 214. If you are reading this, we also have your towel.', 'White sock with old gold stripes'),
  sock('thermal-left', 'Snow Sock', 'argyle', '#dff3fb', '#e8372c', 'Rated to minus twenty. Tested in a fridge, by hand.', 'Icy blue sock with red diamonds'),
  sock('museum-left', 'Sock, Circa 1987', 'zigzag', '#17a398', '#ff4f9a', 'Please do not touch the sock. You are touching the sock.', 'Teal sock with loud pink zigzags'),
  sock('sandwich-left', 'Sock With Crumbs', 'patch', '#f4a93c', '#7a4a1c', 'Somebody used this as a lunchbox and would do it again.', 'Mustard sock with a brown patch and crumbs'),
  sock('apology-left', 'Apology Sock', 'hearts', '#8ec5e8', '#1c3f6e', 'It does not say what it did. It just stands near you.', 'Soft blue sock with navy hearts'),
  sock('nearly-left', 'Nearly a Right Sock', 'halves', '#ff4f9a', '#c6f135', 'Hold it up to a mirror and have your moment.', 'Pink and lime sock, still pointing the wrong way'),
];

const JUNK: ItemDef[] = [
  junk('wet-bread', 'Wet Bread', 'Nobody poured anything on it. It arrived at this by itself.', 'A slice of white bread, dripping'),
  junk('warm-lettuce', 'Warm Lettuce', 'About the temperature of a handshake.', 'A limp lettuce leaf with heat lines'),
  junk('half-ladder', 'Half a Ladder', 'Gets you halfway to the thing you dropped behind the other half.', 'A red ladder sawn off in the middle'),
  junk('flat-battery', 'Battery, Possibly', 'Goes back in the drawer every time, in case it has recovered.', 'A drooping battery with a question mark'),
  junk('mystery-key', 'Key to Nothing', 'You cannot throw it out. The moment you do, there will be a door.', 'An old brass key with a blank tag'),
  junk('one-chopstick', 'One Chopstick', 'Now legally a stick.', 'A single wooden chopstick'),
  junk('tangled-cable', 'Cable for an Old Thing', 'The thing left in 2009. The cable is waiting up.', 'A badly knotted black cable'),
  junk('dry-pen', 'Pen That Wrote Once', 'It said “milk”. It had nothing further.', 'A blue pen beside a scratchy dry scribble'),
  junk('soup-lid', 'Lid, No Container', 'Closes perfectly over nothing.', 'A round plastic lid by itself'),
  junk('container-nolid', 'Container, No Lid', 'Knows a lid. They are not speaking.', 'An open plastic tub with no lid'),
  junk('expired-coupon', 'Coupon From Before', 'Two for one on a shop that is now a different shop.', 'A crumpled yellow coupon with a torn edge'),
  junk('bent-spoon', 'Tired Spoon', 'It met some very hard ice cream and was never the same.', 'A spoon bent over at the neck'),
  junk('takeaway-sauce', 'Nineteen Sauce Sachets', 'You asked for one, in March. They have been arriving since.', 'A heap of red and brown sauce sachets'),
  junk('tape-end', 'Tape, End Missing', 'Run a fingernail around it for the rest of your life.', 'A ring of clear tape with no visible end'),
  junk('jar-of-screws', 'Jar of Leftover Screws', 'All from one bookcase. The bookcase is fine. Do not lean on it.', 'A glass jar full of mixed screws'),
  junk('damp-map', 'Damp Map', 'The coast has moved considerably.', 'A folded map with running ink'),
  junk('blank-cube', 'Blank Cube', 'You solved it. Well done.', 'A plain cream cube'),
  junk('old-remote', 'Remote for a Different House', 'Somewhere a stranger’s curtains keep opening.', 'A long grey remote with too many buttons'),
  junk('cold-chip', 'One Cold Chip', 'Everybody at the table was too polite. This is what politeness costs.', 'A single potato chip on a small plate'),
  junk('plant-plastic', 'Dead Plastic Plant', 'You had one job, and it was nothing.', 'A wilted plastic plant in a pot'),
  junk('broken-umbrella', 'Umbrella, Indoors Only', 'Excellent in a hallway.', 'A blue umbrella turned inside out'),
  junk('rock-normal', 'Regular Rock', 'Looked at by a geologist, who said “yep”.', 'An ordinary grey rock'),
  junk('elastic-ball', 'Ball of Rubber Bands', 'There is one original rubber band at the centre and it is furious.', 'A ball wound from coloured rubber bands'),
  junk('paper-hat', 'Paper Hat, Used', 'Still holding the shape of somebody having an all right time.', 'A creased orange paper crown'),
  junk('instruction-manual', 'Instructions for Something', 'Step 4: repeat step 9. Step 9: not in this language.', 'A booklet with a puzzling diagram on the cover'),
  junk('clothes-peg', 'Peg With No Friends', 'The others are on the line. They could have said something.', 'One wooden clothes peg with a small sad face'),
  junk('shower-ring', 'Shower Curtain Ring', 'The curtain is managing with eleven. You can tell it is managing.', 'A white plastic curtain ring'),
  junk('mug-handle', 'Mug Handle', 'The best part of the mug, if you only like holding.', 'A blue mug handle broken off its mug'),
  junk('wrong-lid-teapot', 'Teapot, Chipped, Proud', 'Wears a sugar bowl lid and will not be taking questions.', 'A chipped teapot wearing a lid that does not match'),
  junk('string-short', 'String Too Short to Use', 'Filed in a tin labelled exactly that.', 'A very short piece of string'),
];

const SLAPS: ItemDef[] = [
  slaps('signed-potato', 'A Potato, Signed', 'The signature reads “Potato”. The handwriting is excellent.', 'A brown potato with a signature across it'),
  slaps('sandwich-past', 'Sandwich With a Past', 'It used to run with a rough crowd. Mostly rye.', 'A sandwich with a sticking plaster and a hard stare'),
  slaps('tiny-trophy', 'Trophy for Attending', 'You were there. Nobody can take that from you, and one person tried.', 'A very small gold trophy'),
  slaps('disco-kettle', 'Disco Kettle', 'Three minutes of lights, then tea. A complete evening.', 'A kettle covered in mirror tiles'),
  slaps('good-stick', 'A Really Good Stick', 'Right length. Right weight. You would have run home with this.', 'A sturdy stick with one leaf on it'),
  slaps('brave-snail', 'Snail in a Hurry', 'Left at dawn on Tuesday. You can still see Tuesday from here.', 'A determined snail wearing a red headband'),
  slaps('left-handed-mug', 'Mug That Believes in You', 'Says “you will be right” on the side facing away from you.', 'A yellow mug with a kind smile'),
  slaps('velvet-brick', 'Velvet Brick', 'For when you want to build a wall and also stroke it.', 'A plush purple brick'),
  slaps('haunted-spoon', 'Mildly Haunted Spoon', 'It stirs a little on its own. Only when there is tea, so really it helps.', 'A glowing spoon with two small ghostly eyes'),
  slaps('cactus-hug', 'Cactus Wearing a Jumper', 'It has done its half of the work. Come here.', 'A cactus in a knitted red jumper, arms out'),
  slaps('gravy-boat-sail', 'Gravy Boat, Seaworthy', 'Crossed a roast dinner in under nine minutes.', 'A gravy boat with a mast and a small sail'),
  slaps('second-best-hat', 'Second-Best Hat', 'The best hat is at another person’s house, being admired.', 'A slightly crooked green hat with a feather'),
  slaps('jazz-toaster', 'Toaster That Plays Jazz', 'The toast comes up when it feels it.', 'A toaster with music notes coming out of the top'),
  slaps('moon-cheese', 'Cheese, Moon-Adjacent', 'Kept on the windowsill nearest the moon.', 'A round of pale cheese with craters'),
  slaps('framed-stain', 'Framed Stain', 'Gravy on tablecloth. The artist has declined to come forward.', 'A brown stain in an ornate gold frame'),
  slaps('cloud-jar', 'Cloud in a Jar', 'Rains a teaspoon a day. Handy for one specific plant.', 'A small cloud raining inside a glass jar'),
  slaps('polite-alarm', 'Very Polite Alarm Clock', '“Whenever you are ready.” You have been late for nine days.', 'A round alarm clock bowing slightly'),
  slaps('bus-stop', 'Entire Bus Stop', 'Two people were waiting at it. They have been told.', 'A bus stop sign with its bench and shelter'),
  slaps('ceremonial-sponge', 'Ceremonial Sponge', 'Comes out once a year to be shown a dish.', 'A yellow sponge on a purple cushion'),
  slaps('lamp-legs', 'Lamp With Good Legs', 'Gets up to turn itself off.', 'A lamp standing on two long legs'),
  slaps('pocket-shed', 'Pocket Shed', 'Room for one very small man to be left in peace.', 'A tiny wooden shed that fits in a hand'),
  slaps('goose-invoice', 'Invoice From a Goose', 'For services. Thirty days. You remember the services.', 'A typed invoice stamped with a webbed foot'),
  slaps('emergency-trifle', 'Emergency Trifle', 'In case of emergency, break custard.', 'A layered trifle behind a sheet of glass'),
  slaps('map-of-here', 'Map of Exactly Here', 'Scale: one to one. It is under you now. Mind the fold.', 'A map with one large arrow in the middle'),
];

const OHNO: ItemDef[] = [
  ohno('bees-unsorted', 'Bees, Unsorted', 'The sorted ones cost more, and you can see why.', 'A cardboard tray of bees going every direction'),
  ohno('soup-loose', 'Soup, Loose', 'There was a bowl involved at one point. The soup outgrew it.', 'Orange soup spreading with no bowl'),
  ohno('other-dennis', 'Photo of You, Just Now', 'Nice jumper. Dennis says it wasn’t him. He is in the reflection.', 'An instant photo showing a blurry person holding a box'),
  ohno('damp-spreading', 'The Damp', 'It has a “the” now. That happened overnight.', 'A blue-green damp patch with a calm face'),
  ohno('rude-parrot', 'Parrot Who Knows Your Secrets', 'It has started saying your bank password in a sing-song voice.', 'A red parrot leaning in to whisper'),
  ohno('angry-swan', 'Swan With a Clipboard', 'You are not on the list. There has never been anyone on the list.', 'A cross white swan holding a clipboard'),
  ohno('endless-scarf', 'Scarf, Still Coming', 'We have been pulling since lunch. Somewhere, a nan is still knitting.', 'A striped scarf that runs off every edge'),
  ohno('ticking-cake', 'Cake That Ticks', 'Lovely icing. Everyone has moved to the far side of the kitchen.', 'A pink cake with a clock in the side'),
  ohno('whole-tide', 'The Tide', 'All of it. There is a beach somewhere looking very surprised.', 'A big blue wave holding a confused fish'),
  ohno('wasp-manager', 'Wasp, Middle Management', 'Cannot sting you without approval from another wasp.', 'A wasp in a tie carrying a briefcase'),
  ohno('jelly-escape', 'Jelly That Got Out', 'Last seen heading for the stairs. It is very slow and very sure.', 'A green jelly creeping away from its plate'),
  ohno('geese-several', 'Several Geese', 'Counted twice. Got “several” both times. Did not go back in.', 'A crowd of geese all looking at you'),
  ohno('cursed-recorder', 'School Recorder', 'Knows one song. So does everybody within two streets.', 'A cream plastic recorder with an uneasy glow'),
  ohno('fog-personal', 'Personal Fog', 'Follows you indoors. Quite loyal, once you stop walking into things.', 'A small bank of fog with two feet under it'),
  ohno('opened-paint', 'Paint, No Lid, Upside Down', 'The colour is called Quiet Morning. It is on the ceiling.', 'An upturned tin with a pool of pink paint'),
  ohno('meeting-invite', 'Meeting That Follows You', 'You declined it. It has moved to your kitchen.', 'A calendar page walking on two small legs'),
];

const MUM: ItemDef[] = [
  mum('pigeon-law', 'Pigeon With a Law Degree', 'Specialises in property. Specifically, ledges.', 'A pigeon in a graduation cap, monocle and red tie'),
  mum('moon-deed', 'Deed to a Bit of the Moon', 'About a carpark’s worth. Quiet area. No neighbours yet.', 'A stamped certificate with a small moon on it'),
  mum('golden-toastie', 'The Golden Toastie', 'Even browning, corner to corner. Scholars thought it was a story.', 'A glowing golden toasted sandwich'),
  mum('lighthouse-small', 'Lighthouse, Slightly Used', 'One careful owner. Has never let anybody hit a rock.', 'A little red and white lighthouse, lamp on'),
  mum('horse-astronaut', 'Horse, Retired Astronaut', 'Four small steps. Does not bring it up unless you ask.', 'A brown horse in an old white spacesuit'),
  mum('whale-letter', 'A Letter From a Whale', 'It took a year to write and it is mostly about you.', 'A damp envelope with a whale tail on the stamp'),
  mum('volcano-pet', 'House-Trained Volcano', 'Goes outside. Always. We are so proud of it.', 'A small volcano wearing a collar and tag'),
  mum('crown-cardboard', 'Crown of the Cardboard King', 'Dennis went quiet when he saw it, then asked to try it on.', 'A tall cardboard crown with taped points'),
  mum('cloud-licence', 'Licence to Drive a Cloud', 'Manual and automatic. The photo is terrible, so it must be real.', 'A licence card with a cloud on it'),
  mum('grandfather-clock', 'Clock That Is Somebody’s Grandfather', 'Strikes nine, asks if you have eaten, slips you a five.', 'A tall clock with a white moustache'),
  mum('sun-spare', 'Spare Sun', 'For behind the usual one. Keep it out of the fridge.', 'A small bright sun with a tag tied to it'),
  mum('perfect-biscuit', 'The Perfect Biscuit', 'Survives the tea. All the way in, all the way out. Nobody spoke.', 'A round golden biscuit on a velvet stand'),
];

/** The 122. */
export const ITEMS: ItemDef[] = [...SOCKS, ...JUNK, ...SLAPS, ...OHNO, ...MUM];

export const RIGHT_SOCK_ITEM: ItemDef = {
  id: 'right-sock', name: 'The Right Sock', rarity: 'mum',
  blurb: 'It was a real sock the whole time.',
  alt: 'Blue sock with cream stripes, toe pointing left',
  sock: { base: '#18b7e8', accent: '#fff3dc', pattern: 'stripes' },
};
export const VERY_SMALL_DENNIS: ItemDef = {
  id: 'very-small-dennis', name: 'A Very Small Dennis', rarity: 'mum',
  blurb: 'He has your eyes. He got them out of a drawer.',
  alt: 'A tiny pink cardboard box with wide eyes and a delighted mouth',
};
export const RIGHT_GLOVE_ITEM: ItemDef = {
  id: 'right-glove', name: 'The Right Glove', rarity: 'mum',
  blurb: 'Somebody can finally clap.',
  alt: 'Blue glove with cream stripes, thumb on the other side',
  sock: { base: '#18b7e8', accent: '#fff3dc', pattern: 'stripes' },
};
export const SPECIALS: ItemDef[] = [RIGHT_SOCK_ITEM, VERY_SMALL_DENNIS, RIGHT_GLOVE_ITEM];

/** Second run. `sock` is the drawing spec for <Glove/>, which takes the same props as <Sock/>. */
export const GLOVES: ItemDef[] = [
  sock('glove-plain', 'Left Glove', 'stripes', '#18b7e8', '#fff3dc', 'Five fingers of the same old news.', 'Blue left glove with cream stripes'),
  sock('glove-oven', 'Left Oven Mitt', 'check', '#e8372c', '#ffdd1f', 'Half of a safe way to hold a tray.', 'Red and yellow checked oven mitt'),
  sock('glove-garden', 'Left Gardening Glove', 'patch', '#3f8a45', '#f2d49b', 'Contains soil, a seed, and a spider who was here first.', 'Green gardening glove with a tan patch'),
  sock('glove-mitten', 'Left Mitten', 'hearts', '#ff9ecb', '#b3202a', 'All fingers in together. It is the friendly one.', 'Pink mitten with red hearts'),
  sock('glove-fingerless', 'Left Glove, No Fingers', 'grid', '#5d5147', '#d6c3a5', 'You ordered a glove and somebody got tired at the end.', 'Brown fingerless glove with a pale grid'),
  sock('glove-formal', 'Left Opera Glove', 'plain', '#4a1f5c', '#fff3dc', 'Reaches the elbow. Weeps in Italian.', 'Very long plain purple glove'),
  sock('glove-rubber', 'Left Washing-Up Glove', 'plain', '#ffdd1f', '#ff9326', 'There is still water in one of the fingers. You will find out which.', 'Yellow rubber glove, dripping'),
  sock('glove-boxing', 'Left Glove, Combative', 'patch', '#b3202a', '#fff3dc', 'Boxing. As in the sport. Dennis had to sit down for a moment.', 'Round red boxing glove'),
  sock('glove-goalie', 'Left Goalkeeper Glove', 'zigzag', '#c6f135', '#2a1608', 'Saved everything on one side.', 'Big lime glove with black zigzags'),
  sock('glove-string', 'Left Mitten on Half a String', 'hoops', '#17a398', '#fff3dc', 'The string went up one sleeve and never came down the other.', 'Teal mitten trailing a snapped string'),
  sock('glove-puppet', 'Left Glove That Talks', 'eyes', '#7c4dd8', '#c6f135', 'It does the voice on its own. We checked for a hand.', 'Purple glove puppet with googly eyes'),
  sock('glove-snow', 'Left Ski Glove', 'argyle', '#dff3fb', '#1d5fa8', 'The lift pass is still clipped on. So is some of the lift.', 'Icy glove with blue diamonds'),
  sock('glove-magician', 'Left Glove, Slightly Magic', 'stars', '#2a1608', '#fff3dc', 'Pulls out coins. They are your coins.', 'Black glove with cream stars'),
  sock('glove-six', 'Left Glove With Six Fingers', 'dots', '#ff9326', '#4a1f5c', 'Counted again. Still six. It waved with the extra one.', 'Orange glove with six fingers and purple dots'),
  sock('glove-damp', 'Damp Left Glove', 'waves', '#6f8fa8', '#bfe3f0', 'You had hoped this was only a sock problem.', 'Grey-blue glove with water marks'),
  sock('glove-nearly', 'Nearly a Right Glove', 'halves', '#ff4f9a', '#c6f135', 'Turn it over. Oh, now you want it to count.', 'Pink and lime glove, thumb still on the wrong side'),
];

/** Every item in the game by id, specials and gloves included. */
export const ITEM: Record<ItemId, ItemDef> = Object.fromEntries(
  [...ITEMS, ...SPECIALS, ...GLOVES].map((i) => [i.id, i]),
);

export const ITEMS_BY_RARITY = Object.fromEntries(
  RARITIES.map((r) => [r, ITEMS.filter((i) => i.rarity === r)]),
) as Record<Rarity, ItemDef[]>;
