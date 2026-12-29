# Architecture and contracts

Mostly Socks is a static web app: TypeScript, Preact with signals, Vite. No server, no network calls, no tracking. The hosted
build and the offline download (one HTML file) come from the same source. All art is SVG drawn in code; all audio is synthesised with Web Audio.

`src/core/types.ts` and `src/core/tables.ts` are the contract. Change them only through the integrator.

## Decisions
- **Outcomes first, theatre second.** `take` rolls and saves the contents, the raccoon's price, the lick and any nested boxes. `open` hands the items over at once
  (phase `loot`, `revealing: true`), then the UI plays the reveal. Closing the tab mid-reveal loses nothing.
- **RNG** is sfc32, its state is in the save, so reloading never re-rolls.
- **Right sock:** each left sock rolled from a normal box has the live chance (1 in 10,000,000, doubling every 500 found, certain on the 9,000th). It replaces that sock and is revealed last. Daily and gift items never contain it, and those screens say so.
- **Multiplier:** loot remembers its box's multiplier, so an item is worth `value x mult x (1 + sellBonus)`, rounded. The Regret Machine's result takes the LOWEST multiplier fed in. No action can be repeated for unlimited lint.
- **Shelf:** 60 spaces for kept loot. Taking a bought box is refused when the shelf is over 90% full or lint is short; Soggy and pity are always allowed. Settling the tray is refused only if the kept part does not fit. Favourites can use at most half the shelf, so there is always room.
- **Gamer updates:** Gamer Dennis unwraps after 70 boxes, one "update" per box opened. Without this one lucky early find skips the shelf at five minutes. It counts boxes, never time, and the shelf says so.
- **Gift codes** make a copy worth 0 lint that can't be traded. Each code works once per save.
- **Season damp:** one per item opened. Levels are real up to 50. The "of 900" is the joke, and the credits of the pass say so.
- **Popup lint gifts** are small and pop-ups are rate limited by boxes opened, never by a clock.
- **Keepsakes:** eight presents for Dennis, unlocked once ten upgrades are owned. They give things to save for late on and change no odds, prices or space.
- **Talk:** `line()` deals from shuffled bags. `story()` tells Dennis's lost-sock story in order, at most one line every five boxes (three in the gloves run).
- **Mostly Gloves** is a second `RunState`: fresh lint and shelf, shared album, upgrades and settings. Sock names and art are swapped for gloves.

## Module APIs (stick to these names)

`src/core/index.ts` exports: `newGame(seed?: number, now?: number): GameState`, `reduce: Reduce`, everything in `tables.ts` and `types.ts`, and
selectors, all pure: `run(s): RunState`, `rightOdds(s): {p:number; oneIn:number; found:number; guaranteedIn:number}`, `pityLimit(s)`, `priceOf(s, box)`, `shelfCap(s)`, `shelfUsed(s)`,
`itemValue(s, loot): number`, `cluesAllowed(s): number` (base 1, max 3), `ideaPrize(s, depth): number`, `offerRange(s): {min,max}`, `canTake(s, box): RefusalReason|null`, `setProgress(s, setId): {have:number; of:number}`,
`seasonProgress(s): {level:number; damp:number; need:number}`, `revealSpeed(s): number` (1 = normal, bigger = faster), `has(s, upgradeEffectKind): boolean`.
Save: `serialise(s): string`, `parseSave(text): {ok:true; state} | {ok:false; reason:string}` (validates everything, migrates old versions, never throws), `exportCode(s)`, `importCode(text)`.
Daily: `dailyBoxes(date: 'YYYY-MM-DD'): {items: ItemId[]}[]` (ten, same for everyone). Gifts: `makeGift(item, from?: string): string`, `readGift(code): {ok:true; item; from} | {ok:false; reason}` with a checksum and plain, readable text.

