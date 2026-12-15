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

To check that respawn leaks nothing, compare `sc().children.list.length`, `sc().events.listenerCount('preupdate')` and `sc().physics.world.colliders.length` before and after a few crashes. They must be equal.

## What only a human can judge

- Does the jump feel tight, not floaty or heavy?
- Are tells readable at full speed, on a phone as well as a desktop?
- Is the crash message readable before it fades (currently 5 s)?
- Does each joke land? Read [writing-jokes.md](writing-jokes.md) and be honest.
