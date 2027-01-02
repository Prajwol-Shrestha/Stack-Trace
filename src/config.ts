// All tuning numbers live here. Change them, playtest, repeat.

export const VIEW = {
  width: 960,
  height: 540,
  background: 0x151330,
} as const

export const TILE = 32

export const PHYSICS = {
  // Fixed physics steps per second. Same jump on 60 Hz and 120 Hz screens;
  // 120 keeps motion smooth on fast displays.
  fps: 120,
} as const

const jumpHeight = TILE * 3.3 // px, a little over 3 tiles so 3-tile ledges are reachable
const timeToApex = 0.36 // s

export const PLAYER = {
  width: 22,
  height: 30,

  runSpeed: 220, // px/s, set directly: instant start and stop

  gravity: (2 * jumpHeight) / timeToApex ** 2, // px/s^2 while rising
  jumpVelocity: (2 * jumpHeight) / timeToApex, // px/s
  fallGravityMultiplier: 1.6, // heavier on the way down, feels snappier
  maxFallSpeed: 720, // px/s
  jumpCutMultiplier: 0.45, // upward speed kept when jump is released early

  coyoteMs: 100,
  jumpBufferMs: 120,
} as const

export const CAMERA = {
  lerp: 0.15,
  deadzoneWidth: 120,
  deadzoneHeight: 80,
  lookAheadX: 72, // px: you run right into most traps, so the camera shows more road ahead
} as const

export const CRASH = {
  freezeMs: 280, // crash pose before respawn; respawn itself is instant (keep total < 500)
  // Hazard hitbox inset from the tile, in px: forgiving, smaller than it looks.
  hazardInsetX: 7,
  hazardInsetTop: 14,
  shakeMs: 180, // camera shake on crash, if the player hasn't turned it off
  shakeIntensity: 0.008,
} as const

export const BODY = {
  // Knees: a drop longer than this crashes you. Your own jump (~3.2 tiles) never does.
  kneeSafeFallTiles: 7,
  kneeWarnFallTiles: 5, // the "!" tell appears past this
  crashesPerBellyStage: 5, // "years at a desk"; purely visual, the hitbox never changes
} as const

// Speech bubbles (trap tells): on screen long enough to read. Time = base + per character.
export const SPEECH = {
  baseMs: 1200,
  msPerChar: 60, // ~16 characters a second, a relaxed reading pace mid-jump
} as const

// Party mode (LAN): ghosts of the others in your room, and sabotage (systems/party.ts).
// Your best run on this day, replayed as a see-through ghost (not in party mode: the others are the ghosts there).
export const BEST_GHOST = {
  sampleMs: 100, // where you were, this often
  alpha: 0.3,
  snapPx: 200, // a jump bigger than this between samples is a respawn: snap, don't glide
}

export const PARTY = {
  sendMs: 100, // your position, this often
  staleMs: 3000, // a ghost not heard from this long is gone (closed the tab)
  ghostAlpha: 0.4,
  ghostLerp: 0.3, // per frame toward the last position heard: smooth at 10 updates a second
  nameMax: 12, // characters
  chargesMax: 2, // sabotage charges you can hold; one per checkpoint saved
  reconnectMs: 2000, // online: wait this long before reconnecting to the relay
  newsMs: 4000, // "Asha joined the room" shows this long
  newsMax: 5, // and only the latest few
  quietJoinsMs: 2500, // after the page loads: everyone already in the room appears now, so no "joined" for them
} as const

