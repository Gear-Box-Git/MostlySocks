import type { SetDef } from '../core/types';
import { GLOVES } from './items';

export const SETS: SetDef[] = [
  { id: 'damp-lunch', name: 'Damp Lunch', items: ['wet-bread', 'warm-lettuce', 'sandwich-past'],
    blurb: 'A full meal, if you have had a hard week.',
    perk: { kind: 'sellBonus', rarity: 'junk', amount: 0.1 }, perkText: 'Junk drawer items sell for 10% more.' },
  { id: 'half-of-everything', name: 'Half of Everything', items: ['half-ladder', 'one-chopstick', 'halves-left', 'mug-handle'],
    blurb: 'Somewhere there is a person with the other halves, just as annoyed.',
    perk: { kind: 'sellBonus', rarity: 'sock', amount: 0.25 }, perkText: 'Left socks sell for 25% more.' },
  { id: 'drawer-wont-shut', name: 'The Drawer That Won’t Shut', items: ['tangled-cable', 'flat-battery', 'mystery-key', 'takeaway-sauce', 'dry-pen', 'string-short'],
    blurb: 'It is the sachets. It is always the sachets.',
    perk: { kind: 'shelfSpace', amount: 10 }, perkText: '10 more shelf spaces.' },
  { id: 'lost-property', name: 'Lost Property', items: ['broken-umbrella', 'second-best-hat', 'hotel-left', 'old-remote'],
    blurb: 'Held at the front desk since spring. Bring some kind of proof.',
    perk: { kind: 'offerFloor', amount: 0.05 }, perkText: 'The raccoon’s lowest offer rises by 5 percentage points.' },
  { id: 'lids-and-regrets', name: 'Lids and Regrets', items: ['soup-lid', 'container-nolid', 'soup-loose', 'opened-paint'],
    blurb: 'Four problems with one solution, and it is under the couch.',
    perk: { kind: 'pityFaster', amount: 5 }, perkText: 'Pity boxes come 5 items sooner.' },
  { id: 'unlicensed-zoo', name: 'Unlicensed Zoo', items: ['brave-snail', 'angry-swan', 'rude-parrot', 'geese-several', 'wasp-manager'],
    blurb: 'Open daily. Not on purpose.',
    perk: { kind: 'sellBonus', rarity: 'ohno', amount: 0.1 }, perkText: 'Oh no items sell for 10% more.' },
  { id: 'nautical-sort-of', name: 'Nautical, Sort Of', items: ['gravy-boat-sail', 'wave-left', 'beach-left', 'whole-tide', 'lighthouse-small'],
    blurb: 'Everything you need to go to sea, except a boat that is not for gravy.',
    perk: { kind: 'boxDiscount', box: 'gamer', amount: 0.05 }, perkText: 'Gamer Dennis costs 5% less.' },
  { id: 'breakfast-at-night', name: 'Breakfast at Night', items: ['jazz-toaster', 'disco-kettle', 'night-left', 'golden-toastie'],
    blurb: 'Eleven o’clock. Socks on lino. The best meal there is.',
    perk: { kind: 'sellBonus', rarity: 'slaps', amount: 0.15 }, perkText: 'Kinda slaps items sell for 15% more.' },
  { id: 'serious-business', name: 'Serious Business', items: ['office-left', 'lawyer-left', 'goose-invoice', 'meeting-invite', 'pigeon-law'],
    blurb: 'The goose has retained the pigeon. Say nothing.',
    perk: { kind: 'boxDiscount', box: 'corporate', amount: 0.05 }, perkText: 'Corporate Dennis costs 5% less.' },
  { id: 'weather-indoors', name: 'Weather, Indoors', items: ['cloud-jar', 'fog-personal', 'damp-spreading', 'cloud-licence', 'sun-spare'],
    blurb: 'The lounge room will be fine, clearing to hallway.',
    perk: { kind: 'seasonBoost', amount: 1 }, perkText: '1 extra season damp for every box you open.' },
  { id: 'mild-hauntings', name: 'Mild Hauntings', items: ['haunted-spoon', 'static-left', 'eyes-left', 'cursed-recorder', 'grandfather-clock'],
    blurb: 'Nothing sinister. They just want to know if you are warm enough.',
    perk: { kind: 'ideaPrize', amount: 0.1 }, perkText: 'Idea of Dennis prizes pay 10% more.' },
  { id: 'nearly-there', name: 'Nearly There', items: ['nearly-left', 'tiny-trophy', 'map-of-here', 'cold-chip', 'perfect-biscuit'],
    blurb: 'You are so close to here.',
    perk: { kind: 'boxDiscount', box: 'nice', amount: 0.05 }, perkText: 'Suspiciously Nice Dennis costs 5% less.' },
];

/**
 * All sixteen gloves. Shown in Mostly Gloves only. It has no perk, so it isn't one of the twelve and never goes in `setsDone`:
 * when it is finished, `seen` gets its id and a setDone event is sent.
 */
export const GLOVE_SET: Omit<SetDef, 'perk'> = {
  id: 'show-of-hands', name: 'A Show of Hands', items: GLOVES.map((g) => g.id),
  blurb: 'All in favour of having a right one, raise your left.',
  perkText: 'Sixteen hands go up. Nothing else happens.',
};
