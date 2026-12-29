import type { ItemId } from '../core/types';
import { curl } from './curl';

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
  // The second dozen pick up where the first left off: they are shown in order, so the goose's career makes sense.
  { title: 'Quarterly Damp Review, Continued', beats: ['Damp is down.', 'It’s down there, by the skirting board.', 'It was up. Then it slid.'], minutes: 'Wall thanked for its service.' },
  { title: 'Welcoming Our New Partner', beats: ['As you know, the goose is now a partner.', 'It’s asked for a corner office.', 'I’ve only got corners. I’ve given it two.'], minutes: 'Goose settled in. Dennis now slightly round.' },
  { title: 'Health and Safety', beats: ['There’s been one incident.', 'A box was described as “just a box”.', 'I’m fine. I’ve filled in the form. I’ve filled it in inside me.'], minutes: 'Incident closed. Lid also closed.' },
  { title: 'Kettle: An Update', beats: ['We’ve found the kettle.', 'It was in the synergy.', 'We haven’t got time to go into what that means.'], minutes: 'Tea at three. Bring your own synergy.' },
  { title: 'Your New Manager', beats: ['You’ll remember the lasagne.', 'It’s been doing very well upstairs.', 'It has layers we didn’t know about.'], minutes: 'Everyone now reports to the lasagne.' },
  { title: 'Goose: The First Ninety Days', beats: ['Revenue is up.', 'Bread is down.', 'Nobody is linking the two out loud.'], minutes: 'Bread written off. Goose looked at the ceiling.' },
  { title: 'Save the Date', beats: ['We need to pick a date for the calendar meeting.', 'I’ve got no calendar until we’ve had it.', 'I’m free, though. I’m a box.'], minutes: 'Date saved. Nobody knows from what.' },
  { title: 'The Name, Revisited', beats: ['Some people are unhappy with “Gravy”.', 'The other option was “Gravy Two”.', 'I counted the votes. There was one. I counted it again.'], minutes: 'Still Gravy.' },
  { title: 'Lost Property Audit', beats: ['One umbrella. One thermos. Several thousand left socks.', 'Nobody’s claimed them.', 'I put a sign up. I check it most days.'], minutes: 'Sign to stay up.' },
  { title: 'A Message From the Goose', beats: ['Honk.', 'I’ve been asked to read that again with more feeling.', 'Honk.'], minutes: 'Carried unanimously. We were frightened.' },
  { title: 'Exit Interview', beats: ['What did you like least about the box?', 'I’ve put “the corners”. You didn’t have to say it.', 'You’re not leaving, are you? It’s only a practice.'], minutes: 'Nobody left. Dennis relieved.' },
  { title: 'Farewell to the Goose', beats: ['The goose is leaving us, to go south.', 'It says it isn’t about us.', 'It’s taken the whiteboard.'], minutes: 'Card signed. One of the signatures is a beak.' },
];

/** One line, for a meeting the player has already sat through. */
export const MEETING_SHORTS: string[] = [
  'Same as last time. Meeting closed.', "Nothing's changed since the last one. I checked. It was quick.", "Everyone's here? Good. That's the meeting.",
  'I had the minutes printed in advance. They were right.', 'The kettle sends its apologies.', 'All in favour of skipping this? Carried.', 'Item one: lid. No item two.',
  'We tried an email. It came back as a meeting.', "The projector's broken, so picture a bar chart. Thank you.", "Today's update is that there was one.",
  "I'll keep this brief. That was it.", "Stand-up meeting. I've been standing since Monday.", 'The agenda blew away. I let it.', 'Please refer to your previous facial expression.',
  'Five seconds of silence for the budget.', 'The lasagne says well done, everybody.', "We've gone paperless. I'm trying not to take it personally.",
  'Motion to open the box. The tie seconds it.', 'Good meeting, everyone. Everyone is you.', "I've got nothing. I put the tie on for nothing.",
].map(curl);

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
