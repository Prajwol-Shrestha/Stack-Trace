// The test bot: plays the real game, frame-stepped, across many builds (seeds) and refresh rates.
// Dev only: open http://localhost:5173/?bot, start any day once (so the save unlocks it), then in the console:
//   await stackBot.week(7)        // every unlocked day, 7 builds each, at 60 and 144 Hz
//   await stackBot.day('Thu', 7)  // one day
//   await stackBot.seed(0x1a2b)   // one build of the current day, returns its crashes
// A day is fair when every run comes back done with 0 crashes. See docs/testing.md for what it knows.
// Plain JS on purpose: it reads trap internals (t.brick, t.dropped, t.platforms...) that the types keep private.

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const game = () => window.game
const sc = () => game().scene.getScene('level')
let T = 9e8 // the bot's own clock: g.step() at exactly 1000/hz ms, however slow the tab is
const BURN = 3500 // take a break after this much running (burnout is 9000)

function key(type, code) {
  const e = new KeyboardEvent(type)
  Object.defineProperty(e, 'keyCode', { get: () => code })
  window.dispatchEvent(e)
}
function run(ms, hz = 60) {
  for (let t = 0; t < ms; t += 1000 / hz) game().step((T += 1000 / hz), 1000 / hz)
}

async function enter(day) {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })) // back to the title, if in a level
  game()?.loop.wake()
  await wait(700)
  const button = [...document.querySelectorAll('.days button')].find((b) => new RegExp(day).test(b.textContent))
  if (!button) throw new Error(`${day}: not unlocked on the title screen`)
  button.click()
  await wait(400)
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })) // skip the day change
  await wait(400)
  document.querySelector('.chat-reply')?.click() // and the PM's brief
  await wait(1500)
  game().loop.sleep() // from here the bot drives the clock
}

function startSeed(seed) {
  const s = sc()
  s.scene.restart({ level: s.source, run: { crashes: 0, carried: 0, checkpoint: -1, timeMs: 0, seed, interrupts: 0, lastInterruptMs: -Infinity } })
  run(50)
}

