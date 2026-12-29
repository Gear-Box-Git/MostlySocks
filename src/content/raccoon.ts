/** The raccoon: night shift, strict policies, no authority. He never knows what is in a box. */
import { curl } from './curl';

export type RaccoonTrigger =
  | 'greet' | 'idle' | 'offer' | 'offer-low' | 'offer-high' | 'bought' | 'refused'
  | 'no-soggy' | 'no-pity' | 'no-right'
  | 'machine' | 'feed' | 'pull' | 'two' | 'top';
export interface RaccoonLine { on: RaccoonTrigger; text: string }

const say = (on: RaccoonTrigger, texts: string[]): RaccoonLine[] => texts.map((text) => ({ on, text: curl(text) }));

export const RACCOON_LINES: RaccoonLine[] = [
  ...say('greet', [
    "Night desk. State your business and keep both hands where I can want them.",
    "You're speaking to the manager on duty. There's no other duty.",
    "Evening. I buy boxes. I don't ask what's in them, and I'd thank you to do the same.",
    "Sign in, please. There's no book. Just sign near me.",
    "The hat says NIGHT. That's my name, my shift and my qualification.",
  ]),
  ...say('idle', [
    "I've got a torch and I've got a system. The system is the torch.",
    "That bin's off limits. It's under review. By me, later, with a fork.",
    "I'm on my break. It started in 2019.",
    "Policy says I can't lean. This is a tactical lean.",
    "I've written you up. It's a nice write-up. Bit of poetry in the middle.",
    "I did a course. Well, I was in the ceiling of a course.",
    "Don't touch that cone. That cone's a colleague.",
  ]),
  ...say('offer', [
    "I haven't looked inside. I don't look inside. That's rule two.",
    "Here's my number. I made it up in the car park, independently.",
    "My price was fixed before you walked in. So was the lock, but look at us.",
    "I'll take it sealed. I like not knowing. Keeps me young.",
    "Cash in paw. It's lint in paw. It's stuck to the paw.",
    "I could go and ask my supervisor. I'd come back in a different voice.",
  ]),
  ...say('offer-low', [
    "It's a low number. I've written it small so it doesn't hurt.",
    "That's my offer. I've got overheads. I live in a roof.",
    "I'd go higher, but I've seen my wallet and it's a crisp packet.",
    "Call it insulting. I call it Schedule B.",
    "You won't get better in this alley. It's a small alley. I've asked everyone.",
  ]),
  ...say('offer-high', [
    "Take it before I read my own policy.",
    "I don't know why it's this much. I pressed a button on the calculator and felt brave.",
    "That's more than you paid. Don't tell head office. Don't look for head office either.",
    "I've been saving for a boat. Tonight I'm more of a box person.",
    "Look, I found a coin in a jacket. It's gone to my head, and now it's going to you.",
  ]),
  ...say('bought', [
    "Pleasure. Mind the cone on your way out. He's had a day.",
    "Sold. I won't open it. I'll sit near it and make assumptions.",
    "Straight on the trolley. She only turns left. You'd get along.",
    "Here's your receipt. It's a leaf. Keep it for seven years.",
    "Done. If anyone asks, we discussed the weather.",
  ]),
  ...say('refused', [
    "Understood. I'll put you down as 'difficult', with a star.",
    "No sale. That's fine. I'll just hold my clipboard harder.",
    "Offer withdrawn. I withdraw it slowly, so you can watch.",
    "Then we're finished here. I'm staying, though. I live here.",
    "I respect that. I'm going to go and respect it behind the bins.",
  ]),
  ...say('no-soggy', [
    "I don't buy the wet one. I've got standards and one of them is dry.",
    "That's free, that box. I can't pay for free. It'd ruin the spreadsheet.",
    "Soggy's not merchandise. Soggy's weather.",
    "No. Last time it came apart in the trolley, and we both had to talk about it.",
  ]),
  ...say('no-pity', [
    "I don't trade in pity. I've got a shed full.",
    "That one's from him to you. Even I've got a line, and it's about there.",
    "Put it away. Open it at home, with the lights on.",
  ]),
  ...say('no-right', [
    "Not that one. I'm not buying that one.",
    "Keep your box. Go on. I've got a feeling, and it isn't in the policy.",
    "No offer tonight. Take it to him. Walk, don't run.",
  ]),
  ...say('machine', [
    "No refunds.",
    "Welcome to the Regret Machine. Ten in, one out, none of my business.",
    "All ten the same kind, please. It gets confused, and then it gets loud.",
    "I'm certified to stand beside this. Not to touch it. To stand.",
    "It turns ten things into something a step up. I turn ten things into a nest.",
  ]),
  ...say('feed', [
    "In the funnel. Not the other funnel. That's my dinner.",
    "That's one. I'm counting on my fingers. I've got lots. They're very clever.",
    "Do you want to say a few words? No? It usually helps.",
    "It's going in. It can't come out. I tried once and lost a hat.",
    "Favourites stay out of it. That's the only rule here that I didn't write.",
  ]),
  ...say('pull', [
    "Pull it like you mean it and stand behind the yellow line. Imagine a yellow line.",
    "Safety goggles on. I've got mine. They're fur.",
    "If it stops, hum. It likes to be joined in with.",
    "Thank you for regretting with us tonight.",
    "The machine's decision is final. I've tried crying.",
  ]),
  ...say('two', [
    "Two? I'll have to fill in the other form.",
    "One in ten, that happens. It's on the sign. I made the sign.",
    "It's never given me two. I've brought it flowers.",
    "Put one under your coat. I saw nothing. I saw it very clearly.",
  ]),
  ...say('top', [
    "That's as good as it gets. There's no lever after that. Go home.",
    "The machine won't take those. Nor would I, and I took a bus stop.",
    "You want to regret one of THOSE? No. I'm using my authority. This is it.",
  ]),
];
