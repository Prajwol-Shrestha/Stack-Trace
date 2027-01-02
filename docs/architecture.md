# Architecture

## React and Phaser

React owns the page and every screen that is ordinary UI. Phaser owns one `<canvas>` and the game inside it.

| React (`src/ui/`) | Phaser (`src/game/`, `src/entities/`) |
|---|---|
| Title screen, day change, PM brief, HUD, toasts and calls, results, retro, party panel | Physics, collisions, camera, tiles, player, traps, interruptions, ghosts |
| Keyboard shortcuts for screens (Enter, Esc, R on results) | Gameplay input (move, jump, restart) |

`ui/Game.tsx` creates the `Phaser.Game` in an effect and destroys it in the cleanup. The canvas sits in a 16:9 `.stage` box, and the HUD is absolutely positioned over that same box, so HUD and canvas always line up.

### Messages

Phaser to React goes through `game.events`, typed in `game/events.ts`:

| Event | Payload | Used by |
|---|---|---|
| `time` | `{ ms, crashes, burnout }`, every 100 ms | HUD timer, crash count, burnout meter |
| `crash` | `{ trace, crashes, hint? }` | HUD stack-trace card (the hint only on your first crash to that cause) |
| `checkpoint` | `{ index, failed? }` | HUD "committed" toast (`failed`: the disk-full checkpoint) |
| `belly` | `{ stage }` | HUD belly note |
| `interrupt` | `{ kind, text, title?, costMs? }` | Toasts, calls, the quick call |
| `complete` | `{ levelId, seed, crashes, timeMs, best }` | Results screen |

React to Phaser is a direct method call on the scene, such as `restartRun()`, or `answerHuddle()`.

## The level scene

`LevelScene` is the only scene. It takes `{ level, run }`:
- `level` is the parsed JSON (`levels/level.ts`).
- `run` is the only state that outlives a respawn: `crashes`, `carried` (crashes from earlier days), `checkpoint` (index, `-1` = spawn), `timeMs`, `seed` (this run's layout and interruptions), the interruption count, and `seen` (traps reached, for Works on My Machine).

The scene keeps the level JSON in `source` and this run's day in `level` (`rollLevel(source, seed)` fills the random trap slots and ambush spots, and applies the day's twists). A respawn restarts with `source` and the same `run`, so it rebuilds the same day.

**Traps:** after the player, `create()` builds one `Trap` per entry in `level.traps` through `traps/index.ts`. A trap gets `{ scene, player, run, crash, triggered, swapKeys }` and its JSON definition. Traps are thrown away with the scene on respawn, which is why they have no reset code.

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

Everything lives in `localStorage`, and every read and write is wrapped in try/catch:

| Key | What |
|---|---|
| `stack-trace:best:v1` | Best crashes and time per level (`systems/save.ts`) |
| `stack-trace:week:v1` | How far into the week you are, and each finished day (`systems/save.ts`) |
| `stack-trace:crashed:v1` | Crash causes you've seen, so each hint shows once |
| `stack-trace:settings:v1` | Mute, screen shake (`systems/settings.ts`) |
| `stack-trace:trail:v1:<level>` | Your fastest run's path on that level, for the best-run ghost (`systems/save.ts`) |
| `stack-trace:name` | Your party-mode name (`systems/party.ts`) |

Change a key's version suffix if its shape changes.

## Party mode

There is no game server: each browser runs its own game, and a relay passes messages to everyone else in the same room. `systems/party.ts` picks one of two:

- **Online:** when the build sets `VITE_PARTY_URL` (e.g. `wss://stack-trace-party.<you>.workers.dev`), one WebSocket to `relay/`, a Cloudflare Worker. The Worker reads the room code from `/room/ABCD` and hands the connection to that room's **Durable Object**: one object per code, worldwide, holding the room's connections and forwarding each message to the rest. It hibernates between messages, so a quiet room costs nothing. Limits, since anyone can connect: 8 players a room, 600 characters a message, 30 messages a second a player, and only the game's own pages (`ORIGINS` in `relay/wrangler.jsonc`). The client checks every incoming message's shape before using it, and reconnects after `PARTY.reconnectMs` if the connection drops.
- **LAN:** under `pnpm party` (`vite --host`) with no relay set, a small plugin in `vite.config.ts` relays `party:msg` over the dev server's own WebSocket (the one hot reload uses), through `import.meta.hot`.

Without either (a production build with no `VITE_PARTY_URL`), there's no party panel.

**Putting the relay online:** a free Cloudflare account, then `pnpm wrangler login` once and `pnpm relay:deploy`. It prints the relay's address; build the site with `VITE_PARTY_URL=wss://<that address>` (the host's build settings, or a `.env.production`), and add the site's address to `ORIGINS` if it moves.

- **Room:** joining puts `?party=CODE&build=<hash of CODE>&name=X` in the URL and reloads, so everyone in a room plays the same layout and the name survives two tabs sharing one `localStorage`.
- **Ghosts:** each client sends its position every `PARTY.sendMs`. `game/ghosts.ts` draws the others on the same level, see-through, with name and crash count, and drops anyone not heard from in `PARTY.staleMs`.
- **Pranks (sabotage):** saving a checkpoint earns a charge (`PARTY.chargesMax`). Spending one sends `{ t: 'sabotage', to? }`. The target's `Interruptions.sabotage()` queues it, and it cycles through six kinds. Each waits until you're on the ground with fair road ahead; after `INTERRUPTIONS.sabotageWaitMs` it lands as a call instead, which pauses the game and so is always fair.
