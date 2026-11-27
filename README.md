# turkey-run-game-20261127

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/alexchen950615/turkey-run-game-20261127/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/alexchen950615/turkey-run-game-20261127/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Turkey Run** — a 2D turkey escape game that runs entirely offline in a desktop browser. You are the turkey. Thanksgiving is coming, the farmer is right behind you with his carving knife, and the only way out is the forest gate 2,000 metres down the farm track: jump the fences, hay bales and hot ovens, slide under the low branches, dodge the falling carving knives, eat the corn — and don't let the farmer catch up.

## Play

Open `game/index.html` from any static server (for example `node serve.ts`, then http://localhost:8080). No build step, no network requests, no libraries.

- **Space / ↑ / W** — jump (twice in the air: a double jump)
- **↓ / S** — slide under low branches
- **Shift** — sprint (faster, but the obstacles come faster too)
- **Mouse / tap** — click to jump, click the on-screen buttons
- **P** — pause · **R** — restart · **M** — mute

## The chase

- **The farmer-gap bar** is the run's real health: corn and clean running push him back, every hit lets him close in. If he reaches you, dinner is served.
- **3 lives.** A hit costs one life and 95 px of gap. A golden feather gives you a shield that eats the next hit instead.
- **Corn** pays 100 points (golden corn 250) and pushes the farmer back. **Pumpkin pie** restores a life.
- **Carving knives** fall from the sky — a red **!** warns you a moment before each one drops.
- **5 levels:** every 400 m the track gets faster, the obstacles denser and the knives more frequent. Reaching a new level pays a 500-point bonus.
- **Win:** reach the forest gate at 2,000 m and you escape. **Lose:** run out of lives, or let the farmer close the gap.

Synthesised WebAudio sounds throughout (gobbles, corn pops, thuds, fanfares) — no audio files. Best score is saved in your browser.

## Files

- `game/index.html` + `game/style.css` — the page shell
- `game/src/game.js` — states, loop, scoring, levels, collisions, the chase
- `game/src/turkey.js` — the turkey: physics and the hand-drawn bird
- `game/src/farmer.js` — the farmer: the gap chase and his pitchfork
- `game/src/obstacles.js` — fences, ovens, knives, branches, corn, pie, feather
- `game/src/world.js` — sky, barn, hills, trees, fence posts, the forest gate
- `game/src/hud.js` — score, distance, lives, speed, level, farmer-gap bar
- `game/src/render.js` — title, pause and end screens
- `game/src/audio.js` — synthesised WebAudio sounds (no audio files)
- `game/src/input.js` — keyboard and mouse, edge-triggered
- `game/src/config.js` — tuning numbers and level definitions
- `game/src/random.js` — seeded randomness for replayable runs
- `game/src/main.js` — boot; `?shot=title|play|caught|escaped` for screenshots
- `main.ts` — the make.fun hand-in program (Node 22, stdlib only)
- `shots.json` — the four screenshot setups

## License

MIT — see [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?ref=alexchen950615&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
