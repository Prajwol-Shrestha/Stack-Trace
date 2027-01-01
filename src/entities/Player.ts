import Phaser from 'phaser'
import { BODY, PLAYER, TILE } from '../config'
import type { InputState } from '../systems/input'
import { play } from '../systems/sound'

export class Player extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body

  /** What you see. Squashes and stretches without touching the physics body. */
  readonly visual: Phaser.GameObjects.Image
  /** Knee warning: shows once the current drop is long enough to hurt. */
  private readonly warn: Phaser.GameObjects.Text
  /** Height of the last landing's drop, in px. The scene turns a long one into a crash. */
  lastFall = 0
  /** Run speed multiplier (coffee). Reset by the respawn, like everything else. */
  speedScale = 1
  jumpScale = 1 // New Model: a stronger jump for a while
  sitFor = 0 // the chair: set ms here; the player stays put that long (kept apart from speedScale, which coffee owns)
  private sitUntil = -Infinity
  /** 429: jump presses are ignored (Wednesday's rate limit). Reset by the respawn. */
  jumpLocked = false
  /** Take-offs so far (format on save reformats on each one). */
  jumps = 0

  // Timestamps in ms (physics-step clock), so coyote time and buffering don't depend on frame rate.
  private lastGroundedAt = -Infinity
  private lastJumpPressedAt = -Infinity
  private jumpWasDown = false
  private canCutJump = false
  private wasGrounded = true
  private peakBottom = 0 // highest point (smallest y) of the feet since leaving the ground

  constructor(scene: Phaser.Scene, x: number, y: number, belly: number) {
    super(scene, x, y, 'dev-0')
    scene.add.existing(this)
    scene.physics.add.existing(this)
    this.setVisible(false)
    this.body.setSize(PLAYER.width, PLAYER.height) // texture is wider (belly room); the hitbox isn't
    this.visual = scene.add.image(x, y, `dev-${belly}`).setOrigin(0.5, 1)
    this.warn = scene.add
      .text(x, y, '!', { fontFamily: 'monospace', fontSize: '16px', fontStyle: 'bold', color: '#ffcf73', stroke: '#0d0c1a', strokeThickness: 4 })
      .setOrigin(0.5, 1)
      .setVisible(false)
    this.body.setMaxVelocityY(PLAYER.maxFallSpeed)
    this.body.setGravityY(PLAYER.gravity)
    this.peakBottom = this.body.bottom
  }

  update(input: InputState, now: number): void {
    const body = this.body
    const grounded = body.blocked.down

    // Run: no acceleration, instant start and stop.
    if (this.sitFor > 0) {
      this.sitUntil = now + this.sitFor
      this.sitFor = 0
    }
    const dir = now < this.sitUntil ? 0 : (input.right ? 1 : 0) - (input.left ? 1 : 0)
    body.setVelocityX(dir * PLAYER.runSpeed * this.speedScale)
    if (dir !== 0) this.visual.setFlipX(dir < 0)

    // Knees: measure each drop from its highest point to where you land.
    this.lastFall = 0
    if (grounded) {
      if (!this.wasGrounded) {
        this.lastFall = body.bottom - this.peakBottom
        this.squash(1.25, 0.75, 110) // landing
      }
      this.peakBottom = body.bottom
      this.lastGroundedAt = now
    } else {
      this.peakBottom = Math.min(this.peakBottom, body.bottom)
    }
    this.wasGrounded = grounded

    const jumpPressed = input.jump && !this.jumpWasDown
    this.jumpWasDown = input.jump
    if (jumpPressed && !this.jumpLocked) this.lastJumpPressedAt = now

    // Coyote time + jump buffer.
    if (now - this.lastJumpPressedAt <= PLAYER.jumpBufferMs && now - this.lastGroundedAt <= PLAYER.coyoteMs) {
      body.setVelocityY(-PLAYER.jumpVelocity * this.jumpScale)
      this.lastJumpPressedAt = -Infinity
      this.lastGroundedAt = -Infinity
      this.canCutJump = true
      this.jumps++
      this.squash(0.75, 1.25, 160) // take-off stretch
      play('jump')
    }

    // Release early: cut the jump short (once per jump).
    if (this.canCutJump && !input.jump && body.velocity.y < 0) {
      body.setVelocityY(body.velocity.y * PLAYER.jumpCutMultiplier)
      this.canCutJump = false
    }
    if (body.velocity.y >= 0) this.canCutJump = false

    // Heavier gravity while falling.
    body.setGravityY(body.velocity.y > 0 ? PLAYER.gravity * PLAYER.fallGravityMultiplier : PLAYER.gravity)
  }

  /** Call once per frame after physics: puts the visual on the body's feet. */
  syncVisual(): void {
    const x = Math.round(this.body.center.x)
    const y = Math.round(this.body.bottom)
    this.visual.setPosition(x, y)
    const falling = !this.body.blocked.down && this.body.velocity.y > 0
    this.warn.setVisible(this.visual.visible && falling && this.body.bottom - this.peakBottom > BODY.kneeWarnFallTiles * TILE)
    this.warn.setPosition(x, y - PLAYER.height - 4)
  }

  hide(): void {
    this.visual.setVisible(false)
    this.warn.setVisible(false)
  }

  private squash(sx: number, sy: number, ms: number): void {
    this.scene.tweens.killTweensOf(this.visual)
    this.visual.setScale(sx, sy)
    this.scene.tweens.add({ targets: this.visual, scaleX: 1, scaleY: 1, duration: ms, ease: 'Quad.easeOut' })
  }
}
