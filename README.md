# Mostly Socks

Dennis is a tired, living cardboard box. He is nearly always full of left socks. Somewhere there is one right sock.

Mostly Socks is a silly single-player browser game about opening him anyway: four to six hours, in short sessions, on a phone or a
computer. Take a box, take one clue, then open it or sell it to a raccoon. Keep, sell or feed what comes out to a machine that
regrets it.

**[Play it in your browser](https://gear-box-git.github.io/mostlysocks/)** · **[Download it](https://github.com/Gear-Box-Git/MostlySocks/releases/latest)**

The download is one HTML file. Double-click it and it plays, with no internet and nothing to install. The online version also works
offline after the first visit.

## Screenshots

<!-- screenshots:start (written by scripts/shots.mjs) -->
<p>
<img src="docs/screenshots/title.png" alt="The title: Dennis, coughing up socks" width="400">
<img src="docs/screenshots/shelf.png" alt="The shelf, with every price and the odds" width="400">
<img src="docs/screenshots/table.png" alt="One clue, and an offer from a raccoon" width="400">
<img src="docs/screenshots/cards.png" alt="Ten cards" width="400">
<img src="docs/screenshots/machine.png" alt="The Regret Machine" width="400">
<img src="docs/screenshots/album.png" alt="The album" width="400">
<img src="docs/screenshots/phone-shelf.png" alt="The shelf on a phone" width="200">
<img src="docs/screenshots/phone-mum.png" alt="A good day" width="200">
<img src="docs/screenshots/phone-idea.png" alt="An Idea of Dennis" width="200">
<img src="docs/screenshots/phone-room.png" alt="The room" width="200">
</p>
<!-- screenshots:end -->

## Controls

| | |
| --- | --- |
| Tap or click | Everything |
| Swipe, or arrow keys | Look along the shelf |
| Enter | Yes, that one |
| 1, 2, 3 | Shake, sniff, lick |
| Space | Hurry up |
| Hold, or Escape | Skip to the result |
| Tab | Reaches every control |

It can be played with a keyboard alone or with a screen reader. Settings has reduced motion, larger text, higher contrast, subtitles,
separate volumes and instant results.

## The honest bit

- **No real money.** Nothing can be bought, and nothing can be cashed out. Boxes cost lint, which is worthless, and you find it in the game.
- **No ads, accounts, tracking or servers.** Your save stays in your browser. Gift codes are plain text that you send yourself.
- **The odds shown are the odds used.** The game picks from the same table it prints, and tests check both.
- **A box is decided when you take it.** What follows is theatre: skipping it, reloading or waiting changes nothing.
- **No timers, streaks or energy.** The shop shouts about last chances. It is joking, and its small print says so.

| Box | Price in lint | Items | Left sock | Junk drawer | Kinda slaps | Oh no | Call your mum |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Soggy Dennis | Free | 1 | 71% | 20% | 7% | 1.9% | 0.1% |
| Suspiciously Nice Dennis | 100 | 1 | 70.9% | 19.9% | 7% | 2% | 0.2% |
| Gamer Dennis | 500 | 10 | 65% | 22% | 9.6% | 3.2% | 0.2% |
| Corporate Dennis | 5,000 | 40 | 60% | 24% | 11.25% | 4.5% | 0.25% |

- The first two boxes of a new game are always the same, to show you how it works. They are a sock and some wet bread.
- 100 items in a row with nothing from the last two columns earns a free box that has one: 90% Oh no, 10% Call your mum.
- Any left sock from a box off the shelf might turn out to be the right one. The chance starts at 1 in 10,000,000, doubles with every 500
  left socks found, and is certain on the 9,000th. The live number is always at the top of the screen.

- Gamer Dennis unwraps after 70 boxes. Some things only start turning up once you have found more left socks, which changes which thing you get
  and never how rare it is. The Odds page in the game has all of it.

**Age rating: none.** This game has not been classified anywhere and claims no rating. It makes fun of loot boxes, so it contains chance-based
openings with made-up money. Australia rates simulated gambling R 18+, so a person must check the rules before it is sold or put in an app store.

## Development

You need Node 22 or newer.

```sh
npm ci
npm run dev         # play while you change things
npm test            # rules, odds, content, saves
npm run build       # type check, dist/ for hosting, release/ for the download
npx playwright install chromium
npm run test:e2e    # plays the built game in a browser
npm run sim         # how long everything takes, over thousands of pretend players
```

| | |
| --- | --- |
| `src/core/` | The rules. Pure functions, no browser. `tables.ts` has the odds and prices |
| `src/content/` | Items, sets, upgrades, Dennis's lines |
| `src/art/` | Every picture, drawn in code as SVG |
| `src/audio/` | Every sound, made as you hear it |
| `src/app/`, `src/ui/` | Saving, and the screens |
| `tests/unit/`, `tests/e2e/` | Rules tests, browser tests |
| `desktop/` | The Windows app: the download in a window of its own. `node scripts/build-windows.mjs` builds it, with Go |
| `scripts/` | The offline download, release checks, icons, screenshots |
| `docs/` | [Brief](docs/BRIEF.md), [architecture](docs/ARCHITECTURE.md), [testing](docs/TESTING.md), [releasing](docs/RELEASING.md) |

[Changes](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

## Rights

Copyright © 2026 the owner of this repository. All rights reserved. You are welcome to play the game for free and to read the source.
Copying, changing or redistributing any part of it needs written permission: see [LICENSE](LICENSE). The code and fonts by other
people keep their own licences: see [NOTICES](NOTICES.md).
