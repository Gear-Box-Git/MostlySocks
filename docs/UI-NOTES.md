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
