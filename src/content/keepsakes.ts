import type { DennisMood, KeepsakeDef } from '../core/types';
import { curl } from './curl';

type Beat = [text: string, mood: DennisMood];
const says = (beats: Beat[]) => beats.map(([text, mood]) => ({ text: curl(text), mood }));
const gift = (id: string, name: string, price: number, blurb: string, moment: Beat[], later?: Beat[]): KeepsakeDef =>
  ({ id, name, price, blurb: curl(blurb), moment: says(moment), ...(later && { later: says(later) }) });

/**
 * Presents for Dennis. They do nothing at all, except to Dennis. Bought in this order, one at a time.
 * In the simulator, someone who buys them as they come gives about five before the ending. The last costs more than the window.
 * They start silly and end up being about the sock, but never give away how it was lost: the story does that.
 */
export const KEEPSAKES: KeepsakeDef[] = [
  gift('night-light', 'Night Light', 27000, "Shaped like a moon that has had a nice dinner.", [
    ["A night light. That's for the moth, that is. The moth gets nervous.", 'suspicious'],
    ["Leave it on, though. In case the moth wakes up and starts thinking.", 'tender'],
  ]),
  gift('fan-photo', 'Framed Photo of the Fan', 31000, "The fan is right there. This is the fan on a good day.", [
    ["That's the fan, in a frame. And that's the fan, over there, being the fan.", 'happy'],
    ["It was younger then. Same one speed. It was so excited about it.", 'happy'],
    ["Nobody's ever taken one of me on purpose. It's fine. Look at it go.", 'tender'],
  ]),
  gift('doormat', 'Doormat That Says OH', 37000, "They had run out of WELCOME. This is closer to how he says it.", [
    ["A mat. That's what people get when they think somebody's coming back.", 'wow'],
    ["It says OH. That's exactly what I'd say.", 'happy'],
    ["You can wipe your feet. You don't have to. I'd just like to see it done.", 'tender'],
  ]),
  gift('second-peg', 'A Second Peg', 46000, "Sold with a first peg, so neither of them has to explain.", [
    ["Two pegs. On a string. You'd only want two if you had two of something.", 'suspicious'],
    ["I don't. Have two of something. I'm just saying what they're for.", 'meh'],
    ["I'll keep them dusted.", 'tender'],
  ], [
    ["Two pegs. And we've got two of something. That's never come up before.", 'happy'],
    ["I counted it through again. Two and two. It works out.", 'tender'],
  ]),
  gift('umbrella', 'An Umbrella, the Outdoor Sort', 55000, "Goes up, stays up. He has asked for it to hang where he can see it.", [
    ["That'd keep two boxes dry, if they liked each other.", 'happy'],
    ["It was raining, the day we moved. Nobody thinks to hold one over a box.", 'sleepy'],
    ["You would, though. I had you down as somebody who would.", 'tender'],
  ]),
  gift('tissue-paper', 'Fresh Tissue Paper', 70000, "Two sheets. He only mentioned the one, and then he went quiet.", [
    ["Oh, that's the good sort. It whispers.", 'wow'],
    ["There's something I keep wrapped, right at the bottom. The old sheet's thin from checking.", 'sleepy'],
    ["You got two sheets. I'm going to look at the wall for a minute.", 'tender'],
  ], [
    ["Two sheets. One each. They'd share, but they shouldn't have to.", 'tender'],
    ["Listen to it. That's the sound of nothing being missing.", 'happy'],
  ]),
  gift('cushion', 'A Cushion With Two Dents', 90000, "It came like that. Nobody at the shop could say who had been sitting on it.", [
    ["I don't get it out, usually. But it ought to have somewhere soft.", 'sleepy'],
    ["That's my one. The left one. It's never been any trouble.", 'tender'],
    ["It's in the one dent. I haven't said anything to it about the other dent.", 'tender'],
  ], [
    ["Two dents. They've both had a go, and then they swapped.", 'happy'],
    ["I could watch that all day. I've got all day. I'm a box.", 'tender'],
  ]),
  gift('ramp', 'A Small Ramp', 180000, "For four steps. There are no steps here. It cost more than the window.", [
    ["It's a ramp. We haven't got any steps.", 'meh'],
    ["There were four, at the old place. I went down them quite fast. I think about it.", 'sleepy'],
    ["It can't do anything about those. Lean it up where I can see it anyway.", 'tender'],
  ], [
    ["A ramp. In case any of us goes anywhere, ever again, with anything in us.", 'happy'],
    ["We're not going anywhere. But we'd be so smooth about it.", 'tender'],
  ]),
];
