# Architecture

## React and Phaser

React owns the page and every screen that is ordinary UI. Phaser owns one `<canvas>` and the game inside it.

| React (`src/ui/`) | Phaser (`src/game/`, `src/entities/`) |
|---|---|
| Title screen, HUD, crash and checkpoint toasts, results screen | Physics, collisions, camera, tiles, player, hazards |
| Keyboard shortcuts for screens (Enter, Esc, R on results) | Gameplay input (move, jump, restart) |

`ui/Game.tsx` creates the `Phaser.Game` in an effect and destroys it in the cleanup. The canvas sits in a 16:9 `.stage` box, and the HUD is absolutely positioned over that same box, so HUD and canvas always line up.

### Messages

Phaser to React goes through `game.events`, typed in `game/events.ts`:

| Event | Payload | Used by |
|---|---|---|
| `time` | `{ ms, crashes }`, every 100 ms | HUD timer and crash count |
| `crash` | `{ trace, crashes }` | HUD stack-trace toast |
| `checkpoint` | `{ index }` | HUD "committed" toast |
| `belly` | `{ stage }` | HUD belly note |
| `complete` | `{ levelId, crashes, timeMs, best }` | Results screen |

React to Phaser is a direct method call on the scene: `restartRun()` starts the level over with a fresh run.

## The level scene

`LevelScene` is the only scene. It takes `{ level, run }`:
- `level` is the parsed JSON (`levels/level.ts`).
- `run` is the only state that outlives a respawn: `crashes`, `checkpoint` (index, `-1` = spawn) and `timeMs`.

**Traps:** after the player, `create()` builds one `Trap` per entry in `level.traps` through `traps/index.ts`. A trap gets `{ scene, player, crash }` and its JSON definition. Traps are thrown away with the scene on respawn, which is why they have no reset code.

**Crash:** freeze, show the burst, emit `crash`, then after `CRASH.freezeMs` call `scene.restart({ level, run })`. `create()` rebuilds everything from the JSON, so traps can never stay half-triggered.

**Finish:** freeze, record the run with `systems/save.ts`, emit `complete`. The scene stays frozen until React calls `restartRun()`.

## Order of a frame

```
game.step
  input manager updates key state
  scene PRE_UPDATE    -> LevelScene reads input into input_
  scene UPDATE        -> Arcade world steps 0..n times at 120 Hz
                           each step: move bodies, run colliders,
                           emit WORLD_STEP -> player.update(input_, stepClock)
  scene.update()      -> timer, pit/restart checks, player.syncVisual()
  render
```

Why it's built this way:
- **Player logic per physics step:** gravity changes and jump cuts land on the same simulated moment at any refresh rate.
- **Input before physics:** key presses reach the player in the same frame they're seen.
- **`syncVisual()` after physics:** the drawn sprite sits exactly on the body's feet.

## Art

Everything is drawn in code in `game/art.ts` onto canvas textures, made once per game:
- **Backdrop:** parallax `TileSprite` layers, each just wide enough for the camera's travel at its scroll factor.
- **Tiles:** a two-tile tileset: road surface on top, brick fill underneath. The loader picks which from the tile above.
- **Developer:** four belly stages, `dev-0` to `dev-3`. The texture is wider than the hitbox to leave room for the belly.

## Saving

`systems/save.ts` keeps the best crashes and best time per level, under one `localStorage` key (`stack-trace:best:v1`). Every read and write is wrapped in try/catch. Change the key's version suffix if the shape changes.
