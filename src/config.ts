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

// Trap defaults. A level can override any of these per placement with "params".
export const TRAPS = {
  techDebt: {
    width: 3, // tiles; wide enough that you can't just walk across before it drops
    delayMs: 120, // standing on it -> it drops after this long
  },
  cow: {},
  microbus: {
    warnMs: 800, // horn + "Khali cha!" + shaking before it pulls out
    speed: 360, // px/s
    direction: -1, // -1 drives left (towards a player coming from the left)
  },
  doneFlag: {
    pitWidth: 3, // tiles of road that drop when the flag runs away
    slideTiles: 6,
  },
} as const
