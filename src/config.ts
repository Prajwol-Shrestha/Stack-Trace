// All tuning numbers live here. Change them, playtest, repeat.

export const VIEW = {
  width: 960,
  height: 540,
  background: 0x1b1d2a,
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
  color: 0x4fd1c5,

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

export const COLORS = {
  ground: 0x5a5f73,
  groundTop: 0x8a90a6,
} as const
