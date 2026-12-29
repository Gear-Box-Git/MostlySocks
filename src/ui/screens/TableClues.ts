/** What the clues ask and what they found out, in words. Always the plain truth about the box. */
import { BOXES, RARITIES, RARITY, rarityOf, type ClueResult, type HeldBox, type Rarity } from '../../core';

export const FLOOR: Record<'shake' | 'sniff', Rarity> = { shake: 'slaps', sniff: 'ohno' };
const from = (kind: 'shake' | 'sniff') => RARITIES.slice(RARITIES.indexOf(FLOOR[kind]));
/** The least a thing like that sells for out of this box. Nothing of a lower sort in the same box reaches it. */
export const worth = (box: Pick<HeldBox, 'type'>, kind: 'shake' | 'sniff') => RARITY[FLOOR[kind]].value * BOXES[box.type].mult;

const ONES = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const word = (n: number) => (n < 20 ? ONES[n]! : ['twenty', 'thirty', 'forty'][Math.floor(n / 10) - 2]! + (n % 10 ? `-${ONES[n % 10]}` : ''));
/** Up to three as it is, and after that to the nearest five: 4 to 7 is "five", 8 to 12 is "ten". */
export const rough = (n: number) => (n <= 3 ? n : Math.round(n / 5) * 5);
/** For a big box, where yes or no says nothing: about how many there are, counted from what is really in it. */
export function roughly(box: Pick<HeldBox, 'items'>, kind: 'shake' | 'sniff'): string | null {
  if (box.items.length < 40) return null;
  const n = box.items.filter((l) => from(kind).includes(rarityOf(l.item))).length;
  return n ? `About ${word(rough(n))}.` : null;
}

export interface Truth { title: string; text: string; good: boolean; /** The answer in a word or two, for the used button. */ short: string }
export function truth(box: Pick<HeldBox, 'type' | 'items'>, c: ClueResult, name: (r: Rarity) => string): Truth {
  if (c.kind === 'lick') return { title: 'One tastes like', text: `One item is: ${name(c.rarity!)}`, good: c.rarity !== 'sock', short: name(c.rarity!) };
  const n = c.yes ? roughly(box, c.kind) : null; const least = worth(box, c.kind).toLocaleString('en-AU');
  const text = c.yes ? (n ? `${n.slice(0, -1)}, worth ${least} or more` : `Worth ${least} or more, in there`) : `Nothing worth ${least} or more`;
  const title = c.kind === 'shake' ? (c.yes ? 'It rattles' : 'Just a flump') : c.yes ? 'Oh. Oh no.' : 'Smells safe';
  return { title, text, good: !!c.yes, short: c.yes ? (n ? n.slice(0, -1) : 'Yes') : 'No' };
}