// Random interruptions, like a real day. Times are run time, so the schedule carries across respawns.
export const INTERRUPTIONS = {
  firstMs: [8000, 14000], // first one lands somewhere in here
  gapMs: [12000, 25000], // then one every so often
  minGapMs: 8000, // never closer than this, even after a delay
  tellMs: 1000, // warning before anything that can get in your way
  respawnQuietMs: 2000, // nothing right after a respawn
  trapQuietMs: 2500, // nothing while a trap is going off
  notifyMs: 4500, // PM ping and breach email on screen
  cookieMs: 3000, // cookie banner in the air
  cookieSlideMs: 350, // it slides in this fast, then it's solid
  cookieHeadroom: 64, // px from your feet to the banner: walk under it, bonk on a jump
  powerCutMs: 3000,
  huddleCostMs: 10000, // accepting the huddle: added to your time
  ringGapMs: 2200, // the call rings (buzz, then tune) this often
  rateLimitMs: 2500, // Wednesday: 429, no jumping for this long (after the tell)
  rateLimitCalmTiles: 12, // flat road ahead it needs before it fires: room to stop
  rateLimitOkMs: 700, // "200 OK" stays up this long after
  sabotageWaitMs: 5000, // party mode: a sabotage waits this long for clear road, then lands as a huddle
  sabotageCalmTiles: 6, // clear road the 429, swap and Docker sabotages need ahead (room to stop)
  sabotageSwapMs: 2500, // party mode: left and right swapped this long (after the tell)
  sabotageSlow: 0.55, // party mode: the Docker build, your speed while it runs...
  sabotageSlowMs: 3000, // ...for this long (after the tell)
  alertFlashMs: 300, // Friday: the red flash with a prod alert
} as const

// Burnout: run without a break and you crash. Standing still for restMs (a micro-break) resets it.
// limitMs must stay well over the longest stretch a level makes you run non-stop (Production Is Down, no signal: ~4 s).
export const BURNOUT = {
  limitMs: 9000,
  restMs: 450,
  warnAt: 0.6, // fraction: the HUD starts nagging, the developer starts going red
} as const

// The checkpoint that fakes a save ("diskFull" levels): it lights up, then fails a beat later.
export const DISK_FULL = {
  failMs: 900,
  maxStretchTiles: 90, // it only fails where the two stretches it joins add up to this or less
} as const

// Trap slots: stretches of flat road that get a random trap per run (levels/slots.ts).
export const SLOT = {
  width: 16, // tiles; long enough for a microbus run-up
} as const