`src/content/index.ts` exports: `ITEMS: ItemDef[]` (122: 40/30/24/16/12), `ITEM: Record<ItemId, ItemDef>`, `ITEMS_BY_RARITY`, `RIGHT_SOCK_ITEM`, `GLOVES: ItemDef[]` (rarity 'sock', ids `glove-...`, 16), `SETS` (12), `UPGRADES` (15), `ACHIEVEMENTS` (40), `SEASON` (50 levels), `POPUPS` (20+), `LINES` (350+ Dennis lines), `RACCOON_LINES: {on:string; text:string}[]`, `MEETINGS` (12+ short agendas: `{title:string; beats:string[]; minutes:string}`), `CERTIFICATES: Record<ItemId,string>` for every `mum` item, `CREDITS`, `STICKERS: {id,name}[]`.

`src/art/index.ts` exports Preact components, all pure SVG, `aria-hidden` unless `title` is passed:
`<Dennis skin mood open? size? look? talking? stickers? tie?/>` skin: `'soggy'|'nice'|'gamer'|'corporate'|'idea'|'pity'|'tiny'`; `mood: DennisMood`; `look: number` -1..1; blinks and breathes in CSS;
`<Raccoon mood?: 'cool'|'smug'|'shock' talking? size?/>`, `<Sock base accent pattern mirrored? laminated? size?/>`, `<Glove .../>` same props, `<ItemArt id size? laminated?/>` (any item id), `<Rays colour colour2 spin?/>` (sunburst that fills its positioned parent), `<LintIcon/>`, `<Hand/>`, `<RegretMachine lever: 0..1 lamp: 'idle'|'busy'|'done' label/>`, `<Room upgrades: string[] socks: number stickers/>`, `<Tongue/>`, `<Icon name/>` for UI icons, `<Logo/>`.
`src/art/items/*.tsx` export `Record<ItemId, () => JSX.Element>`, each drawn in viewBox `-60 -60 120 120`, no ids, `<defs>`, filters or gradients.

`src/audio/index.ts` exports `audio`: `unlock()`, `setVolumes(settings)`, `music(scene: MusicScene)`, `sfx(name: SfxName, opts?: {pitch?:number; pan?:number; delay?:number})`, `fanfare(rarity)`, `mumble(text, mood, who?: 'dennis'|'raccoon')`, `cutMusic(ms)`, `suspend()`, `resume()`. Safe to call before unlock or without Web Audio. Types in `src/audio/names.ts`.

`src/app/store.ts` (integrator): signals `game`, `screen`, `lastEvents`, `say`; `dispatch(action)`, `go(screen)`, `line(trigger)`. Screens read signals and dispatch; they never touch localStorage or the reducer.
`src/ui/kit.tsx` (integrator): `Button`, `Tag`, `Panel`, `Bubble`, `Modal`, `Meter`, `Fmt`, `ItemCard`, `RarityMark`, hooks `useReducedMotion`, `useKeys`, `useLayout()` returning `'phone'|'desktop'`.

## Look
Bold flat cut paper. No outlines except where the reference has them, no gradients, no blur, no drop shadows beyond a flat offset. Yellow #ffdd1f, pink #ff4f9a, cardboard #d79a55 / shade #b87a3a / light #efbd7c, ink #2a1608, cream #fff3dc, violet #8b5cf0, lime #c6f135 (main actions only), blue #18b7e8, red #e8372c, orange #ff9326.
Titan One for headings, labels and buttons; Nunito for body text. Ink on yellow, pink, lime, cream; cream on ink, dark blue, brown. Never cream or white body text on pink, violet or teal unless it reaches 4.5:1 (check it).
Animate transform and opacity only.

## Voice
Deadpan, warm, a bit tired. Short sentences. Australian spelling. Family-safe. Never cruel to the player, never horny, no brand names, no memes, no real people, no gambling words (no spin, jackpot, bet, slot, casino, roll). Specific beats random: "bees, unsorted" is funny, "lol cheese" is not.
