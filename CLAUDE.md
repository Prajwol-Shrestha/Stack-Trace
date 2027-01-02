# CLAUDE.md

Guidance for AI coding agents (Claude Code and others) working in this repository. Humans are welcome too.

**Stack Trace** is a browser troll platformer about developer life in Kathmandu: the level lies to the player, every death is a "crash" shown as a stack trace, and every joke must be something a working developer has actually lived through. The full design is in [PLAN.md](PLAN.md); read it before adding content.

## Commands

```bash
pnpm install      # pnpm only; there is a pnpm-lock.yaml
pnpm dev          # Vite dev server on http://localhost:5173
pnpm party        # the same, on the LAN: party mode (rooms, ghosts, sabotage)
pnpm relay        # the online party relay (relay/), locally on :8787; relay:deploy puts it on Cloudflare
pnpm build        # tsc -b (strict) + vite build. Must pass before every commit.
pnpm lint         # oxlint. Must be clean.
```

There are no unit tests by design. Verification is the build, a clean console, and playtesting (see [docs/testing.md](docs/testing.md)).

## Stack

React 19 + Vite + TypeScript (strict) + Phaser 4. No backend, no accounts, no other frameworks or runtime dependencies. Party mode relays messages, never runs the game: online through `relay/` (a Cloudflare Worker + one Durable Object per room, set by `VITE_PARTY_URL` at build time), on a LAN through the dev server's own WebSocket (the plugin in vite.config.ts). Without either, there's no party. Ask before adding a dependency.

Phaser 4 differs from Phaser 3 in places. Before using a Phaser API, check the installed docs: `node_modules/phaser/skills/<topic>/SKILL.md` (physics-arcade, tilemaps, input-keyboard-mouse-touch, scale-and-responsive, tweens, ...).

## Map

```
src/
  main.tsx, App.tsx    React entry; App runs the week: Title -> DayChange -> Brief -> Game -> next day ... -> Retro (-> Weekend bonus)
  config.ts            ALL tuning numbers (movement, camera, crash timing, knees, belly)
  ui/                  React: Title, DayChange (between days), Brief (PM message), Game (owns the Phaser.Game), Hud, Touch, Results, Retro, Party (room panel, in-game list), usePoll, format
  game/
    LevelScene.ts      The one Phaser scene: builds a level from JSON, crash/respawn/finish
    events.ts          Typed game.events bridge, Phaser -> React
    crashes.ts         Crash causes and their stack-trace messages
    ghosts.ts          Party mode: the others as see-through ghosts, names over heads
    interruptions.ts   Random interruptions (PM ping, breach email, cookie banner, load-shedding, huddle call, 429 on Wednesday, 2FA on Thursday, prod alerts on Friday), seeded
    art.ts             All placeholder art, drawn in code onto canvas textures
  entities/Player.ts   Movement, coyote time, jump buffer, knee tracking, squash/stretch
  traps/               Trap base class, one file per trap, index.ts registry
  levels/              week.ts (the days, in order), level.ts (format + loader), slots.ts (random trap slots per run), *.json levels
  systems/             input.ts (keyboard + touch), save.ts (bests, week progress) and settings.ts (localStorage), sound.ts (Web Audio blips), random.ts (seeded), party.ts (rooms, online or LAN: peers, sabotage)
  dev/bot.js           The test bot (dev only, loads with ?bot): plays every day across many builds
relay/                 The online party relay (Cloudflare Worker + Durable Object), deployed on its own
docs/                  architecture, levels, writing jokes, testing
PLAN.md                Design: the week (one level per day), story, traps, surprises, milestones
```

## Rules that keep the game working

These were each learned the hard way. Breaking one tends to produce bugs that only show up on some machines.

