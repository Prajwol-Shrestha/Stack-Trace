import Phaser from 'phaser'
import { PLAYER } from '../config'
import type { InputState } from '../systems/input'

export class Player extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body

  // Timestamps in ms (scene time), so coyote time and buffering don't depend on frame rate.
  private lastGroundedAt = -Infinity
  private lastJumpPressedAt = -Infinity
  private jumpWasDown = false
  private canCutJump = false

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player')
    scene.add.existing(this)
    scene.physics.add.existing(this)
    this.body.setMaxVelocityY(PLAYER.maxFallSpeed)
    this.body.setGravityY(PLAYER.gravity)
  }

  update(input: InputState, now: number): void {
    const body = this.body

    // Run: no acceleration, instant start and stop.
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0)
    body.setVelocityX(dir * PLAYER.runSpeed)
    if (dir !== 0) this.setFlipX(dir < 0)

    if (body.blocked.down) this.lastGroundedAt = now

    const jumpPressed = input.jump && !this.jumpWasDown
    this.jumpWasDown = input.jump
    if (jumpPressed) this.lastJumpPressedAt = now

    // Coyote time + jump buffer.
    if (now - this.lastJumpPressedAt <= PLAYER.jumpBufferMs && now - this.lastGroundedAt <= PLAYER.coyoteMs) {
      body.setVelocityY(-PLAYER.jumpVelocity)
      this.lastJumpPressedAt = -Infinity
      this.lastGroundedAt = -Infinity
      this.canCutJump = true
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
}