// Trap defaults. A level can override any of these per placement with "params".
export const TRAPS = {
  techDebt: {
    width: 3, // tiles; wide enough that you can't just walk across before it drops
    delayMs: 120, // standing on it -> it drops after this long
  },
  cow: {
    angry: 0, // 1 = headbutts on any touch (tell: 💢 and a red flush)
    stand: 0, // 1 = asleep (zzz); stands up as you come, twice as tall, and headbutts from the front. Full jump.
    moves: 0, // 1 = the one cow that moves: walks at you a couple of tiles (tell: tail swishing fast). Jump it.
    calf: 0, // 1 = a calf lies just past her (tell: 💕). Touch the calf and she charges. Jump from right at her.
    wakeRangePx: 150, // stand / moves: how close you get before it goes (from its left edge)
    wakeMinPx: 60, // closer than this when you land (from the last trap): it stays put
    standMs: 250, // getting up (the picture); the taller body arrives on the scene clock
    moveSpeed: 70, // px/s
    moveTiles: 2,
    moveLeadPx: 30, // jump this far before it: it's walking into your jump
  },
  microbus: {
    warnMs: 800, // horn + "Khali cha!" + shaking before it pulls out
    speed: 360, // px/s
    direction: -1, // -1 drives left (towards a player coming from the left)
  },
  doneFlag: {
    pitWidth: 3, // tiles of road that drop when the flag runs away
    slideTiles: 6,
  },
  // Tuesday
  puddle: {
    width: 3, // tiles of "shallow" water. It's a pothole.
    shallow: 0, // 1 = actually shallow: walk through. No chappal, the road shows through. (The slot puts rebar where you'd land.)
    splash: 0, // 1 = a bike blasts through as you arrive: the spray kills. Horn first; wait it out.
    spread: 0, // 1 = starts a tile narrower, and the rain widens it as you come. Jump from the edge.
    rangePx: 200, // splash / spread: how close you get (to the water's edge) before it goes
    minPx: 110, // closer than this when you land: it doesn't (no time to react)
    splashWarnMs: 700, // horn -> spray
    splashMs: 500, // spray up this long
    spreadMs: 300, // rain picks up -> the edge goes
  },
  coffee: {
    boost: 1.4, // run speed multiplier while it kicks in
    boostMs: 2500,
    slow: 0.85, // then the caffeine crash; still clears a 3-tile gap if you time it
    slowMs: 2000,
  },
  meeting: {
    width: 4, // tiles; 2 tall. Jump onto the roof and across.
    lockMs: 2500, // walk in: the doors lock for a "quick sync"
  },
  estimate: {
    start: 3, // tiles of bar at "2 days"
    span: 10, // tiles it grows to: the whole gap
    growTilesPerSec: 6, // slow enough to read each estimate; still always ahead of you (even on coffee)
  },
  deadline: {
    flipMs: 900, // between each "the deadline moved" flip
  },
  smallChange: {
    slideTiles: 30, // set per level: from the fake finish to the real one
  },
  // Wednesday
  hallucination: {
    width: 4, // tiles of road that isn't there; one jump clears it
    flag: 0, // 1 = also a fake "Deployed" finish on it
    shimmerMs: 700, // the tell: it breathes, real road doesn't
    tagUp: 6, // px: "✓ verified" above the road...
    flagTagUp: 76, // ...or above the fake finish
    sayUp: 96, // px: the AI's "Done!" bubble above the road
  },
  deprecated: {
    count: 2, // platforms
    width: 3, // tiles each
    gap: 2, // tiles between them (and before the first)
    deprecateMs: 900, // Framework of the Week: land, and it's gone this long after
    models: 0, // 1 = Model of the Week: released one after another on a loop, no landing needed
    releaseMs: 800, // a new model this often
    lifeMs: 2400, // each one lives this long (so three are up at once)...
    warnMs: 700, // ...the last part of it deprecated
    shakeMs: 50, // jitter while deprecated
    fallPx: 60, // a retired platform sinks this far...
    fallMs: 400, // ...this fast
    dropInPx: 24, // a new model drops in from this high...
    dropInMs: 200, // ...this fast
  },
  // Thursday
  flaky: {
    width: 4, // tiles of platform
    gap: 2, // tiles of pit each side (for the crash zone)
    passMs: 1900, // ✓ PASS: solid
    warnMs: 800, // ⚠ flaky?: still solid, flickering. Enough to cross if you're already on it.
    failMs: 1200, // ✗ FAIL: not there
    flickerMs: 90,
  },
  envLeak: {
    warnMs: 900, // from the key dropping to the bots arriving
    count: 3, // bots in the swarm
    spacing: 60, // px between them: one jump clears the swarm only if you jump late
    speed: 260, // px/s, leftwards to the key
  },
  typosquat: {
    width: 8, // tiles of fake bridge (the pit)
    realUp: 2, // rows up: the real bridge
  },
  approve: {
    width: 3, // tiles of trapdoor
    delayMs: 120, // standing on it -> it drops after this long (like Tech Debt: can't walk across)
    wallX: 0, wallY: 0, wallW: 0, wallH: 0, // the diff wall to paint, in tiles (0 wide: none)
  },
  // Friday
  progress: {
    span: 10, // tiles: the pit, and where 100% would be
    missingTiles: 3, // the 1% that never comes; a full jump clears it
    start: 1, // tiles filled at first
    fillTilesPerSec: 10, // well ahead of you
    etaMs: 900, // the ETA changes this often once it's stuck
  },
  prodDown: {
    width: 24, // tiles of road that fall away
    collapseTilesPerSec: 6.4, // you run ~6.9 tiles/s: keep running and it never catches you
    headStartTiles: 1, // it starts this far behind the first tile
    flashMs: 400, // the red flash with the siren
    gapAt: 13, // a hole this many tiles in, already gone: jump it mid-panic (0: none)
    gapW: 2,
  },
  dns: {
    gateMs: 4500, // how long the gate is "resolving" while DNS fires at you
    shotMs: 1100, // one NXDOMAIN about this often, on an uneven beat (RHYTHM in Dns.ts)
    shotSpeed: 180, // px/s
    shotRangePx: 600, // a shot is gone this far left of DNS
  },
  womm: {
    width: 3, // tiles of road: solid the first time, gone in prod
    delayMs: 120, // in prod it drops this long after you land
  },
  popup: {
    restartW: 3, // "Restart now": fake, drops when you land (pit tiles 0..)
    laterAt: 4, // "Later": real, from this pit tile
    laterW: 3,
    delayMs: 120,
  },
  freeze: {
    fallPx: 260, // drops from this high
    fallMs: 350, // the trigger is close enough that, running flat out, it lands on you
  },
  // Ambushes: on the calm road between the obvious traps
  sinkhole: {
    width: 2, // tiles that cave
    delayMs: 60, // you can't walk off it in time
    markAlpha: 0.25, // the spray-paint tell, mostly worn off
    markAt: 0, // 0: the mark is on the hole; -1: one tile early, on solid road (the wrong-mark ambush)
  },
  outage: {
    darkMs: 1300, // pitch black: you jump the gap from memory
    diyo: 0, // 1 = Laxmi Puja: oil lamps on the road around the gap burn through the dark
  },
  quickCall: {
    showMs: 1400, // the call screen covers the middle this long (the game keeps running)
  },
  autocorrect: {
    tellMs: 500, // the popup, then the swap
    swapMs: 2000,
  },
  npmInstall: {
    count: 8, // planks; one fails (random per run, never the first two)
    buildMs: 170, // one package per, until the failure
    slowMs: 420, // one package per after it ("resolving peer dependencies…")
    auditMs: 1500, // after the error, before audit fix --force starts removing planks
    removeMs: 160,
  },
  mergeConflict: {
    delayMs: 80, // the bad door's floor goes this long after you step on it
  },
  offByOne: {
    width: 1, // open tiles, numbered 0..width-1; tile `width` looks like road and caves (a hop clears the gap and lands on it)
    delayMs: 60, // you can't walk off it in time
    tellAlpha: 0.35, // the faint index on the fake tile
  },
  infiniteLoop: {
    width: 10, // tiles from `while (true) {` to `}`
    laps: 3, // reaching the `}` this many times hangs the page
    breakUpTiles: 3, // the `break;` block's bottom, over the road: a full jump bonks it, walking under doesn't
  },
  formatOnSave: {
    pit: 10, // tiles
    width: 2, // each platform
    firstAt: 2, // pit tiles to each platform's resting spot (gaps of 2)
    secondAt: 6,
    shiftTiles: 1, // each save re-indents them this far (the next one un-indents): steer mid-air
    shiftMs: 120,
  },
  gitRebase: {
    pit: 10, // tiles
    width: 2, // each commit
    stepMs: 550, // one rebase step this often...
    moveMs: 150, // ...and the commits slide this fast (whoever was on one falls)
  },
  ticket: {
    delayMs: 250, // the jingle, then the road: running flat out you're over the middle of the pit
  },
  wires: {
    width: 3, // tiles
    highPx: 150, // where it hangs: over the top of a full jump
    lowPx: 40, // where it sags to: 10 px over your head standing, under any jump
    rangePx: 70, // how close you get before the tie snaps
    sagMs: 160,
    drop: 0, // twist: 1 = already sagging at head height; walk up and the other tie snaps, down to the road. Jump it.
    dropRangePx: 120, // further out than rangePx: you see it land before you get there
    dropMinPx: 70, // landing closer than this (from the last trap), it holds: no time to see it and jump
    downPx: 8, // px: the live part on the road, under any jump
    downInsetPx: 14, // px off each end (the ends hang off the poles; a slowed, burnt-out jump still clears it)
    coil: 0, // -1 / 1: one tie snaps and that end's loose cable lands on the road before / after the poles. The rest stays up. Jump the end.
    coilRangePx: 210, // how far from the spot it lands you are when it snaps
    coilMinPx: 110, // closer than this: it holds (no time to see it land)
    coilFallMs: 250,
    kite: 0, // 1 = Dashain: a cut kite's string instead of cables; behaves like drop
  },
  liveWire: {
    pivotPx: 110, // the snapped cable hangs from this high on its pole...
    lengthPx: 100, // ...this long: the live end swings 10 px off the road at the bottom
    amplitudeDeg: 55, // out at the ends it's over your head; low only near the middle
    periodMs: 2400,
    tipPx: 14, // the live end's hitbox
    waitPx: 110, // the safe place to wait, left of the pole (read by the bot): the live end reaches 89 px, so standing here (even 20 px past) it can't touch you
  },
  pole: {
    lengthTiles: 3, // it falls to the right, along the road, this long
    rangePx: 230, // how close you get before it goes
    minPx: 120, // closer than this when you land: it stands
    fallMs: 1000, // slow at first, then all at once
    downPx: 10, // the fallen pole and its live cables, on the road
  },
  fridayDeploy: {
    drop: 0, // rows from the ledge down to the road; 0 = the fire stays up there
    rangePx: 170, // how close (on the road) you get before it drops
    minPx: 70, // closer than this: it stays up
    fallMs: 380,
    burnMs: 1300, // burning on the road this long, then "rolled back"
  },
  ransomware: {
    lengthTiles: 13, // the red wave encrypts this much road, then the patch lands
    speed: 180, // px/s: slower than you (runSpeed 220), if you don't stop
    heightPx: 140, // taller than any jump: you can't hop over it
  },
  brick: {
    dropPx: 200, // how high the worker is
    fallMs: 420, // aimed this far ahead: stop within ~0.2 s of the shout and it lands in front of you
    aim: 1, // twist: 0 = the hard-hat worker shouts and waits: stop near and he drops it on you. Keep moving.
    watchPx: 160, // px past the scaffolding he still watches for you to stop
  },
  tank: {
    upPx: 96, // the slab's height over the road
    fallMs: 340, // lets go when a runner is this long from being under it (~75 px)
    minLeadPx: 40, // walking up slowly still drops it this far ahead of you
    floodPx: 320, // the water runs this far down the road to the right: past it, it gets you
    floodHeightPx: 14,
    floodMs: 1000, // longer than a full jump's air time: you can't hop it
    fixed: 0, // twist: 1 = "FIXED ✓": runners pass under; stand still near it and it lets go, the flood runs back at you
    fixedRangePx: 110, // px left of the tank (and under it) where standing still counts
    fixedStillMs: 350, // standing still this long (a burnout break, waiting for a creak)
  },
  popRebar: {
    rangePx: 50, // it springs when you're this close
    riseMs: 110,
    tipsPx: 5, // how much shows before it springs
  },
  overlay: {
    width: 2, // tiles of gap (a short hop clears it)
    upTiles: 2, // empty rows between the road and the block: a full jump bonks, a hop goes under
    outlineAlpha: 0.05, // the 1px border nobody removed
  },
  noSignal: {
    width: 26, // tiles with no signal
    graceMs: 6000, // in it this long and the incident escalates
  },
  // Weekend
  monkey: {
    warnMs: 300, // "wants your phone" before it charges
    speed: 230, // px/s toward you
    count: 2, // a troop: you land from the first one into the second
    spacing: 400, // px between them: you land, and the second one is right there
    goneBehindPx: 400, // it leaves once this far behind you
  },
  // Saturday
  baja: {
    warnMs: 700, // "dhum dhum" before the band turns the corner
    speed: 140, // px/s toward you: a procession, not a charge
    count: 3, // drum, trumpet, sax, shoulder to shoulder
    spacing: 26, // px between players: one long thing to jump
    goneBehindPx: 400, // it marches off once this far behind you
  },
  relative: {
    waveRangePx: 260, // "babu!" from this far: the tell
    rangePx: 110, // stand still within this, either side, and she has you
    stillMs: 350, // standing still this long (a burnout break, a pause at a gap) is a conversation
  },
  // Wednesday, later
  autocomplete: {
    width: 3, // tiles of suggested road
    real: 0, // 1: the suggestion is right (solid)
  },
  vibeBridge: {
    width: 6, // tiles over the pit; the last one is the missing plank
    graceMs: 250, // first step -> the first plank goes
    collapseMs: 260, // then one plank per this long (you run one in about 145 ms)
  },
  newModel: {
    boost: 1.35, // jump velocity multiplier: the landing overshoots by about 1.5 tiles
    boostMs: 2500, // then v8.0.1 reverts it (sooner once you're past the wires)
    wireX: 7, wireW: 3, // the wires over the pothole, tiles from the pickup
    wirePx: 160, // their lowest point over the road: a normal jump's head tops out at about 136, v8's at about 222
  },
  dependencyHell: {
    height: 2, // crates tall
  },
  migration: {
    segments: 3, // stretches of bridge, each with its upgrade
    segW: 3, // tiles each: 9 tiles of pit, too far to jump
    dropMs: 900, // you take the upgrade -> the stretch you're on breaks after this long (running across one takes about 435 ms)
  },
  rewrite: {
    width: 8, // tiles of legacy road over the pit
    rangePx: 224, // this close (still on real road) and the rewrite starts: the old road goes at once, about 1 s of running from the edge
    buildMs: 2800, // cargo build: wait this long at the edge
    crates: 312, // for the build bar
  },
  npc: {
    who: 0, // which NPC (NPCS in Npc.ts)
    rangePx: 120, // they speak when you're this close
  },
  // Thursday, later
  mfaGate: {
    height: 4, // tiles: too tall to jump
    rangePx: 200, // you this close and the code is sent
    sendMs: 1200, // "sending code…"
    openMs: 1400, // the code is good this long (from 1.5 tiles out you're through in about 0.4 s)
    resendMs: 600, // expired: it sends a new one after this long
  },
  giftCards: {
    count: 3,
    spacingPx: 40,
    lowPx: 48, // the cards' bottom over the road: 18 px over your head standing, in the way of any jump
    sayRangePx: 260,
  },
  // The developer's body, later
  eyeStrain: {
    growMs: 2500, // to full blur, while you keep going
    maxBlur: 3, // the blur filter's strength at full
    stillMs: 500, // stand still this long and it clears (20-20-20)
  },
  stretch: {
    pitX: 9, pitW: 3, // the pothole, tiles from the reminder
    stillMs: 450, // stand still this long before the pothole and you've stretched
    lockPx: 48, // not stretched by this close to the pothole: the back locks
    hunch: 0.45, // jump velocity while locked: not enough for 3 tiles, even from the very edge
  },
  chair: {
    sitMs: 900, // how long it keeps you
  },
  // Sprint 2
  phishing: {
    width: 3, // tiles of link
    delayMs: 120, // step on it -> the road drops after this long (can't walk across)
  },
  tokenLimit: {
    width: 12, // tiles of answer over the pit (a run takes about 1.75 s). Keep the crossing under INTERRUPTIONS.trapQuietMs (about 17 tiles)
    limitMs: 3000, // the answer stops here, from your first step on it
    maxTokens: 4096, // what the counter counts to
  },
  // Dashain
  landslide: {
    width: 12, // tiles from the sign to where the rocks come down
    warnMs: 600, // pebbles and "krrr…" before the first rock
    rockMs: 1400, // one rock about this often, on an uneven beat (RHYTHM in Landslide.ts): room to land between two
    minPx: 160, // no new rock while you're closer than this to where they fall
    speed: 170, // px/s, rolling at you
    rangePx: 700, // a rock is gone this far past where it fell
  },
  khasi: {
    rangePx: 200, // you this close (on the ground, from the left) and the goat hops into the road
    hopMs: 260, // the hop; its hitbox lands when the hop does
    minPx: 140, // closer than this when you land near it: no room to hop in front of you, it stays put
    bleatRangePx: 360, // "myaa" from this far: the tell
  },
  ping: {
    width: 8, // tiles of pit under the swing: twice what anyone can jump
    seatPx: 64, // the plank
    amplitudeDeg: 35, // out at each end the seat is level with the road, against the edge; it dips about a tile in the middle
    periodMs: 3200, // edge to edge and back
    readyPx: 5, // the seat this close to an edge counts as there (read by the bot)
    pitMarginPx: 8, // the pit's crash band starts this far below the lowest point of the swing
  },
  // More traps
  tz: {
    width: 6, // tiles of gap: too wide to jump
    rangePx: 200, // "⏳ +5:45" when you're this close to the edge (on the ground)
    lateMs: 1800, // then the bridge goes live: walk straight on and you're in the gap first
  },
  ciDoor: {
    rangePx: 160, // standing this close re-runs the job
    rerunMs: 1500, // 🟡
    openMs: 1500, // ✅ for this long...
    warnMs: 500, // ..."(flaky?)" for the last of it
    needMs: 650, // the bot goes through only with at least this much ✅ left
  },
  dependabot: {
    planks: 9, // one tile each, end to end; one near the start is the major bump (no plank)
  },
  tempo: {
    minPx: 120, // armed only from further back than this
    speed: 520, // px/s: far faster than you run, so it's under you only briefly: a hop clears it
    widthPx: 44,
    heightPx: 24, // low: a hop clears it
    gonePx: 900, // gone this far ahead of you
  },
  fuel: {
    bikes: 8, // one tile each
    heightPx: 24,
    firstRunning: 4, // the running bike is at least this far in: the hop onto the queue never lands on it
  },
  // Sprint 2
  police: {
    rangePx: 200, // the whistle, when you're this far short of the stop line (on the ground)
    minPx: 100, // armed only from further back than this: a landing right at the line gets no bus
    turnPx: 48, // the bus turns off into the gully this far past the line: stopped at the line, it never reaches you
    spawnPx: 500, // it comes from this far past the turn...
    speed: 360, // ...this fast (px/s): keep walking and you meet it before it turns
  },
  jatra: {
    ditch: 2, // tiles of Melamchi pipe ditch, one tile deep
    widthTiles: 3, // the chariot
    heightTiles: 5, // far over any jump
    gapTiles: 6, // parked this far past the ditch
    clearPx: 4, // its hitbox stops this far above the road: down in the ditch you're under it
    rangePx: 200, // the crowd starts pulling when you're this close to the ditch (on the ground)
    speed: 100, // px/s: from the trigger you reach the ditch a second before it does
    goneBehindPx: 700, // gone this far past the ditch
  },
  // Tihar
  kukur: {
    growlRangePx: 240, // "grrr…" when you're this far from it (on the ground, from the left)
    minPx: 170, // landing closer than this: no time to see it wake, it sleeps on
    biteRangePx: 100, // still coming when you're this close after the growl: it goes for you
    stillMs: 600, // stand still this long after the growl and it goes back to sleep
    waitPx: 150, // where to stop (read by the bot): inside the growl, short of the bite
  },
  deusi: {
    rangePx: 260, // "deusi re!" from this far: the tell
    holdMs: 3200, // walk into them: they sing this long, then you've paid
    verses: 3,
  },
  patake: {
    width: 6, // tiles of string: too long to jump
    lightRangePx: 220, // the far end is lit when you're this close to the start (on the ground, from the left)
    minPx: 40, // closer than that (landing from the last trap): nobody lights it
    tilesPerSec: 4, // the bangs run back along the string this fast
    pauseMs: 900, // halfway it smoulders this long, then goes again
    blastPx: 20, // px either side of the bang that kill
    blastHeightPx: 44, // and this high: a full jump over the bang clears it
    waitPx: 64, // where to wait (read by the bot)
  },
  bridge: {
    width: 18, // planks
    dropMs: 220, // a touched plank drops this long after; you cross one in ~145 ms
    missingAt: 10, // these planks are already gone (0: none): jump mid-bridge
    missingW: 2,
    sagPx: 10, // the ropes' sag (drawn only)
  },
} as const

