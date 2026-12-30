# Testing

| | |
| --- | --- |
| `npm run typecheck` | Types, everywhere |
| `npm test` | Rules, odds, saves, content and audio, without a browser |
| `npm run build && npm run test:e2e` | The finished build in a real browser, both hosted and as the download |
| `npm run sim` | Pacing, over thousands of pretend players |
| `node scripts/check-size.mjs` | Download size against a budget |
| `node scripts/check-release.mjs` | The release files: sums, zip contents, nothing loaded from elsewhere |
| `node scripts/try-windows.mjs` | The Windows app, on Windows: opens, plays, closes, keeps its save |

Browser tests use whatever is in `dist/` and `release/`, so build first. `npx playwright install chromium` fetches the browser. CI also runs `smoke.spec.ts` in Firefox and WebKit.

```sh
npm run test:e2e -- boxes                       # one file
npm run test:e2e -- screens -g "phone › album"  # one screen
SHOTS=/tmp/shots npm run test:e2e -- screens    # keep a picture of every screen at every size
DIST=/tmp/d RELEASE=/tmp/r PORT=4200 npm run test:e2e   # some other build
```

## What is where

| `tests/e2e/` | |
| --- | --- |
| `smoke.spec.ts` | Starts, saves, plays a box, opens every place, makes a picture. Every browser |
| `boxes.spec.ts` | First run, every box, raccoon, double presses, closing the tab mid-reveal, short of lint, full shelf |
| `keyboard.spec.ts` | The same game with no mouse |
| `ending.spec.ts` | An idea ten deep, and the right sock through to the gloves |
| `places.spec.ts` | Machine, room, season, daily, gifts, saves in and out, damaged saves, two tabs, blocked storage |
| `screens.spec.ts` | Every screen at four sizes: nothing cut off, 44px targets, text contrast |
| `pwa.spec.ts`, `offline.spec.ts` | Service worker and updates, and the one-file download from `file://` |
| `game.ts` | The harness, and the few button names the tests rely on |
| `seeds.ts` | Ready-made saves, built with the real rules and checked by the real loader |
| `audit.ts` | The contrast, size and overflow checkers |

Every test also fails on a console error, a crash or a request to another host.

## Writing one

- Start from a save: `await play(rich())`. Need a particular box? `hunt()` finds a seed that has it.
- Check the save (`now(page)`, `state(page)`) rather than the words on the screen. The jokes change; the lint doesn't.
- Find things by role and name. If a button's name is needed twice, put it in `SAYS`.
- After opening a box, `await settling(page)`. The buttons ignore the first moment on purpose, so that hurrying never sells a pigeon.
- A new screen needs one line in `SCREENS` in `screens.spec.ts`.

Contrast is measured from pixels: the page is photographed with its text made clear, and each line is compared with what is really behind it.
It scrolls through long pages, but does not look at words drawn inside pictures.

## By hand, before a release

The robots can't do these: a whole reveal with sound on; a real phone in one hand, including the home-screen version; VoiceOver or TalkBack
through the first three boxes; the download opened in Safari and Firefox from a folder.
