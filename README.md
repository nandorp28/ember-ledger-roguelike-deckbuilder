# EMBER LEDGER — burn your deck to feed the furnace

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/nandorp28/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/nandorp28/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder about an auditor in a furnace-city who burns her
own deck as fuel: **44 cards · 16 foes · 12 relics · 6 potions · 15 floors ·
3 elites · 1 boss** (the Auditor-General, who has come to close your account).

![Peak combat: combo banner, two elite intents, hand, energy, piles](screenshots/1-cover.jpg)
![The branching 15-floor map](screenshots/2-map.jpg)
![Draft 1 of 3 after an elite](screenshots/3-reward.jpg)
![The Auditor-General charges](screenshots/4-boss.jpg)

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). No network, no build step, no assets to load — all art is drawn
SVG and all sound is synthesized with WebAudio.

- Climb a branching map of 15 floors: fights, elites, rests, shops,
  events and relic rooms, ending at the boss. Death is permanent.
- Every foe telegraphs its next move above its head — `⚔ Attack 13`,
  `⚔ Attack 4×3`, `🛡 Block 10`, `◎ CHARGING…` — plan your Block math
  against the incoming-damage strip before you end the turn.
- After each fight, draft 1 of 3 cards (or skip for a lean deck). Elites
  drop relics; rests heal 30% or upgrade a card; shops sell cards,
  relics, potions and card removal.

## The four plans

- **Burn** — exhaust your own cards on purpose: the Burnt pile makes
  Ledger Strike, Ashen Choir and The Final Entry hit harder.
- **Smoke** — poison that ticks at the start of every foe turn; double it
  with Chimney Sweep, spread it with Smoke Cathedral.
- **Ash** — Block that turns into damage with Ash Avalanche and
  Glass Cathedral.
- **Heat** — a 0–12 furnace meter you build with Kindle and Bellows,
  then spend on Backdraft or Pressure Valve.

Controls: click cards and foes, or keys `1`–`9` to play a card, `Space`
to end the turn, `D` to view your deck, `Esc` to cancel. Runs are seeded:
type a seed word on the start screen to replay the same climb.

## Run the hand-in program

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` into `out/` and writes
`out/dossier.json`. Screenshot states used for the images above are
`game/index.html?shot=cover`, `?shot=map`, `?shot=reward` and `?shot=boss`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
