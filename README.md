# Tidewords — u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Ruiii-newbie/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Ruiii-newbie/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Tidewords** — a word game with a tide in it. You spell words from a 5×5 sea of letters, but every letter carries a tide timer: the little `~4` in its corner is how many turns it has left before it sinks and a fresh letter washes in. Spell words with the letters you have *before the tide takes them* — and save a letter about to sink for a +10 rescue bonus.

- **The twist is the board itself** — the letters are not a fixed rack. After every word you score, the tide rises: every timer drops by one and letters at zero sink away. The board you plan on is never the board you play on next.
- **Clear rules, readable feedback** — every submit tells you exactly what happened: points, rescued letters, and what the tide took. Wrong words cost nothing; the tide holds and you try again.
- **A complete round** — 8 words, then the tide goes out and your score, best word, and word list are counted. R restarts instantly.
- **Mouse and keyboard** — click touching letters (sideways, up/down, or diagonal); Enter submits, Backspace clears, H reopens how-to-play.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Or serve `game/` with any static HTTP server and open `game/index.html`. No build step, no network, no install.

## Files

- `game/index.html` — the page: board, score, and the how-to-play and round-end screens.
- `game/styles.css` — the sea look: deep water, sand tiles, sinking blue.
- `game/src/main.js` — boot, mouse/keyboard wiring, and the test hook.
- `game/src/game.js` — the round: picking tiles, submitting words, scoring, round end.
- `game/src/board.js` — the 5×5 grid, adjacency, and the tide.
- `game/src/letters.js` — the weighted letter bag and tide timers.
- `game/src/words.js` — the word book and letter values.
- `game/src/render.js` — painting the state onto the page.
- `game/src/shots.js` — deterministic start / mid-round / round-end states for screenshots.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `screenshots/` — three real renders of the game in a browser: how-to-play, a round in progress, round over.
