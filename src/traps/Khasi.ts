import type Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * The Dashain khasi: a goat bought for the festival, tied up beside the road and minding its own
 * business, like the cows. Except it isn't tied very well. Walk up and it bleats, then hops into the road
 * right in front of you and stands there, head down. Touch it and it butts you. Jump it.
 * JSON: x, y = the tile it lands in (on the row below). No trigger: it watches you come.
 */
export class Khasi extends Trap {
  private armed = false // only once you've come at it from the left: a respawn near it isn't a charge
  private bleated = false
  private hopped = false
  private readonly cx: number
  private readonly ground: number
  private readonly goat: Phaser.GameObjects.Text

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    this.cx = (def.x + 0.5) * TILE
    this.ground = (def.y + 1) * TILE
    // Beside the road: a step back (higher up the screen), smaller, a shade darker. Not in the way. Yet.
    this.goat = this.scene.add.text(this.cx + TILE, this.ground - 14, '🐐', { fontSize: '18px' }).setOrigin(0.5, 1).setTint(0xb0b0b0).setFlipX(true)
  }

  update(): void {
    const K = TRAPS.khasi
    const body = this.player.body as Phaser.Physics.Arcade.Body
    const dx = this.cx - body.center.x // how far ahead of you it is
    if (dx > this.param(K, 'rangePx')) this.armed = true
    if (!this.armed) return
    if (!this.bleated && dx < this.param(K, 'bleatRangePx')) {
      this.bleated = true
      play('ping')
      this.say(this.goat.x, this.ground - 40, 'myaaa 🐐', '#e6d3b0')
    }
    if (this.hopped || dx > this.param(K, 'rangePx') || !body.blocked.down) return
    this.hopped = true
    if (dx < this.param(K, 'minPx')) return // you landed right by it: too close to hop in front of you, it stays put
    const hopMs = this.param(K, 'hopMs')
    // The picture hops; the hitbox appears when it lands, on the scene clock (CLAUDE.md rule 17).
    this.scene.tweens.add({ targets: this.goat, x: this.cx, y: this.ground, scale: 1.35, duration: hopMs, ease: 'Quad.easeOut' })
    this.goat.clearTint()
    this.scene.time.delayedCall(hopMs, () => {
      this.solid(this.cx, this.ground - 12, 22, 24, () => this.ctx.crash('khasi'))
      this.say(this.cx, this.ground - 44, '🐐 head down', '#ff8a7a')
    })
  }
}
