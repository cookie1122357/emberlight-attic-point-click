# Emberlight Attic

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/cookie1122357/emberlight-attic-point-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/cookie1122357/emberlight-attic-point-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point-and-click adventure, built for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Storm is coming. The *Meridian* is out at sea, and the lighthouse lamp is dark.
Play Mira, the keeper's apprentice: oil the brass lantern, strike the flint, and
light the lamp before the ship misses the rocks. Old Anselm remembers what you do —
open his sea chest, read the folded note, and hear what he says after.

## How to play

- **Click** a hotspot — the brass lantern, the sea chest, the round window, or old
  Anselm — and Mira walks over and acts.
- **Click an item** in the satchel (brass key, oil can) to pick it up, then click
  something to use it on. Right-click or `Esc` puts it away.
- **Keys:** `1` / `2` select items, `Tab` cycles hotspots, `Enter` acts, `R` restarts
  after the ending.

The puzzle is story-driven: oil first, then a spark; the key opens the chest, and
the note inside changes what Anselm tells you.

## Run it

Static files only — no build step, no network requests. Serve `game/` with any
static server, or run `node serve.ts` and open http://localhost:8080.

Screenshots: `?shot=start` (the attic at dusk), `?shot=play` (mid-puzzle, oil in
hand), `?shot=end` (the lamp lit, the ship turning home).

## Layout

- `game/index.html` — page shell, one canvas.
- `game/src/config.js` — canvas size, palette, hotspot geometry, items.
- `game/src/state.js` — the whole game state in one object.
- `game/src/dialogue.js` — every spoken line, and Anselm's memory.
- `game/src/paint.js` — all art, drawn in code (no external assets).
- `game/src/input.js` — pointer, hover cursor, clicks, keyboard.
- `game/src/walk.js` — Mira's movement.
- `game/src/puzzle.js` — what happens at each hotspot.
- `game/src/shots.js` — deterministic screenshot states.
- `game/src/main.js` — bootstrap and game loop.
- `main.ts` — the make.fun entrypoint: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
