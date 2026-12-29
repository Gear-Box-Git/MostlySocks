import type { ItemId } from '../core/types';

export interface MeetingDef { title: string; beats: string[]; minutes: string }

/** Corporate Dennis says each beat in turn, then hands over the report. */
export const MEETINGS: MeetingDef[] = [
  { title: 'Quarterly Damp Review', beats: ['Damp is up.', 'We did not want damp to be up.', 'I’ve made a chart. The chart is also damp.'], minutes: 'Agreed to look at the wall. Wall looked at.' },
  { title: 'Meeting to Name the Meeting', beats: ['Suggestions so far: “Meeting”.', 'Someone wrote “Gravy”.', 'Let’s put it to a vote. I’m the only one with a mouth.'], minutes: 'The meeting is now called Gravy.' },
  { title: 'Synergy, and Where We Left It', beats: ['Has anyone seen the synergy?', 'It was on the side, near the kettle.', 'If you took it, just bring it back. No questions.'], minutes: 'Synergy not located. Kettle also missing.' },
  { title: 'Your Performance Review', beats: ['Strengths: opens boxes.', 'Areas for growth: opens boxes.', 'Overall you’ve scored a “person”.'], minutes: 'Employee was given a biscuit. Biscuit was later taken back.' },
  { title: 'The Lunch Incident', beats: ['We all know what happened to the lasagne.', 'I’m not going to name anyone.', 'It was me. I’m a box. Things get put in me.'], minutes: 'Lasagne has been promoted.' },
  { title: 'Strategic Vision, Page 1 of 212', beats: ['Our vision is forty items in a box.', 'Our mission is this box.', 'Pages two onwards are a picture of a yacht.'], minutes: 'Vision adopted. Yacht noted.' },
  { title: 'Fire Drill (Seated)', beats: ['In the event of fire, I am the fire.', 'Please walk calmly away from the cardboard.', 'Good. Now come back. It was only a drill, and I’m lonely.'], minutes: 'Everybody survived. One person enjoyed it.' },
  { title: 'Budget', beats: ['We had five thousand lint.', 'You just gave it to us.', 'We’ve spent it on this meeting.'], minutes: 'The budget balances if you hold it at one end.' },
  { title: 'Lefts: A Path Forward', beats: ['Our stock is largely left.', 'Consultants advise fewer lefts.', 'We asked the consultants to go. They turned left.'], minutes: 'No change to lefts.' },
  { title: 'Team Building', beats: ['Fall backwards and I’ll catch you.', 'I’ve just remembered about my arms.', 'Let’s all say one nice thing about tape.'], minutes: 'Tape was very moved.' },
  { title: 'Any Other Business', beats: ['We’ll start with any other business.', 'There’s a goose at reception.', 'The goose says it has a ten o’clock.'], minutes: 'The goose is now a partner.' },
  { title: 'Reply All', beats: ['Somebody replied to all.', 'Then everyone replied, asking everyone to stop.', 'That was in April. It’s nearly finished.'], minutes: 'Minutes sent to all. We’re so sorry.' },
  { title: 'Rebranding Workshop', beats: ['The agency suggests we’re not a box.', 'We’re “a journey with corners”.', 'It cost nine thousand lint and they kept the pen.'], minutes: 'Still a box. New pen required.' },
  { title: 'A Quick One Before You Go', beats: ['This won’t take a moment.', 'That was the moment.', 'Thank you. It’s the longest anyone’s stayed.'], minutes: 'Meeting closed early. Dennis waved a flap.' },
];

/** Printed on the certificate for each Call your mum item. */
export const CERTIFICATES: Record<ItemId, string> = {
  'pigeon-law': 'This pigeon has passed the bar. It landed on it first, had a look round, and then passed it.',
  'moon-deed': 'The holder owns a bit of the moon and is responsible for mowing it.',
  'golden-toastie': 'Examined on both sides by a panel of hungry people. The panel wept. The panel was then given crackers.',
  'lighthouse-small': 'Fully working. Point away from bedrooms. Ships may visit; offer them something.',
  'horse-astronaut': 'For services to going up. This horse has seen the whole Earth and thought it looked like a good paddock.',
  'whale-letter': 'Delivered by hand, more or less. It says: thinking of you. Sorry about the boat. Come in the summer.',
  'volcano-pet': 'Has completed Level 1 Obedience: sit, stay, and don’t.',
  'crown-cardboard': 'Whoever wears this is ruler of all boxes, until it rains.',
  'cloud-licence': 'Valid for cumulus and light drizzle. The holder must not drive while daydreaming, or must only drive while daydreaming. The print is smudged.',
  'grandfather-clock': 'Keeps good time and wants to know if you’re keeping yours. Winds down about nine with a blanket.',
  'sun-spare': 'One sun, spare, in working order. Fits most skies. Dennis has asked you to hold it a bit further from him.',
  'perfect-biscuit': 'Dunked for eleven seconds before witnesses. It came out whole. One witness has since gone back to university.',
};
