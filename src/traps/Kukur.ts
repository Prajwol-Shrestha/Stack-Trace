import type Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Kukur Tihar: the street dog's day. A marigold garland, red tika, a plate of meat and sel roti, and it's
 * asleep beside the road with its belly full. Run up and it lifts its head: "grrr…". Keep coming and it
 * goes for your ankles (it chases bikes every other night of the year too). Stop when it growls, let it
 * look at you, and it puts its head back down. Then walk past. Tell: the growl. Beat it: stop.
 * JSON: x, y = the tile it lies in (on the row below), beside the road (not solid). No trigger.
 */
export class Kukur extends Trap {
  /** Read by the test bot (docs/testing.md): wait at holdX while hold is set. */
  hold = true
  readonly holdX: number
  private armed = false // only for someone coming from the left: a respawn near it isn't a walk-by
  private growled = false
  private settled = false
  private stillMs = 0
  private readonly cx: number
  private readonly ground: number
  private readonly dog: Phaser.GameObjects.Text
  private readonly zzz: Phaser.GameObjects.Text

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    this.cx = (def.x + 0.5) * TILE
    this.ground = (def.y + 1) * TILE
    this.holdX = this.cx - this.param(TRAPS.kukur, 'waitPx')
    this.dog = this.scene.add.text(this.cx, this.ground - 2, '🐕', { fontSize: '22px' }).setOrigin(0.5, 1).setFlipX(true).setAngle(-8)
    // The garland and the tika: it's their day.
    const g = this.scene.add.graphics()
    for (let k = 0; k < 7; k++) g.fillStyle(k % 2 ? 0xf2a516 : 0xf26b16).fillCircle(this.cx - 9 + k * 2.6, this.ground - 14 + Math.abs(k - 3), 2.6)
    this.scene.add.circle(this.cx - 7, this.ground - 21, 1.8, 0xd92b2b)
    this.scene.add.text(this.cx + 14, this.ground - 4, '🍖', { fontSize: '10px' }).setOrigin(0.5, 1)
    this.zzz = this.scene.add.text(this.cx + 4, this.ground - 26, 'z z', { fontFamily: 'monospace', fontSize: '10px', color: '#cfe6ee' }).setOrigin(0.5, 1)
    this.scene.tweens.add({ targets: this.zzz, y: '-=6', alpha: 0.3, duration: 900, yoyo: true, repeat: -1 })
  }

  update(deltaMs: number): void {
    const K = TRAPS.kukur
    const body = this.player.body as Phaser.Physics.Arcade.Body
    const dx = this.cx - body.right // how far ahead of you it is
    if (dx > this.param(K, 'minPx') && body.blocked.down) this.armed = true // short of it, on the road (a respawn near it counts)
    if (!this.armed || this.settled) return
    if (!this.growled) {
      if (dx > this.param(K, 'growlRangePx') || !body.blocked.down) return
      if (dx < this.param(K, 'minPx')) {
        this.settled = true // you landed right by it (from the last trap): no time to see it wake, so it sleeps on
        this.hold = false
        return
      }
      this.growled = true
      this.ctx.triggered()
      play('ping')
      this.zzz.setVisible(false)
      this.dog.setAngle(0).setY(this.ground)
      this.say(this.cx, this.ground - 34, 'grrr… 🐕', '#ff8a7a')
      return
    }
    this.stillMs = body.velocity.x === 0 && body.blocked.down ? this.stillMs + deltaMs : 0
    if (this.stillMs >= this.param(K, 'stillMs')) {
      this.settled = true
      this.hold = false
      this.dog.setAngle(-8).setY(this.ground - 2)
      this.zzz.setVisible(true)
      this.say(this.cx, this.ground - 34, '🌼 (it\'s their day)', '#ffe9a8')
      return
    }
    if (dx > this.param(K, 'biteRangePx')) return
    this.settled = true
    this.scene.tweens.add({ targets: this.dog, x: body.center.x + 10, duration: 120 }) // the picture lunges; the crash is now
    this.say(this.cx, this.ground - 34, 'WOOF', '#ff8a7a')
    this.ctx.crash('kukur')
  }
}
