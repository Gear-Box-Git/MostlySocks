# Notes for building screens

- Screens live in `src/ui/screens/<Name>.tsx` and import their own `<Name>.css`, every selector prefixed by the screen's own class. Read `src/app/store.ts`, `src/ui/kit.tsx`, `src/ui/theme.css`, `src/ui/App.tsx` first and use them. Put `position:absolute; inset:0` on the screen root (or `.scroll` with `.wrap` for long pages). The HUD and navigation are drawn by App.
- Phone (390x844, down to 320x568, and landscape 844x390) and desktop (1280x800 up to 1920x1080) are separate designs, chosen with `useLayout()`. Key actions sit under the thumb on phones. Nothing important may be clipped or need page zoom; `html.large-text` must still work.
- Every control: real button, 44px or more, visible label, sensible focus on arrival (move focus to the screen's main action or heading after a phase change, because the old button is gone), Enter confirms, arrows browse. Results go to `announce()`. Contrast 4.5:1 (3:1 for large display text), no colour-only cues.
- Animate transform and opacity only, prefer CSS or the Web Animations API, stop timers and animations on unmount, honour `useReducedMotion()` with a proper still version.
- Preact 11 does not add `px` to numeric styles: write `'10px'`.
- Dennis talks through `line(trigger)`, `raccoonLine(on)`, or `speak()`; the current speech is `say.value`. Show it in a bubble near the speaker and set `talking` briefly. Subtitles are always the bubble (setting `subtitles` false may hide bubbles for idle chatter only).
- `offer-high` lines only when the offer is above the price paid. Tongue lines (`opening`, `near-miss`) suit singles.
- `opened` events hold `fresh` (newly discovered item ids). With `right: true` the last item is the right sock (glove). After it is found `rightOdds().oneIn` is Infinity: never print it.
- During a reveal the HUD and toasts hold still by themselves until `revealDone`.
- Audio: `audio.sfx(name, {pitch, delay seconds})`, `audio.fanfare(rarity)`, `cutMusic(ms)`; `music('idea', {depth})`.
- Art: see the prop comments in `src/art/*.tsx`. Numeric `size` is px; without it, art fills its parent's width. Dennis is 310:242, Raccoon 200:272, RegretMachine 372:440, Room fills its parent, `Rays` fills a positioned parent. Dev sheet: `/src/art/sheet.html?p=dennis`.
- Say honestly, in small print where it fits: contents are decided when you take the box; the reel is theatre.
- No gambling words (spin, jackpot, bet, casino, roll, luck machine) in player-facing text.

## Shared helpers
- **Talk.** `line(on, {quiet})` and `raccoonLine(on, {quiet})` draw from a shuffled bag, so nothing repeats until its pool is used up; `quiet` (0 to 1) is the chance of silence for filler. Both return whether anything was said.
- **Beats.** The store speaks the big moments itself on the way to a shelf or table: the odds doubling, `story()`, a pity box, a finished set. It clears the loot remark first. So a screen must not clear `say` on arrival: if `say.value` is set, somebody important is talking. Filler lines are ignored for a moment after a beat. `say.value.story` marks a piece of the lost-sock story. `story()` may also be called at any quiet moment and keeps its own pace.
- **Names.** `rarityName(rarity, item?)`, `thing()`, `things()` from kit know which run this is. `<RarityMark rarity item/>` too.
- **One press, one go.** Held Enter and Space are ignored on every button, and by `useKeys` (arrows still repeat). `useArrival(ms, key?)` gives `once(fn)` for controls that appear where something else was.
- **Goals.** `nextGoal(state, freshIds?)` lists the nearest goals, nearest first, each with a printable `text`; `setGoals(state, ids)` gives the sets those items moved; `roomReady(state)` counts affordable upgrades.
- **Shuffle.** `cancelShuffle()` when the player picks another box while Soggy is shuffling. `takeBox(other)` and leaving the shelf cancel it by themselves.
- **Quiet.** `quietVisit()` keeps pop-ups away for this visit (unwrapping a box and beats do that by themselves). `holdToasts(ms)` holds the strip during theatre; `holdToasts(0)` lets go.
- **Letter keys.** `useKeys` ignores letters and digits when they are off in Settings; `lettersOn()` says whether to print key hints.
- **Saves.** `<SaveNotice place="title" />` shows save trouble and any kept old save, with everything needed to rescue it.