/** One run of the current day's current build. Returns { done, crashes, s }. */
async function play(hz) {
  const g = game()
  let held = 0, jumpHeld = 0, frames = 0, last = null, rest = 0, done = null, pinned = false
  const crashes = []
  const TEMPO_PX = 60 // hop the tempo when its front is this close behind you
  const onCrash = (c) => crashes.push(c.trace.split('\n')[0].slice(0, 50) + ' @' + c.trace.split('\n')[1].trim().replace(/.*tile /, ''))
  const onDone = (r) => (done = r)
  g.events.on('crash', onCrash)
  g.events.on('complete', onDone)
  while (!done && frames < hz * 300 && crashes.length < 5) {
    const s = sc(), b = s.player.body, at = (r, c) => (s.level.tiles[r] ?? '')[c] ?? '.'
    if (s.player !== last) { last = s.player; key('keyup', 32); key('keyup', 39); key('keyup', 37); held = 0; jumpHeld = 0; rest = 0 } // keys reset on respawn
    const plats = s.traps.flatMap((t) => t.platforms ?? [])
    const solid = (r, c) => at(r, c) === '#' || plats.some((p) => p.live && p.y === r && c >= p.x0 && c < p.x1)
    const feet = Math.round(b.bottom / 32), cx = Math.floor((b.right + 10) / 32)
    const trap = (types, dy) => s.level.traps.some((t) => types.includes(t.type) && !t.params?.calf && !t.params?.moves && t.y === feet + dy && cx >= t.x - (dy ? 1 : 0) && cx < t.x + 3)
    const moving = (px) => s.traps.some((t) => t.movers?.some((m) => m.active && m.body?.velocity.x && Math.abs(m.x - b.x) < px))

    let stop = s.player.jumpLocked // 429: stop it out
    if (s.traps.some((t) => t.brick?.body.enable && t.brick.x - b.right > -30 && t.brick.x - b.right < 140)) stop = true // OI!: stop
    if (b.blocked.down && s.traps.some((t) => (t.dropped && !t.landed) || t.flooding)) stop = true // kreeek: let it land and drain
    if (b.blocked.down && s.traps.some((t) => t.hold && t.holdX - b.right >= -20 && t.holdX - b.right < 24)) stop = true // splash, falling pole, live wire: wait at the line
    // The ping: wait at the edge for the seat, step on, stand still, step off when it reaches the far side.
    const ping = s.traps.find((t) => t.seat && b.right > t.edgeL - 40 && b.left < t.edgeR + 4)
    if (ping?.riding) stop = !ping.readyR
    else if (ping && b.right > ping.edgeL - 6 && b.right <= ping.edgeL + 8) stop = !ping.readyL
    // Burnout: a 0.6 s break on solid road with nothing coming; cut short if something starts coming.
    // Twists: never stand still near a FIXED tank or under a watching hard hat.
    const noStop = s.traps.some((t) => t.watching || t.chasing || (t.tempo?.active && t.tempo.x < b.x) || (t.holdX !== undefined && b.right > t.holdX - 4 && b.right < t.holdX + 260) || (t.liveJumpAt !== undefined && Math.abs(t.liveJumpAt - b.right) < 320) || (t.fixed && !t.dropped && b.x > t.cx - 200 && b.x < t.cx + 40))
    const plain = !noStop && b.blocked.down && [b.left, b.right].every((px) => at(feet, Math.floor(px / 32)) === '#') && !moving(320) && !s.traps.some((t) => t.bus?.active && t.driving && Math.abs(t.bus.x - b.x) < 400)
    if (!rest && s.burnMs > BURN && plain) rest = Math.ceil(hz * 0.6)
    if (rest > 0 && moving(220)) rest = 0
    if (rest > 0) { rest--; stop = true }
    const wired = s.level.traps.some((t) => t.type === 'wires' && !t.params?.drop && !t.params?.coil && t.y === feet - 1 && b.right > t.x * 32 - 40 && b.left < (t.x + 3) * 32 + 4) // walk under
    const merge = s.traps.find((t) => t.badX !== undefined && cx >= t.def.x - 3 && cx < t.def.x + 6) // hop the bad door

    if ((b.blocked.down || b.touching.down) && !jumpHeld && !wired) {
      let gap = trap(['techDebt', 'doneFlag', 'approve', 'phishing', 'autocomplete', 'sinkhole', 'ticket', 'offByOne'], 0) || [0, 1, 2, 3].every((d) => !solid(feet + d, cx))
      const wall = '#^'.includes(at(feet - 1, cx)) || at(feet - 2, cx) === '#'
      const stairs = at(feet, cx) !== '#' && [1, 2, 3].some((u) => [0, 1, 2].some((d) => at(feet - u, cx + d) === '#'))
      const bus = s.traps.some((t) => t.bus?.active && t.driving && t.bus.x - 56 - b.right > 0 && t.bus.x - 56 - b.right < 110)
      const tempo = s.traps.some((t) => t.tempo?.active && b.left - t.tempo.body.right > 0 && b.left - t.tempo.body.right < TEMPO_PX) // from behind: hop it
      const bots = s.traps.some((t) => t.movers?.some((m) => m.active && m.x - 10 - b.right > 0 && m.x - 10 - b.right < 70))
      const bar = s.level.traps.some((t) => t.type === 'estimate' && cx >= t.x - 1 && cx < t.x + 11)
      const room = s.level.traps.some((t) => t.type === 'meeting' && cx >= t.x - 2 && cx < t.x)
      const loop = s.traps.some((t) => t.breakX !== undefined && !t.broken && Math.abs(b.center.x - t.breakX) < 12) // headbutt break;
      const down = s.traps.some((t) => t.down && t.left - b.right > 0 && t.left - b.right < 16) // twist: wires on the road, jump them
      const lateT = s.traps.find((t) => { const at = t.liveJumpAt ?? t.jumpAt; return at !== undefined && at - b.right > 0 && at - b.right < 16 }) // moving cow, calf, loose cable end
      const late = !!lateT
      const tank = s.traps.some((t) => t.landed && t.def.y === feet - 1 && cx >= t.def.x - 1 && cx < t.def.x + 2) // only once it's down
      for (const t of s.traps) {
        if (!t.platforms || t.from === undefined || !gap || cx < t.from || cx >= t.end) continue
        const next = t.platforms.find((p) => p.x0 >= cx)
        if (next && !(next.live && !next.warn && (next.leftMs ?? Infinity) > 1100)) stop = true
      }
      const ov = s.level.traps.find((t) => t.type === 'overlay' && t.y === feet && b.right > t.x * 32 - 40 && b.right < t.x * 32 + 40)
      const tap = () => { key('keydown', 32); jumpHeld = 2 }
      if (ping) { /* no jumping: walk on, walk off */ }
      else if (ov) { gap = false; if (b.right >= ov.x * 32 + 10) tap() } // walk to the edge, tap under the overlay
      else if (merge) { if (b.right >= merge.badX * 32 - 4 && b.right < merge.badX * 32 + 6) tap() }
      else if ((!stop || bus || tempo) && !bar && !s.player.jumpLocked && (gap || wall || stairs || bus || tempo || bots || room || tank || down || loop || late || trap(['cow', 'coffee', 'legacy', 'freeze', 'popRebar', 'khasi', 'newModel', 'dependencyHell', 'chair', 'deusi'], -1))) {
        key('keydown', 32)
        // Hopping the tempo at (or near) a wait line: straight up, don't drift over the line.
        pinned = tempo && (stop || s.traps.some((t) => t.hold && t.holdX - b.right >= -20 && t.holdX - b.right < 170))
        // A loose cable end, or the npm bridge's one failed plank (the planks after it are still installing): a short hop.
        const npmHop = gap && s.traps.some((t) => t.def?.type === 'npmInstall' && cx >= t.from && cx < t.end && t.platforms.some((p) => p.live && p.x0 === cx + 1))
        jumpHeld = (lateT?.hop && !gap && !wall) || npmHop ? Math.ceil(hz * 0.1) : hz / 2
      }
    }
    if (jumpHeld > 0 && --jumpHeld <= 0) key('keyup', 32)
    // Format on save and rebase: 2-tile platforms (format's move while you're in the air). Over one on the way down: drop straight onto it.
    const hover = !b.blocked.down && b.velocity.y > 0 && s.traps.some((t) => ['formatOnSave', 'gitRebase'].includes(t.def?.type) && t.platforms.some((p) => b.center.x > p.x0 * 32 + 4 && b.center.x < p.x1 * 32 - 4 && b.bottom < p.y * 32 + 4))
    if (b.blocked.down && !jumpHeld) pinned = false
    const want = stop || hover || pinned ? 0 : s.stepClock < s.swapUntil ? 37 : 39 // layout swapped: left goes right
    if (want !== held) { if (held) key('keyup', held); if (want) key('keydown', want); held = want }
    if (s.scene.isPaused()) { // huddle: decline. The pause drops held keys, so press them again.
      await wait(0)
      document.querySelector('.huddle-no')?.click()
      last = null
    }
    game().step((T += 1000 / hz), 1000 / hz)
    if (++frames % 600 === 0) await wait(0)
  }
  key('keyup', 39); key('keyup', 37); key('keyup', 32)
  g.events.off('crash', onCrash)
  g.events.off('complete', onDone)
  return { done: !!done, crashes, s: Math.round(sc().run.timeMs / 1000) }
}

