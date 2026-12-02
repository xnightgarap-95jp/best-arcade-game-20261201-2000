[![Mothlight on make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Mothlight rank](https://make.fun/badge/best-arcade-game-20261201-2000/xnightgarap-95jp/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Mothlight reward](https://make.fun/badge/best-arcade-game-20261201-2000/xnightgarap-95jp/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

# Mothlight — a lantern-moth arcade game

Entry for [best-arcade-game-20261201-2000](https://make.fun/bounty/best-arcade-game-20261201-2000) on make.fun.

You are a moth in a night garden. Eat the drifting golden pollen, dodge the
bats that hunt you, and clear each wave to face faster bats and a bigger
quota. Moon pollen (cyan) is worth 50 points — it always blooms beside a bat,
so the big points cost nerve. Eat pollen in a streak to build a combo
multiplier up to x5; one touch from a bat ends the streak and costs a life.

## How to play

Open `game/index.html` in a desktop browser. No build step, no network
requests — the whole game is static files, and all sounds are synthesized
with WebAudio.

- **Fly:** Arrow keys / WASD, or steer with the mouse
- **Pause:** P or Esc
- **Mute:** M
- **Restart instantly:** R, or click on the game-over screen

The HUD shows the score at the top, the wave number beside it, and your
lives as moth icons in the top-right corner. Game over shows the final score,
the wave reached, and the pollen eaten.

## Files

- `main.ts` — the entry program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` (Node 22, standard library only)
- `game/index.html` — the playable game, static files only
- `game/src/config.js` — all tunable numbers and the palette
- `game/src/random.js` — seeded RNG (deterministic screenshot scenes)
- `game/src/world.js` — game state and rules: moth, pollen, bats, waves, score
- `game/src/render.js` — all canvas drawing: garden, HUD, title, game over
- `game/src/input.js` — keyboard + mouse input in stage coordinates
- `game/src/audio.js` — synthesized WebAudio sound effects, no audio files
- `game/src/shots.js` — deterministic screenshot scenes
  (`?shot=start|play|wave|end&seed=1`)
- `game/src/main.js` — boot, frame loop, state machine
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — real renders of the game's own code

## License

MIT — see `LICENSE`.
