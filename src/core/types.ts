/**
 * THE CONTRACT. Every system in the game talks through the types in this file.
 * Owner: integrator. Other modules import from here and never redefine these shapes.
 */

// ---------------------------------------------------------------- vocabulary

/** Common to rare. The order matters: the Regret Machine turns one into the next. */
export const RARITIES = ['sock', 'junk', 'slaps', 'ohno', 'mum'] as const;
export type Rarity = (typeof RARITIES)[number];

/** Boxes a player can take from the shelf. */
export const SHELF_BOXES = ['soggy', 'nice', 'gamer', 'corporate'] as const;
export type ShelfBoxId = (typeof SHELF_BOXES)[number];
/** 'pity' is earned; 'daily' comes from Daily Dennis. Neither is bought. */
export type BoxId = ShelfBoxId | 'pity' | 'daily';

export type ClueKind = 'shake' | 'sniff' | 'lick';
export type RunId = 'socks' | 'gloves';
export type ItemId = string;

// ---------------------------------------------------------------- content shapes (src/content)

export interface RarityDef {
  id: Rarity;
  name: string; // "Left sock", "Junk drawer", "Kinda slaps", "Oh no", "Call your mum"
  value: number; // lint before the box multiplier
  colour: string;
  /** A shape, so rarity is never shown by colour alone. */
  symbol: string;
}

export interface ItemDef {
  id: ItemId; // kebab-case, stable forever (saves and gift codes use it)
  name: string;
  rarity: Rarity;
  /** One or two deadpan sentences. */
  blurb: string;
  /** Short plain description of the picture, for screen readers. */
  alt: string;
  /** Only for socks: how to draw it. */
  sock?: { base: string; accent: string; pattern: SockPattern };
}
export type SockPattern =
  | 'stripes' | 'plain' | 'dots' | 'argyle' | 'hoops' | 'holes' | 'stars' | 'zigzag' | 'check' | 'toe'
  | 'patch' | 'flames' | 'waves' | 'hearts' | 'eyes' | 'lint' | 'halves' | 'grid' | 'fluffy' | 'invisible';

export interface BoxDef {
  id: BoxId;
  name: string;
  price: number;
  count: number;
  /** Items from this box sell for value x mult. */
  mult: number;
  /** Percent, in RARITIES order. Adds up to 100. The engine rolls from THIS table and the UI prints THIS table. */
  odds: readonly [number, number, number, number, number];
  tagline: string;
}

export type PerkKind =
  | 'sellBonus'      // rarity sells for +amount (0.10 = 10%)
  | 'boxDiscount'    // box costs amount less (0.05 = 5%)
  | 'pityFaster'     // pity limit is lowered by amount items
  | 'offerFloor'     // raccoon's lowest offer rises by amount (0.05 = 5 percentage points)
  | 'seasonBoost'    // +amount season damp per box
  | 'shelfSpace'     // +amount shelf spaces
  | 'ideaPrize';     // Idea of Dennis prizes pay +amount (0.10 = 10%)
export interface Perk { kind: PerkKind; amount: number; rarity?: Rarity; box?: ShelfBoxId }

export interface SetDef { id: string; name: string; items: ItemId[]; blurb: string; perk: Perk; perkText: string }

export type UpgradeEffect =
  | { kind: 'reelSpeed'; amount: number }     // reveals run this fraction faster, additive
  | { kind: 'extraClue'; amount: number }     // more clues per box
  | { kind: 'shelfSpace'; amount: number }
  | { kind: 'bulkSell' }                      // "sell duplicates" button
  | { kind: 'autoSort' }                      // "keep new, sell the rest" as the default loot button
  | { kind: 'bulkFeed' }                      // Regret Machine "fill it for me"
  | { kind: 'sockDrawer' }                    // left socks take no shelf space
  | { kind: 'offerFloor'; amount: number }
  | { kind: 'cosmetic' };                     // looks nice in the room
export interface UpgradeDef {
  id: string; name: string; price: number; blurb: string; effect: UpgradeEffect; effectText: string;
  /** Replaces the blurb once his sock is home. */
  blurbAfter?: string;
  /** Upgrade that must be owned first. */
  needs?: string;
}

/** A late present for Dennis. Never touches odds, prices or income. Given one after another, in order. */
export interface KeepsakeDef {
  id: string; name: string; price: number; blurb: string;
  /** What he says when he is given it, one bubble at a time. */
  moment: { text: string; mood: DennisMood }[];
  /** Said instead once his sock is home, where `moment` would no longer be true. */
  later?: { text: string; mood: DennisMood }[];
}

export interface AchievementDef {
  id: string; name: string; blurb: string;
  /** Shown before it is earned. */
  hint: string;
  test: (s: Readonly<GameState>) => boolean;
}

export type SeasonReward =
  | { kind: 'lint'; amount: number }
  | { kind: 'sock'; item: ItemId; laminated?: boolean }
  | { kind: 'sticker'; id: string };          // cosmetic sticker for Dennis's cardboard
export interface SeasonLevel { level: number; free: SeasonReward; fancy: SeasonReward; note?: string }

