import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * The stretch reminder: "🧘 time to stretch? (ignored ×2)". Stop for a moment before the pothole and
 * you stretch. Ignore it a third time and your back locks as you reach the pothole: a short,
 * hunched jump that doesn't clear it. Tell: the reminder, and the hunch when it locks.
 * JSON: x, y = the reminder's tile (the row you stand in); the pothole is params.pitX.. (+pitW) tiles on.
 */
export class Stretch extends Trap {
  /** Read by the test bot: wait at holdX while hold is set. */
  hold = true
  readonly holdX: number
  private stillMs = 0
  private locked = false
  private readonly pitL: number
  private readonly pitR: number

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const S = TRAPS.stretch
    const sx = (def.x + 0.5) * TILE
    const ground = (def.y + 1) * TILE
    this.holdX = sx + TILE * 1.5
    this.pitL = (def.x + this.param(S, 'pitX')) * TILE
    this.pitR = this.pitL + this.param(S, 'pitW') * TILE
    this.scene.add
      .text(sx, ground - 4, '🧘 time to stretch?\n(ignored ×2)', { fontFamily: 'sans-serif', fontSize: '10px', fontStyle: 'bold', color: '#1d1d1d', backgroundColor: '#d8f0e0', padding: { x: 4, y: 2 }, align: 'center' })
      .setOrigin(0.5, 1)
    const under = this.scene.add.zone((this.pitL + this.pitR) / 2, ground + TILE * 1.5, this.pitR - this.pitL, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash(this.locked ? 'backPain' : 'pit'))
  }

  update(delta: number): void {
    const S = TRAPS.stretch
    const p = this.player
    const body = p.body as Phaser.Physics.Arcade.Body
    if (this.hold && p.x > this.holdX - TILE * 2 && p.x < this.pitL) {
      this.stillMs = body.blocked.down && body.velocity.x === 0 ? this.stillMs + delta : 0
      if (this.stillMs >= this.param(S, 'stillMs')) {
        this.hold = false
        play('checkpoint')
        this.say(0, -26, '🧘 stretched ✓', '#9be3b1', p)
      }
    }
    if (this.hold && !this.locked && p.x > this.pitL - this.param(S, 'lockPx') && p.x < this.pitL) {
      this.locked = true
      this.hold = false
      p.jumpScale = this.param(S, 'hunch')
      p.visual.setAngle(12)
      this.say(0, -26, '🦴 back locked. short jump', '#ff8a7a', p)
    }
    if (this.locked && p.x > this.pitR + TILE) {
      this.locked = false
      p.jumpScale = 1
      p.visual.setAngle(0)
    }
  }
}