async function seed(n, hz = 60) {
  startSeed(n)
  return play(hz)
}

async function day(name, seeds = 7) {
  await enter(name)
  const fails = []
  for (let i = 1; i <= seeds; i++) {
    const n = (i * 7919) % 0x10000
    for (const hz of [60, 144]) {
      const r = await seed(n, hz)
      if (!r.done || r.crashes.length) fails.push({ day: name, build: n.toString(16), hz, done: r.done, crashes: r.crashes.join(' | '), ambushes: String(sc().level.ambushPicks), slots: String(sc().level.slotPicks) })
    }
  }
  console.log(`${name}: ${seeds * 2} runs, ${fails.length} failed`)
  return fails
}

async function week(seeds = 7) {
  const days = [...document.querySelectorAll('.days button')].map((b) => b.textContent.replace(/^[✓★] /, '')).filter((d) => d !== 'Week review')
  const fails = []
  for (const d of days) fails.push(...(await day(d, seeds)))
  if (fails.length) console.table(fails)
  else console.log(`%cAll ${days.length} days fair: ${days.length * seeds * 2} runs, 0 crashes`, 'color: #3fa45b; font-weight: bold')
  window.botResult = fails
  return fails
}

window.stackBot = { week, day, seed, enter, startSeed, run, key }
console.log('🤖 stackBot ready: await stackBot.week(7)')
