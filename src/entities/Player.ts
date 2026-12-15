import Phaser from 'phaser'
import { PLAYER } from '../config'
import type { InputState } from '../systems/input'

export class Player extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body

  /** What you see. Squashes and stretches without touching the physics body. */
  readonly visual: Phaser.GameObjects.Image

  // Timestamps in ms (physics-step clock), so coyote time and buffering don't depend on frame rate.
  private lastGroundedAt = -Infinity
  private lastJumpPressedAt = -Infinity
  private jumpWasDown = false
  private canCutJump = false
  private wasGrounded = true

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'dev')
    scene.add.existing(this)
    scene.physics.add.existing(this)
    this.setVisible(false)
    this.visual = scene.add.image(x, y, 'dev').setOrigin(0.5, 1)
    this.body.setMaxVelocityY(PLAYER.maxFallSpeed)
    this.body.setGravityY(PLAYER.gravity)
  }

  update(input: InputState, now: number): void {
    const body = this.body
    const grounded = body.blocked.down

    // Run: no acceleration, instant start and stop.
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0)
    body.setVelocityX(dir * PLAYER.runSpeed)
    if (dir !== 0) this.visual.setFlipX(dir < 0)

    if (grounded) this.lastGroundedAt = now
    if (grounded && !this.wasGrounded) this.squash(1.25, 0.75, 110) // landing
    this.wasGrounded = grounded

    const jumpPressed = input.jump && !this.jumpWasDown
    this.jumpWasDown = input.jump
    if (jumpPressed) this.lastJumpPressedAt = now

    // Coyote time + jump buffer.
    if (now - this.lastJumpPressedAt <= PLAYER.jumpBufferMs && now - this.lastGroundedAt <= PLAYER.coyoteMs) {
      body.setVelocityY(-PLAYER.jumpVelocity)
      this.lastJumpPressedAt = -Infinity
      this.lastGroundedAt = -Infinity
      this.canCutJump = true
      this.squash(0.75, 1.25, 160) // take-off stretch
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
    this.visual.setPosition(Math.round(this.body.center.x), Math.round(this.body.bottom))
  }

  private squash(sx: number, sy: number, ms: number): void {
    this.scene.tweens.killTweensOf(this.visual)
    this.visual.setScale(sx, sy)
    this.scene.tweens.add({ targets: this.visual, scaleX: 1, scaleY: 1, duration: ms, ease: 'Quad.easeOut' })
  }
}
