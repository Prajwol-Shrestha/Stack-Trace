import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Eye strain: nine hours of screen. Past the sign the whole view slowly blurs while you keep going,
 * with a pothole somewhere in the blur. Stand still a moment ("20-20-20: look away") and it clears.
 * Tell: the screen-time sign, and the blur itself.
 * JSON: x, y = the sign's tile (the row you stand in); trigger where the blur starts.
 */
export class EyeStrain extends Trap {
  private blur?: Phaser.Filters.Blur
  private growing = false
  private stillMs = 0
  private amount = 0

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const sx = (def.x + 0.5) * TILE
    const ground = (def.y + 1) * TILE
    this.scene.add
      .text(sx, ground - 4, '👀 screen time today: 9 h 12 m', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#cfe6ee', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 2 } })
      .setOrigin(0.5, 1)
    this.onTrigger(() => {
      // The camera (and its filters) is rebuilt on every respawn, so the blur never outlives one.
      this.blur = this.scene.cameras.main.filters.external.addBlur(1, 0, 0, 1)
      this.growing = true
    })
  }

  private clear(): void {
    this.growing = false
    if (this.blur) this.scene.cameras.main.filters.external.remove(this.blur)
    this.blur = undefined
  }

  update(delta: number): void {
    if (!this.growing) return
    const E = TRAPS.eyeStrain
    const body = this.player.body as Phaser.Physics.Arcade.Body
    const still = body.blocked.down && body.velocity.x === 0
    this.stillMs = still ? this.stillMs + delta : 0
    if (this.stillMs >= this.param(E, 'stillMs')) {
      this.clear()
      play('checkpoint')
      this.say(0, -26, '👀 20-20-20: looked away ✓', '#9be3b1', this.player)
      return
    }
    this.amount = Math.min(1, this.amount + delta / this.param(E, 'growMs'))
    if (this.blur) this.blur.x = this.blur.y = this.amount * this.param(E, 'maxBlur')
  }
}
