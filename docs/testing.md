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

This bot holds right and jumps over gaps, walls, rebar, cows, fake road, the microbus, puddles, coffee and meeting rooms, walks the Estimate bar, stands on live Framework/Model/Flaky platforms, the filled part of the 99% bar and bridge planks, waits at the edge until the next one is up (and a flaky one has time left), jumps the .env bots, charging monkeys, DNS shots and the code freeze, Legacy doors and Approve trapdoors, stops while rate-limited (429), hops the bad merge-conflict door, times a small hop under the kite string, holds left while the keyboard layout is swapped, and skips the standup. It plays with interruptions on. It walks off ledges that have ground within 3 tiles below, so it takes the stairs, not the knee-breaking jump. Paste it after the helpers above, from inside a level. A level is finishable if `done` comes back with 0 crashes at 60, 120 and 144 Hz.

```js
async function bot(hz) {
  let held = 0, crashes = [], done = null, jumpHeld = 0, frames = 0, last = null, rest = 0, kprev = 0
  const offC = (c) => crashes.push(c.trace.split('\n')[0]), offD = (r) => (done = r)
  g.events.on('crash', offC); g.events.on('complete', offD)
  while (!done && frames < hz * 240 && crashes.length < 5) {
    const s = sc(), b = s.player.body, at = (r, c) => (s.level.tiles[r] ?? '')[c] ?? '.'
    if (s.player !== last) { last = s.player; key('keyup', 32); key('keyup', 39); key('keyup', 37); held = 0; jumpHeld = 0; rest = 0 } // keys reset on respawn
    const plats = s.traps.flatMap((t) => t.platforms ?? []) // Deprecated platforms, while they're up
    const solid = (r, c) => at(r, c) === '#' || plats.some((p) => p.live && p.y === r && c >= p.x0 && c < p.x1)
    let wait = s.player.jumpLocked // 429: stop and wait it out
    if (s.traps.some((t) => t.brick?.body.enable && t.brick.x - b.right > -30 && t.brick.x - b.right < 140)) wait = true // OI!: stop
    if (b.blocked.down && s.traps.some((t) => (t.dropped && !t.landed) || t.flooding)) wait = true // kreeek: stop, let it drain, then jump the tank
    // Burnout: take a 0.6 s break on solid road (both feet on '#'), with nothing moving within ~10 tiles.
    const plain = b.blocked.down && [b.left, b.right].every((px) => at(feet, Math.floor(px / 32)) === '#') && !s.traps.some((t) => t.movers?.some((m) => m.active && m.body?.velocity.x && Math.abs(m.x - b.x) < 320) || (t.bus?.active && t.driving && Math.abs(t.bus.x - b.x) < 400))
    if (!rest && s.burnMs > 3500 && plain) rest = Math.ceil(hz * 0.6)
    if (rest > 0 && s.traps.some((t) => t.movers?.some((m) => m.active && m.body?.velocity.x && Math.abs(m.x - b.x) < 220))) rest = 0 // something's coming: break over
    if (rest > 0) { rest--; wait = true }
    const merge = s.traps.find((t) => t.badX !== undefined && cx >= t.def.x - 3 && cx < t.def.x + 6) // merge conflict: hop the bad door
    const kite = s.traps.find((t) => t.height && t.def.y === feet && b.right > t.def.x * 32 - 40 && b.right < t.def.x * 32 + 20)
    const kh = kite ? kite.height() : 0 // kite string: small hop while the string is high and rising
    const wired = s.level.traps.some((t) => t.type === 'wires' && t.y === feet - 1 && b.right > t.x * 32 - 40 && b.left < (t.x + 3) * 32 + 4) // walk under
    const feet = Math.round(b.bottom / 32), cx = Math.floor((b.right + 10) / 32)
    const trap = (types, dy) => s.level.traps.some((t) => types.includes(t.type) && t.y === feet + dy && cx >= t.x - (dy ? 1 : 0) && cx < t.x + 3)
    if ((b.blocked.down || b.touching.down) && !jumpHeld && !wired) {
      let gap = trap(['techDebt', 'doneFlag', 'approve', 'sinkhole', 'ticket'], 0) || [0, 1, 2, 3].every((d) => !solid(feet + d, cx))
      const wall = '#^'.includes(at(feet - 1, cx)) || at(feet - 2, cx) === '#'
      const stairs = at(feet, cx) !== '#' && [1, 2, 3].some((u) => [0, 1, 2].some((d) => at(feet - u, cx + d) === '#')) // road ends, something higher ahead
      const bus = s.traps.some((t) => t.bus?.active && t.driving && t.bus.x - 56 - b.right > 0 && t.bus.x - 56 - b.right < 110)
      const bots = s.traps.some((t) => t.movers?.some((m) => m.active && m.x - 10 - b.right > 0 && m.x - 10 - b.right < 70)) // .env scrapers, monkeys, DNS shots: jump late
      const bar = s.level.traps.some((t) => t.type === 'estimate' && cx >= t.x - 1 && cx < t.x + 11) // walk the Estimate bar, never jump it
      const room = s.level.traps.some((t) => t.type === 'meeting' && cx >= t.x - 2 && cx < t.x) // over the meeting room's roof
      // Platforms that come and go (Model of the Week, Flaky Test, the 99% bar): only jump to one that's up, not warning, with time left.
      for (const t of s.traps) {
        if (!t.platforms || t.from === undefined || !gap || cx < t.from || cx >= t.end) continue
        const next = t.platforms.find((p) => p.x0 >= cx)
        if (next && !(next.live && !next.warn && (next.leftMs ?? Infinity) > 1100)) wait = true
      }
      // Invisible overlay: a full jump bonks; walk to the very edge and tap jump (a tiny hop goes under it).
      const ov = s.level.traps.find((t) => t.type === 'overlay' && t.y === feet && b.right > t.x * 32 - 40 && b.right < t.x * 32 + 40)
      if (ov) { gap = false; if (b.right >= ov.x * 32 + 10) { key('keydown', 32); jumpHeld = 2 } }
      else if (merge) { if (b.right >= merge.badX * 32 - 4 && b.right < merge.badX * 32 + 6) { key('keydown', 32); jumpHeld = 2 } }
      else if (kite) { gap = false; if (b.right >= kite.def.x * 32 + 8) { key('keydown', 32); jumpHeld = 2 } else if (b.right >= kite.def.x * 32 - 16 && !(kh >= 60 && kh <= 95 && kh > kprev)) wait = true }
      else if ((!wait || bus) && !bar && (gap || wall || stairs || bus || bots || room || trap(['cow', 'coffee', 'legacy', 'freeze', 'popRebar'], -1) || s.traps.some((t) => t.landed && t.def.y === feet - 1 && cx >= t.def.x - 1 && cx < t.def.x + 2)))
        { key('keydown', 32); jumpHeld = s.traps.some((t) => t.height && t.def.x - cx >= 1 && t.def.x - cx <= 6) ? Math.ceil(hz / 6) : hz / 2 } // short jumps before a kite
    }
    kprev = kh
    if (jumpHeld > 0 && --jumpHeld <= 0) key('keyup', 32)
    const want = wait ? 0 : s.stepClock < s.swapUntil ? 37 : 39 // keyboard layout swapped: hold left to go right
    if (want !== held) { if (held) key('keyup', held); if (want) key('keydown', want); held = want }
    if (s.scene.isPaused()) { await new Promise((r) => setTimeout(r, 0)); document.querySelector('.huddle-no')?.click(); s.endStandup(); last = null } // a huddle pauses until answered; pausing releases held keys, so press them again
    T += 1000 / hz; g.step(T, 1000 / hz); frames++
    if (frames % 600 === 0) await new Promise((r) => setTimeout(r, 0))
  }
  key('keyup', 39); key('keyup', 37); key('keyup', 32); g.events.off('crash', offC); g.events.off('complete', offD)
  return { hz, crashes, done: done && { crashes: done.crashes, s: done.timeMs / 1000 } }
}
// One seed: sc().restartRun(); run(60, 50); await bot(60)
// Many seeds (a level with slots must pass all of them):
const startSeed = (seed) => { const s = sc(); s.scene.restart({ level: s.source, run: { crashes: 0, carried: 0, checkpoint: -1, timeMs: 0, seed, interrupts: 0, lastInterruptMs: -Infinity } }); run(60, 50) }
const results = []
for (let i = 1; i <= 50; i++) for (const hz of [60, 144]) {
  startSeed(i * 1237 % 65536); const picks = sc().level.slotPicks?.join(',')
  results.push({ seed: i * 1237 % 65536, hz, picks, ...(await bot(hz)) })
  document.querySelector('.pr button')?.click(); run(60, 30) // close the results card
}
results.filter((r) => !r.done || r.crashes.length) // must be []
```

## What only a human can judge

- Does the jump feel tight, not floaty or heavy?
- Are tells readable at full speed, on a phone as well as a desktop?
- Do the touch buttons sit where thumbs rest? Is anything important hidden behind them?
- Are the sounds fun, or annoying by the tenth crash?
- Is the crash message readable before it fades (currently 5 s)?
- Does each joke land? Read [writing-jokes.md](writing-jokes.md) and be honest.
