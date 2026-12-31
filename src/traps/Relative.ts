import type Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * A relative at the wedding, beside the road, who has spotted you. Run past and you get a wave.
 * Stop anywhere near her (a burnout break, a pause at the edge of a gap) and it's "babu, salary kati
 * ho? biha kahile?" (how much do you earn? when are you getting married?), and the evening is gone.
 * Harmless to touch: she isn't in the way. Don't stop.
 * JSON: x, y = the tile she stands in (on the row below). No trigger.
 */
export class Relative extends Trap {
  /** Read by the test bot (docs/testing.md): true while stopping here would crash you. */
  watching = false
  private waved = false
  private armed = false // only once you've come at her from the left: a respawn next to her isn't a conversation
  private stillMs = 0
  private readonly cx: number
  private readonly eyes: Phaser.GameObjects.Text

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    this.cx = (def.x + 0.5) * TILE
    const ground = (def.y + 1) * TILE
    this.scene.add.text(this.cx, ground, def.x % 2 ? '👵' : '🧓', { fontSize: '24px' }).setOrigin(0.5, 1)
    this.eyes = this.scene.add.text(this.cx, ground - 30, '👀', { fontSize: '12px' }).setOrigin(0.5, 1).setAlpha(0)
  }

  update(deltaMs: number): void {
    const R = TRAPS.relative
    const body = this.player.body as Phaser.Physics.Arcade.Body
    const dx = body.center.x - this.cx
    if (dx < -this.param(R, 'rangePx')) this.armed = true
    if (!this.armed) return
    if (!this.waved && dx > -this.param(R, 'waveRangePx')) {
      this.waved = true
      this.ctx.triggered() // no huddle or standup pause next to her: you'd be left standing still
      play('ping')
      this.say(this.cx, (this.def.y + 1) * TILE - 44, '👋 babu! ke cha?', '#ffcf73')
    }
    this.watching = Math.abs(dx) < this.param(R, 'rangePx')
    this.eyes.setAlpha(this.watching ? 1 : 0)
    this.stillMs = this.watching && body.velocity.x === 0 && body.blocked.down ? this.stillMs + deltaMs : 0
    if (this.stillMs < this.param(R, 'stillMs')) return
    this.stillMs = -Infinity // once
    this.say(this.cx, (this.def.y + 1) * TILE - 44, 'salary kati ho? biha kahile? 💍', '#ff8a7a')
    this.ctx.crash('relative')
  }
}
