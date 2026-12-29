import type { ShopPopup } from '../core/types';

/**
 * Fake urgency, honestly labelled. `small` always says what yes really does.
 * No pop-up mentions a time that anything in the game actually measures.
 */
type P = Omit<ShopPopup, 'gives' | 'price' | 'was'> & Partial<Pick<ShopPopup, 'gives' | 'price' | 'was'>>;
const pop = (p: P): ShopPopup => ({ price: 0, gives: { kind: 'nothing' }, ...p });
const lint = (amount: number) => ({ kind: 'lint', amount }) as const;
const sock = (item: string) => ({ kind: 'sock', item }) as const;

export const POPUPS: ShopPopup[] = [
  pop({ id: 'last-chance', title: 'LAST CHANCE EVER*', lines: ['Same box, shinier lid.', 'You get the lid, described to you.'], was: 'Was 5, now 900', price: 900,
    yes: 'Yes, I am weak', no: 'No', small: '*same offer again in 40 seconds. Costs 900 lint. Gives nothing at all.' }),
  pop({ id: 'free-lint', title: 'YOU HAVE BEEN CHOSEN', lines: ['Out of everyone in this room.', 'It was you or the lamp.'],
    yes: 'Accept my destiny', no: 'Give it to the lamp', gives: lint(25), small: 'Free. You get 25 lint. The lamp is fine.' }),
  pop({ id: 'sock-deal', title: 'SOCK SALE', lines: ['One left sock.', 'You have never seen one of these.'], was: 'Was free, now 30', price: 30,
    yes: 'Finally, a sock', no: 'I have socks', gives: sock('plain-left'), small: 'Costs 30 lint. Gives one Left Sock. It is exactly the sock you think it is.' }),
  pop({ id: 'air', title: 'PREMIUM AIR', lines: ['Locally sourced from in front of you.', 'Now with room.'], was: 'Was nothing, now 45', price: 45,
    yes: 'Breathe it in', no: 'I have some', small: 'Costs 45 lint. You get nothing. You already had the air.' }),
  pop({ id: 'survey', title: 'HOW ARE WE DOING?', lines: ['Rate your damp from 4 to 5.', 'Your answer goes in a bucket.'],
    yes: 'Five damps', no: 'No damps', gives: lint(15), small: 'Free. You get 15 lint for your trouble. The bucket has a hole.' }),
  pop({ id: 'countdown', title: 'ONLY 00:00:03 LEFT', lines: ['The clock is a drawing.', 'We drew it quite fast, though.'],
    yes: 'Beat the drawing', no: 'Let it win', gives: lint(10), small: 'Free. You get 10 lint. Nothing is counting. Finish your tea.' }),
  pop({ id: 'one-left', title: 'ONLY ONE LEFT', lines: ['And it is a left one.', 'We have several thousand of the one.'], was: 'Was 2, now 60', price: 60,
    yes: 'Quick, before I think', no: 'I will risk it', gives: sock('other-left'), small: 'Costs 60 lint. Gives one Other Left Sock. We will not run out. We have tried.' }),
  pop({ id: 'bundle', title: 'MEGA VALUE BUNDLE', lines: ['Includes: a bundle.', 'Contents of bundle sold separately.'], was: 'Was 12, now 12.0', price: 12,
    yes: 'Bundle me', no: 'Stay loose', small: 'Costs 12 lint. Gives nothing. The string was also separate.' }),
  pop({ id: 'insurance', title: 'IS YOUR SOCK COVERED?', lines: ['It is a sock. Covering is what it does.', 'Ask us about toe damage.'], was: 'Was peace of mind, now 80', price: 80,
    yes: 'Cover my cover', no: 'Live dangerously', small: 'Costs 80 lint. Gives nothing. All claims are read aloud to a goose.' }),
  pop({ id: 'reduced-sticker', title: 'EVERYTHING MUST GO', lines: ['Everything went.', 'This sticker was on the shelf.'], price: 150, was: 'Was on a yoghurt, now 150',
    yes: 'Stick it on Dennis', no: 'Leave him his dignity', gives: { kind: 'sticker', id: 'reduced' }, small: 'Costs 150 lint. Gives a “Reduced to Clear” sticker for Dennis. He will notice.' }),
  pop({ id: 'care-sticker', title: 'A STICKER WITH FEELINGS', lines: ['It says “Handle With a Bit of Care”.', 'A bit is all we could fit.'], price: 200, was: 'Was 300, then we met you',
    yes: 'He deserves it', no: 'He is a box', gives: { kind: 'sticker', id: 'handle-with-care' }, small: 'Costs 200 lint. Gives a sticker for Dennis. He pretends not to like it.' }),
  pop({ id: 'nothing-free', title: 'FREE NOTHING', lines: ['No catch.', 'No anything.'],
    yes: 'Claim nothing', no: 'Decline nothing', small: 'Free. You get nothing. Both buttons do the same thing, and we are proud of them equally.' }),
  pop({ id: 'cookies', title: 'WE VALUE YOUR PRIVACY', lines: ['So we asked nobody anything.', 'Would you like a biscuit instead?'],
    yes: 'Accept biscuit', no: 'Reject biscuit', gives: lint(20), small: 'Free. The biscuit is 20 lint in the shape of a biscuit. This game collects nothing about you.' }),
  pop({ id: 'warranty', title: 'EXTENDED WARRANTY', lines: ['Extends as far as the door.', 'You have been selected by standing there.'], was: 'Was 1 year, now 70 lint', price: 70,
    yes: 'Extend me', no: 'I trust the box', small: 'Costs 70 lint. Gives nothing, for up to three years.' }),
  pop({ id: 'vip', title: 'BECOME A V.I.P.', lines: ['Very Itchy Person.', 'Membership has its lint.'],
    yes: 'Scratch', no: 'Remain smooth', gives: lint(40), small: 'Free. You get 40 lint and no status whatsoever.' }),
  pop({ id: 'mystery', title: 'MYSTERY OFFER!!', lines: ['What could it be?', 'It is a beach sock.'], was: 'Was a mystery, now 25', price: 25,
    yes: 'I love surprises', no: 'You just told me', gives: sock('beach-left'), small: 'Costs 25 lint. Gives one Sock Full of Beach. We are not good at mysteries.' }),
  pop({ id: 'sorry', title: 'WE ARE SORRY', lines: ['For the other pop-ups.', 'And for this one, which is also one.'],
    yes: 'I forgive you', no: 'Think about what you did', gives: lint(50), small: 'Free. You get 50 lint. You can turn pop-ups off in Settings. We would understand.' }),
  pop({ id: 'subscribe', title: 'TRY DENNIS PLUS', lines: ['All of Dennis, plus a plus.', 'First month free. There is no second month.'],
    yes: 'Give me the plus', no: 'Dennis Minus is fine', small: 'Free. You get nothing. Here is the plus: +' }),
  pop({ id: 'upsell', title: 'ADD A LID?', lines: ['Customers who bought nothing', 'also bought a lid for it.'], was: 'Was a saucer, now 35', price: 35,
    yes: 'Lid my nothing', no: 'Leave it open', small: 'Costs 35 lint. There is no lid. The nothing remains uncovered.' }),
  pop({ id: 'limited', title: 'LIMITED EDITION', lines: ['Limited in what it can do.', 'Mostly, it can be a sock.'], was: 'Was 2, now 199', price: 199,
    yes: 'I collect things', no: 'I have limits too', gives: sock('museum-left'), small: 'Costs 199 lint. Gives one Sock, Circa 1987. The free box has them too, if you are patient.' }),
  pop({ id: 'refund', title: 'CLAIM YOUR REFUND', lines: ['For emotional wear and tear.', 'Please describe the lettuce.'],
    yes: 'It was warm', no: 'I cannot talk about it', gives: lint(35), small: 'Free. You get 35 lint. The Regret Machine is not part of this and has asked us to say so.' }),
  pop({ id: 'loyalty', title: 'LOYALTY CARD', lines: ['Collect ten stamps, get a stamp.', 'We have lost the stamp.'],
    yes: 'Stamp me', no: 'I am loyal enough', gives: lint(5), small: 'Free. You get 5 lint. The card is a bit of Dennis, so give it back.' }),
  pop({ id: 'exit', title: 'WAIT! DON’T GO!', lines: ['You were not going.', 'Now it is awkward for both of us.'],
    yes: 'Stay, awkwardly', no: 'Actually, bye', gives: lint(30), small: 'Free. You get 30 lint. The door was never locked. It is a drawing of a door.' }),
  pop({ id: 'double', title: 'BUY ONE, GET ONE', lines: ['That is just buying.', 'We have made it louder.'], was: 'Was 2, now 50', price: 50,
    yes: 'Get the one', no: 'Get none', gives: sock('hoops-left'), small: 'Costs 50 lint. Gives one Sock From a Losing Team. There is no second one. That is the whole trouble.' }),
  pop({ id: 'raccoon-ad', title: 'YOUR AD HERE', lines: ['Reach an audience of you.', 'And a raccoon, weeknights.'], was: 'Was a wall, now 120', price: 120,
    yes: 'Put me on the wall', no: 'I am shy', small: 'Costs 120 lint. Gives nothing. Your ad was seen by one moth, who bought it.' }),
  pop({ id: 'final-final', title: 'FINAL SALE (FINAL) (2)', lines: ['The last final sale was a draft.', 'This is the one that goes to print.'], was: 'Was final, now more final',
    yes: 'Finally', no: 'I will wait for (3)', gives: lint(60), small: 'Free. You get 60 lint. (3) is already in the folder.' }),
];