1. **Tuning numbers live in `src/config.ts`.** No magic numbers for speeds, timings, distances or sizes elsewhere.
2. **Levels are data.** A new level or a new placement of an existing trap must not need scene code. New trap types are a class in `src/traps/` plus one line in its registry. See [docs/levels.md](docs/levels.md).
3. **Respawn rebuilds the scene from JSON.** `scene.restart({ level, run })`. Only `Run` (crashes, crashes carried from earlier days, checkpoint, time, seed, interruption count) survives. The scene keeps the source JSON in `source` and this run's day (`rollLevel(source, seed)`) in `level`; restart with `source`. Never write per-object "reset" code; if something can be half-triggered after a respawn, it's created in the wrong place.
4. **Player logic runs per physics step, not per frame.** It is called from the world's `WORLD_STEP` event at a fixed 120 Hz, using a step clock, never frame counts or `time.now`. This keeps jumps identical at 60, 120 and 144 Hz.
5. **Input is read on the scene's `PRE_UPDATE`**, before physics runs on `UPDATE`. Reading it in `update()` makes every press a frame late.
6. **Listeners you add to `this.events` survive a scene restart.** Remove them on `SHUTDOWN`. (The physics world removes its own.)
7. **The physics world survives a restart too, including being paused.** `create()` calls `this.physics.resume()`.
8. **The player's visual is separate from its physics body** (`player.visual`). Scale, tint and squash the visual; never scale the physics sprite (Arcade bodies scale with it).
9. **React StrictMode mounts twice in dev.** The Phaser game is created in an effect and destroyed in its cleanup. Expect Phaser's banner to log twice.
10. **Phaser talks to React only through `game/events.ts`.** React calls into the scene only via public methods such as `restartRun()`.
11. **`localStorage` access is always wrapped in try/catch** (`systems/save.ts`). A failed save must never break the game.
12. **Trap hitboxes are separate invisible zones**, not the image's body. Resizing static Arcade bodies is fiddly; a zone sized exactly is clearer and forgiving by design.
13. **Tells must be readable.** Speech bubbles go through `Trap.say()`, which keeps them on screen.
14. **Phaser's sound system is off** (`audio.noAudio`). Sounds are synthesized in `systems/sound.ts`; call `play('name')`. No audio files.
15. **HUD buttons blur after a click,** so Space (jump) can never press a focused button.
16. **Anything random goes through the run's seed** (`systems/random.ts`), so a respawn rebuilds the same day. `Math.random` is only for things that don't change play (which joke text shows).
17. **Gameplay timing runs on the scene clock** (`this.scene.time`), never a tween's `onComplete`. Tweens keep their own clock; a hitbox that appears when a tween ends drifts from the physics (and the bot never meets it). Tween the picture, `time.delayedCall` the hitbox.

## Content rules

The full guide is [docs/writing-jokes.md](docs/writing-jokes.md). In short:
- **Truthful.** If a working developer wouldn't recognise it, cut it.
- **Real languages and frameworks by name; everything else generic.** Rust, React, Next.js, AngularJS are fair game when the joke is one developers tell about them ("rewrite it in Rust"). Companies, AI products, apps, logos, real people and real incidents stay generic: "Model v7", "a popular chat app".
- **Original.** Genre tropes are fine; copying levels, traps, characters or art from any existing game is not.
- **Random but fair.** Which trap shows up where is random per run (a seed in `Run`), never per respawn: a respawn keeps the layout. Every trap and interruption has a tell (subtle is fine: this is a troll game, and the obvious dodge may be the trap), is learnable after one death, and every seed the bot tests must be beatable. Traps go where players don't expect them too (ambushes, see docs/levels.md), never where they're unavoidable.
- **One level per day, one story.** The week is a single release (the 2px login button) that grows each day; a new day's PM message continues from the last.
- **Kathmandu details must be accurate** (rebar on roofs, water tanks, tangled wires, cows that never move).

## Workflow

- **Milestones** are in [PLAN.md](PLAN.md). Build only the current one, then stop so it can be playtested. Don't build "later" items early.
- **Before committing:** `pnpm build` and `pnpm lint` pass, no console errors in the browser, and anything touching movement is checked at 60 and 120 Hz ([docs/testing.md](docs/testing.md)).
- **When you finish a milestone,** list what still needs a human playtest. Feel can't be verified by an agent.
- **Commits:** one per milestone or coherent change. The subject says what changed (`Milestone 2: crashes, checkpoints and results`); the body says why if it isn't obvious.
- **Shortcuts:** mark a deliberate shortcut with a `ponytail:` comment naming its limit and the upgrade path.
