# Testing

There are no unit tests by design. A change is done when:

1. `pnpm build` passes (strict TypeScript) and `pnpm lint` is clean.
2. The browser console shows no errors after a fresh load, starting a level, crashing, going back to the title and starting again.
3. Anything that touches movement or physics behaves the same at 60 Hz and 120 Hz (below).
4. A human has playtested it. List what still needs one when you hand work over.

## Driving the game from the console

In dev builds the game is on `window.game`. Pausing the game loop and stepping it by hand gives exact, repeatable runs at any refresh rate. A browser tab that's hidden or throttled gives you nothing useful otherwise.

```js
const g = window.game
g.loop.sleep() // stop the real loop
let T = 1e6
const run = (hz, ms) => { const d = 1000 / hz; for (let t = 0; t < ms; t += d) { T += d; g.step(T, d) } }
const sc = () => g.scene.getScene('level') // re-fetch: scene objects are rebuilt on every respawn
// sc().traps[i] is the i-th trap in the level JSON
const key = (type, code) => { // synthetic key with a keyCode Phaser can read
  const e = new KeyboardEvent(type)
  Object.defineProperty(e, 'keyCode', { get: () => code })
  window.dispatchEvent(e)
}
const tp = (tx, ty) => sc().player.body.reset(tx * 32 + 16, ty * 32 + 17) // teleport to a tile

// Example: full jump height at 60 vs 120 Hz (Space = 32)
for (const hz of [60, 120]) {
  sc().restartRun(); run(hz, 800)
  const p = sc().player, y0 = p.y; let top = y0
  key('keydown', 32); for (let i = 0; i < 60; i++) { run(hz, 1000 / 60); top = Math.min(top, p.y) }
  key('keyup', 32); run(hz, 600)
  console.log(hz, ((y0 - top) / 32).toFixed(2), 'tiles')
}
g.loop.wake() // resume
```

Key codes: Left 37, Up 38, Right 39, Space 32, R 82.

Known baselines (update them when you tune `config.ts` on purpose):

| Check | Expected |
|---|---|
| Full jump rise | 3.22 tiles, identical at 60, 120 and 144 Hz |
| Run speed | 220 px/s, starts and stops instantly |
| Knee drop | 6 tiles: safe with "!"; 7.5 tiles: crash |
| Respawn | Under 500 ms. Object count and listener counts are the same after every crash. |
| Tech Debt | Walking across crashes you; jumping clears it; after a respawn it's solid again |
| Cow | Walking into it stops you without a crash; jumping clears it |
| Microbus | Walking on crashes you; a jump started 70–160 px before it clears; after a respawn it's parked again |
| Done flag | Walking on drops you into the pit; jumping clears it and the real finish completes the level |
| monday-01 bot, 50 seeds | 0 crashes on every seed at 60 and 144 Hz; same seed, same time at both rates |
| Knees on the roof | Walking down the steps is safe; jumping off the roof edge (tile 91+) falls 9.2 tiles and crashes |
| Touch | Pad moves both ways (sliding the thumb switches direction); held jump rises 3.22 tiles, same as keyboard |

To check that respawn leaks nothing, compare `sc().children.list.length`, `sc().events.listenerCount('preupdate')` and `sc().physics.world.colliders.length` before and after a few crashes. They must be equal.

## Can the level be finished?

This bot holds right and jumps over gaps, walls, rebar, cows, fake road, the microbus, puddles, coffee and meeting rooms, walks the Estimate bar, the Token Limit answer, vibe-coded planks, the Migration Bridge, the Rust rewrite's build wait and the real autocomplete suggestion, stands on live Framework/Model/Flaky platforms, the filled part of the 99% bar and bridge planks, waits at the edge until the next one is up (and a flaky one has time left), jumps the .env bots, charging monkeys, the wedding band, Dashain goats and landslide rocks, rides the linge ping (waits at the edge for the seat, stands still on it, steps off at the far side), waits for the Tihar dog to settle and for the ladi to finish, jumps the deusi-bhailo group, hops the tempo coming from behind (straight up if a wait line is close), walks the fuel queue and jumps its running bike, jumps the 3.0.0 plank, waits at the timezone gap until the bridge is live and at the CI door for a fresh ✅, stops at the traffic police's line until the bus has turned off, waits in the Melamchi ditch until the chariot has passed, DNS shots and the code freeze, Legacy doors, Approve trapdoors, phishing links and ghost autocomplete, skips the v8 pickup and the office chair, jumps the package tower, waits at the 2FA gate for the code and at the stretch reminder until it has stretched, stops while rate-limited (429), hops the bad merge-conflict door and the off-by-one tile, headbutts `break;` out of the infinite loop, drops onto format-on-save and rebase platforms where they are now, holds left while the keyboard layout is swapped. It never takes its burnout break while a relative is watching. It plays with interruptions on. It walks off ledges that have ground within 3 tiles below, so it takes the stairs, not the knee-breaking jump. It lives in [src/dev/bot.js](../src/dev/bot.js) and loads only in dev with `?bot` in the URL (never in a production build). Open http://localhost:5173/?bot, make sure the days you want are unlocked on the title screen, then in the console:

```js
await stackBot.week(7)        // every unlocked day, 7 builds each, at 60 and 144 Hz; a table of any failures
await stackBot.day('Thu', 7)  // one day ('Mon' to 'Fri', 'Saturday', 'Sunday', 'Dashain', 'Tihar' or 'Sprint 2')
await stackBot.seed(0x1a2b)   // one build of the day you're in
```

A day is fair if every run comes back done with 0 crashes. When you add a trap that needs a trick (stop, walk, tap), teach the bot the trick in `play()`, or it will report the trap as unbeatable.

## What only a human can judge

- Does the jump feel tight, not floaty or heavy?
- Are tells readable at full speed, on a phone as well as a desktop?
- Do the touch buttons sit where thumbs rest? Is anything important hidden behind them?
- Are the sounds fun, or annoying by the tenth crash?
- Is the crash message readable before it fades (currently 5 s)?
- Does each joke land? Read [writing-jokes.md](writing-jokes.md) and be honest.