/** When a line may be said. Lines never hint at, or change, real odds. */
export type LineTrigger =
  | 'idle' | 'greeting' | 'return' | 'poked'
  | 'pick-soggy' | 'pick-nice' | 'pick-gamer' | 'pick-corporate' | 'pick-pity' | 'cant-afford' | 'shelf-full'
  | 'shake-yes' | 'shake-no' | 'sniff-yes' | 'sniff-no' | 'lick'
  | 'offer-low' | 'offer-high' | 'sold-unopened' | 'offer-refused'
  | 'opening' | 'near-miss'
  | 'got-sock' | 'got-junk' | 'got-slaps' | 'got-ohno' | 'got-mum' | 'got-new' | 'got-duplicate'
  | 'bad-streak' | 'pity-near' | 'pity-ready'
  | 'sold' | 'sold-lots' | 'kept' | 'favourite'
  | 'regret-feed' | 'regret-pull' | 'regret-two' | 'idea-found' | 'idea-deeper' | 'idea-kept' | 'idea-sock' | 'idea-bottom'
  | 'set-done' | 'upgrade' | 'season-level' | 'achievement' | 'daily' | 'gift' | 'shop-popup' | 'shop-no' | 'shop-yes'
  | 'lost-sock'      // his own lost sock. Quietly sincere. Ordered by `after`.
  | 'near-match'     // plain-left turned up: the exact mirror of his lost one
  | 'odds-up'        // the right sock odds doubled
  | 'ending' | 'after-ending' | 'gloves';
export type DennisMood = 'meh' | 'happy' | 'grin' | 'wow' | 'sulk' | 'burp' | 'suspicious' | 'sleepy' | 'tender';
export interface Line {
  id: string; on: LineTrigger; text: string; mood?: DennisMood;
  /** Left socks found before this line can appear. */
  after?: number;
  run?: RunId;
  /** An upgrade that has to be in the room, because the line talks about it. */
  needs?: string;
  /** Said about this one shop pop-up and no other. */
  popup?: string;
}

export interface ShopPopup {
  id: string; title: string; lines: string[]; was?: string; yes: string; no: string; small: string;
  /** Lint price of saying yes. 0 is allowed. The player always sees it and can always refuse. */
  price: number;
  /** What yes really gives. Always honest in `small` or `lines`, always silly. */
  gives: { kind: 'nothing' } | { kind: 'lint'; amount: number } | { kind: 'sticker'; id: string } | { kind: 'sock'; item: ItemId };
}

// ---------------------------------------------------------------- game state (saved as JSON)

export interface LootItem {
  uid: number;
  item: ItemId;
  mult: number;
  fav?: boolean;
  laminated?: boolean;
  /** Came from a gift code: worth 0 lint and the machine will not take it. */
  gift?: boolean;
}

export interface ClueResult {
  kind: ClueKind;
  /** shake: any Kinda slaps or better? sniff: any Oh no or better? */
  yes?: boolean;
  /** lick: rarity of one item in the box. */
  rarity?: Rarity;
}

/** A box in the player's hands. Contents are fixed the moment it is obtained. */
export interface HeldBox {
  uid: number;
  type: BoxId;
  paid: number;
  items: LootItem[];
  /** The right sock is in here, in place of one left sock. It is always revealed last. */
  right: boolean;
  /** Which item a lick describes. */
  lickIndex: number;
  /** Raccoon's price, rolled when obtained. null when he will not buy (Soggy, pity, daily, or the right sock is inside). */
  offer: number | null;
  /** If set, an Idea of Dennis is also inside. survives[i] says if going from depth i+1 to i+2 works. */
  idea: { survives: boolean[] } | null;
  clues: ClueResult[];
}

export interface IdeaState { depth: number; survives: boolean[]; status: 'choosing' | 'sock' | 'kept' | 'bottom' }

/**
 * shelf   choose a box
 * table   a sealed box is in hand: clue, raccoon, open
 * loot    contents are owned and in `tray`; the reveal is theatre over this phase. Decide keep/sell.
 * idea    an Idea of Dennis is on the floor
 * ending  the right sock is found
 */
export type Phase = 'shelf' | 'table' | 'loot' | 'idea' | 'ending';

export interface RunState {
  phase: Phase;
  lint: number;
  box: HeldBox | null;
  /** Freshly opened items awaiting a decision, in reveal order. */
  tray: LootItem[];
  /** Box type the tray came from. */
  trayFrom: BoxId | null;
  /** True until the UI says the reveal has been watched or skipped. */
  revealing: boolean;
  idea: IdeaState | null;
  /** An idea waiting until the loot is settled. */
  ideaNext: { survives: boolean[] } | null;
  /** Kept loot. */
  shelf: LootItem[];
  pity: number; // items since the last Oh no or better
  pityBoxes: number; // earned and unopened
  socksFound: number; // left socks (gloves) found this run; drives the right sock odds
  rightFound: boolean;
  /** Finished the ending sequence. */
  finished: boolean;
}