/** Git rebase: pit tiles of each commit, one layout per step; the last holds (gaps of 2, like the start). */
export const REBASE_LAYOUTS: readonly (readonly number[])[] = [[5, 1], [0, 7], [7, 3], [2, 6]]

// Monsoon (Tuesday): rain streaks scroll over the whole screen.
export const RAIN = {
  speedX: -70, // px/s; wind from the right
  speedY: 620,
  alpha: 0.55,
  tint: 0xa3acc4, // backdrop greyed by the cloud
} as const

// Thursday: night at the office. The city behind is dimmed to this.
export const NIGHT = {
  tint: 0x5a6390,
} as const

// Friday: power cut all day. Only your laptop glows.
export const BLACKOUT = {
  tint: 0x6a70a0, // the city, dimmed (the overlay does the rest)
  alpha: 0.85, // the dark around you (keeps the road ahead readable)
  scale: 1.5, // the glow's size
  glowRadius: 150, // px: the laptop's warm light on you and the road
  glowAlpha: 0.3,
} as const

// Between days (ui/DayChange.tsx). Any key or tap skips.
export const STORY = {
  walkHomeMs: 3600, // dusk to night, walking home, the late commit
  clockFlipMs: 700, // 23:47 shown before it flips to 09:00
  cardMs: 2400, // the day's title card
} as const
