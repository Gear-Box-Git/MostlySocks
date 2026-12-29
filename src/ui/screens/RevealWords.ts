/** The words of the reveal: headlines, stamps, notices and captions. Everything here comes out of a shuffled deck, so nothing repeats early. */
import type { Rarity } from '../../core';
import { MEETING_SHORTS, MUM_CAPTIONS, NEAR_STAMPS, SOCK_HEADLINES } from '../../content';

const both = (...lists: string[][]) => [...new Set(lists.flat())];

/** Deals every entry once, in a new order each time round, and never the same one twice in a row. */
export function deck<T>(all: readonly T[]): () => T {
  let left: T[] = []; let last: T | undefined;
  return () => {
    if (!left.length) {
      left = [...all];
      for (let i = left.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [left[i], left[j]] = [left[j]!, left[i]!]; }
      if (left.length > 1 && left.at(-1) === last) left.unshift(left.pop()!);
    }
    return (last = left.pop()!);
  };
}

/** The very first box. There is no "again" yet. */
export const FIRST = 'A left sock. There’ll be another one along.';
export const FIRST_SAID = 'That’s the job, really. You open me, and it’s one of those. Mostly.';

const SOCK = deck(both(SOCK_HEADLINES.map((h) => h.text), [
  'Left sock. Again.', 'A sock. A left one.', 'Left, as usual.', 'Another left sock.', 'Sock. Left. Yes.', 'It’s a left sock.', 'Left, and proud of it.',
  'Not the right one.', 'Left sock. Act surprised.', 'One for the left foot.', 'Sock, as foretold.', 'Left. We checked twice.', 'More sock.', 'It was a sock.',
  'Still left.', 'Sock. No comment.', 'Left. Like the last one.', 'A sock, singular.', 'Left again. Sorry.', 'And it’s a sock.', 'Sock. You knew.', 'Half a pair.',
  'Left sock. Bless it.', 'The usual.', 'Oh good, a sock.',
]));
const GLOVE = deck([
  'Left glove. Again.', 'A glove. A left one.', 'Another left glove.', 'It’s a left glove.', 'Left hand. As usual.', 'One for the left hand.', 'Glove. Left. Yes.',
  'Still left.', 'Half a pair, with fingers.', 'Left glove. Bless it.', 'Glove, as foretold.', 'It was a glove.', 'Not the right one.', 'The other usual.',
]);
const JUNK = deck([
  'From the junk drawer.', 'Junk drawer. Classic.', 'Not a sock, at least.', 'Well, it’s a thing.', 'Somebody owned this.', 'It’s an object.', 'Useful to someone. Once.',
  'It fell out. That’s all.', 'Drawer’s finest.', 'You’ll need it one day.',
]);
const SLAPS = deck(['Kinda slaps.', 'Oh. That’s good.', 'That kinda slaps.', 'Kinda slaps, actually.', 'Now we’re talking.', 'Look at that.']);

/** A plain remark for the headline, or null to let the thing's own name do the talking. New things always get their name up there. */
export function headline(rarity: Rarity, fresh: boolean, gloves: boolean): string | null {
  if (fresh || rarity === 'ohno' || rarity === 'mum') return null;
  if (rarity === 'sock') return Math.random() < 0.45 ? (gloves ? GLOVE : SOCK)() : null;
  return Math.random() < 0.4 ? (rarity === 'junk' ? JUNK : SLAPS)() : null;
}

const NEAR_MORE = deck(both(NEAR_STAMPS.slice(1), ['NEARLY', 'RUDE', 'BRUSHED PAST IT', 'ONE ALONG', 'IT WAVED', 'NEXT DOOR', 'SMELLED IT']));
/** The stamp for a near miss. */
export const nearStamp = () => (Math.random() < 0.4 ? 'SO CLOSE' : NEAR_MORE());

export const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen'];
export const crowd = (n: number) => `${COUNT[n] ?? n} Oh nos. At once.`;
export const notice = deck([
  'Please leave the box in an orderly fashion.', 'This is not a drill. The drill is in the junk drawer.', 'Do not feed it. Do not name it.', 'Somebody hold the raccoon.',
  'Staff to aisle nine. We have no aisles.', 'Remain damp and carry on.', 'If you can read this, it has seen you.', 'Back away. Slower. No, that’s too slow.', 'Tell no one. Tell the council.',
]);
const THRILLED = 'She’ll be thrilled.';
const MUM = deck(both(MUM_CAPTIONS, [
  'She’s put you on speaker.', 'She’s telling the neighbours now.', 'She says are you eating.', 'She already knew. Mums do.', 'She’s getting a pen.', 'She’d like a photo. Of you.',
  'She’s got you on the fridge.', 'She picked up before it rang.', 'She says that’s lovely, and who’s this?', 'She’s put the kettle on for you.',
]));
/** `found` counts this one. The first three deserve the proper line. */
export const mumSays = (found: number) => (found <= 3 ? THRILLED : MUM());

/** For meetings already sat through. */
export const shortMeeting = deck(both(MEETING_SHORTS, [
  'Same as last time. Meeting closed.', 'Nothing to report. Reported.', 'This one could have been a note. It was.', 'Everyone’s busy. Good. Off you go.', 'Meeting moved to yesterday. You did well.',
  'Agenda: boxes. Any objections? No.', 'Chairs were put out. Chairs were put back.', 'We’ll circle back. We’ve circled back.', 'Quorum not reached. It’s just me.', 'Cancelled, due to the previous meeting.',
  'Let’s take this offline. Open the lid.', 'Minutes of the last meeting: long.',
]));