export interface Stats {
  opened: Record<BoxId, number>;
  found: Record<Rarity, number>;
  soldItems: number; soldUnopened: number; lintEarned: number; lintSpent: number;
  shakes: number; sniffs: number; licks: number;
  trades: number; tradeDoubles: number;
  ideasFound: number; ideasDeepest: number; ideasLost: number;
  pityBoxes: number; popupsSeen: number; popupsYes: number; popupsNo: number;
  gifts: number; giftsMade: number; dailies: number; meetings: number;
  pokes: number; bestSale: number; longestDry: number; playMs: number;
}

export interface Settings {
  music: number; sfx: number; voice: number; // 0..1
  muted: boolean;
  motion: 'system' | 'reduced' | 'full';
  subtitles: boolean;
  quickReveals: boolean; // always skip to the result
  popups: boolean; // shop pop-ups on or off
  textSize: 'normal' | 'large';
  highContrast: boolean;
  letterKeys: boolean; // shortcuts on single letters and digits
}

export interface DailyState { date: string; picked: number[]; done: boolean }

export interface GameState {
  version: number;
  createdAt: number;
  /** Saved so that reloading never re-rolls. */
  rng: [number, number, number, number];
  nextUid: number;
  run: RunId;
  runs: { socks: RunState; gloves: RunState | null };
  /** Item id to number found, over both runs. The album. */
  album: Record<ItemId, number>;
  setsDone: string[];
  upgrades: string[];
  /** Presents for Dennis, in the order given. */
  keepsakes: string[];
  achievements: string[];
  season: { damp: number; level: number; fancy: boolean };
  stickers: string[];
  smallDennis: boolean;
  daily: DailyState | null;
  redeemed: string[];
  stats: Stats;
  settings: Settings;
  /** Boxes opened in total when the last shop pop-up was answered. Pop-ups are paced by boxes, never by a clock. */
  popupAt: number;
  /** Teaching steps seen, e.g. 'clue', 'raccoon', 'machine'. */
  seen: string[];
}

// ---------------------------------------------------------------- actions and events

export type Action =
  | { type: 'take'; box: ShelfBoxId | 'pity' }
  | { type: 'clue'; clue: ClueKind }
  | { type: 'sellUnopened' }
  | { type: 'open' }
  | { type: 'revealDone' }
  /** Settle the tray: these uids are sold, everything else is kept. Refused if the rest does not fit the shelf. */
  | { type: 'settle'; sell: number[] }
  | { type: 'sell'; uids: number[] }
  | { type: 'favourite'; uid: number; on: boolean }
  | { type: 'trade'; uids: number[] }
  | { type: 'ideaDeeper' } | { type: 'ideaKeep' } | { type: 'ideaDone' }
  | { type: 'upgrade'; id: string }
  | { type: 'keepsake'; id: string }
  | { type: 'buyFancy' }
  | { type: 'popup'; id: string; yes: boolean }
  | { type: 'dailyOpen'; date: string; index: number }
  | { type: 'redeem'; code: string }
  | { type: 'giftMade' }
  | { type: 'poke' }
  | { type: 'seen'; key: string }
  | { type: 'settings'; patch: Partial<Settings> }
  | { type: 'tick'; ms: number } // play time only. Never pays anything.
  | { type: 'endingDone' } | { type: 'startGloves' } | { type: 'switchRun'; run: RunId };

export type RefusalReason =
  | 'phase' | 'lint' | 'shelf-full' | 'favourite' | 'not-found' | 'clues' | 'mixed' | 'top-rarity'
  | 'owned' | 'needs' | 'code' | 'code-used' | 'daily' | 'locked';

export type GameEvent =
  | { type: 'refused'; reason: RefusalReason; need?: number }
  | { type: 'took'; box: HeldBox }
  | { type: 'clued'; result: ClueResult }
  | { type: 'soldUnopened'; amount: number; fraction: number }
  | { type: 'opened'; from: BoxId; items: LootItem[]; right: boolean; fresh: ItemId[] }
  | { type: 'sold'; count: number; amount: number }
  | { type: 'kept'; count: number }
  | { type: 'traded'; rarity: Rarity; got: LootItem[]; fresh: ItemId[] }
  /** `item` is the consolation left sock when status is 'sock'. It is already on the shelf (or sold if there was no room). */
  | { type: 'idea'; depth: number; prize: number; status: IdeaState['status']; item?: LootItem }
  | { type: 'pityEarned' }
  | { type: 'oddsUp'; oneIn: number }
  | { type: 'setDone'; id: string }
  | { type: 'achievement'; id: string }
  | { type: 'seasonLevel'; level: number }
  | { type: 'upgraded'; id: string }
  | { type: 'keepsake'; id: string }
  | { type: 'daily'; index: number; items: LootItem[]; done: boolean }
  | { type: 'gifted'; item: LootItem }
  | { type: 'popupResult'; id: string; yes: boolean }
  | { type: 'rightSock' }
  | { type: 'finished' };

/** Pure: never mutates `state`. A refused action returns the SAME state object and one 'refused' event. */
export type Reduce = (state: GameState, action: Action) => { state: GameState; events: GameEvent[] };
