import { curl } from './curl';

export interface Headline { text: string; /** Makes sense on the very first sock, when there is no "again" yet. */ first?: true }

/** Stamped over a plain left sock. Deal them from a shuffled deck, and leave plenty of socks without one. */
export const SOCK_HEADLINES: Headline[] = [
  { text: 'Left sock. Again.' },
  ...['A sock. A left one.', "It's a left sock.", 'Sock. Left. Yes.', 'Left, and proud of it.', 'Half a pair.', 'One for the left foot.', 'A sock, singular.',
    'It was a sock.', 'Sock. No comment.', 'Left-footed. Sorry.', "Well, it's knitted."].map((text): Headline => ({ text: curl(text), first: true })),
  ...['Left, as usual.', 'Another left sock.', 'Still left.', 'More sock.', 'Sock, as foretold.', 'Left. We checked twice.', 'Left again. Sorry.',
    'Same foot as last time.', 'Not the right one.', 'Oh good, a sock.', 'Left sock. Act surprised.', 'The pile grows.', 'Sock. You knew.', 'Left sock. Bless it.',
    'Left, for a change. No.', 'Sock again. Hello, sock.', 'A left turn for the worse.', "That's a sock, that is.", 'Sock. Carry on.', 'The foot remains left.',
    'And then, a sock.', 'Guess which foot.'].map((text): Headline => ({ text: curl(text) })),
];

/** For a near miss that wasn't. The first is the owner's, so use it most. */
export const NEAR_STAMPS: string[] = ['SO CLOSE', 'NEXT DOOR', 'JUST VISITING', 'IT WAVED', 'WRONG STOP', 'MISSED BY A TOE', 'NICE TRY, TONGUE', 'IT LIVES THERE', 'ALMOST, BUT NO'];

/** What your mum said. The first is for the first few; after that, deal the rest. */
export const MUM_CAPTIONS: string[] = [
  "She'll be thrilled.", "She's written it on the calendar, in pen.", "She's told next door. Next door is sitting down.", "She says that's lovely, and have you got a coat on?",
  "She's got her glasses on for this one.", 'She turned the telly down.', 'She wants to know what it goes with.', "She's cleared a space on the mantelpiece already.",
  'She always said you would. She never said what.', "She's told your aunt, slightly wrong.", "She's asked if you can bring it on Sunday.", 'She used your whole name, but the good way.',
  "She's gone quiet. She's just finding a tissue.",
].map(curl);
