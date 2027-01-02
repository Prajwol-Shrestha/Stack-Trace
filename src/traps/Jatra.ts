import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Jatra: the Rato Machhindranath chariot, a tower of green branches on wheels painted with Bhairav's eyes,
 * pulled down the road by a crowd on the ropes. It's the rain god's festival, so of course it's raining.
 * It doesn't stop and it's far too tall to jump. The only cover is the ditch the Melamchi pipe crew dug
 * across the road years ago and never filled: drop into it and let the chariot roll over you.
 * Tell: the chariot up the road, then "ho! ho!" and it moves. Beat it: get in the ditch, stay down.
 * JSON: x, y = the ditch's first tile, on the road row (`ditch` tiles empty, solid floor below). No trigger.
 */
export class Jatra extends Trap {
  /** Read by the test bot (docs/testing.md): wait at holdX (in the ditch) while hold is set. */
  hold = true
  readonly holdX: number
  private pulling = false
  private readonly ditchL: number
  private readonly ground: number
  private readonly rath: Phaser.GameObjects.Zone
  private readonly picture: Phaser.GameObjects.Container

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const J = TRAPS.jatra
    const ditch = this.param(J, 'ditch')
    this.ditchL = def.x * TILE
    this.holdX = (def.x + ditch) * TILE
    this.ground = def.y * TILE // the road's surface
    const w = this.param(J, 'widthTiles') * TILE
    const h = this.param(J, 'heightTiles') * TILE
    const left = this.holdX + this.param(J, 'gapTiles') * TILE
    this.scene.add
      .text(this.ditchL + (ditch * TILE) / 2, this.ground - 4, 'Melamchi pipe · 2019–?', { fontFamily: 'monospace', fontSize: '9px', color: '#1d1d1d', backgroundColor: '#f2c53d', padding: { x: 3, y: 1 } })
      .setOrigin(0.5, 1)
    // The chariot: everything drawn relative to its bottom centre.
    const c = this.scene.add.container(left + w / 2, this.ground)
    const g = this.scene.add.graphics()
    g.fillStyle(0x3f7a2e).fillTriangle(-w * 0.45, -40, w * 0.45, -40, 0, -h) // the spire of branches
    g.fillStyle(0x5e9a3e).fillTriangle(-w * 0.3, -60, w * 0.3, -60, 0, -h + 20)
    g.fillStyle(0xc8323c).fillRect(-w / 2, -44, w, 14) // the red cloth
    g.fillStyle(0xe0b12e).fillRect(-6, -h - 10, 12, 12) // the gilt top
    g.fillStyle(0x6b4a2a).fillRect(-w / 2, -30, w, 10) // the base
    for (const wx of [-w / 2 + 14, w / 2 - 14]) {
      g.fillStyle(0x3a2a1a).fillCircle(wx, -14, 14)
      g.fillStyle(0xf2f2f2).fillCircle(wx - 4, -16, 3).fillCircle(wx + 4, -16, 3) // Bhairav's eyes
    }
    c.add(g)
    // The crowd on the ropes, out in front.
    for (let i = 0; i < 3; i++) c.add(this.scene.add.text(-w / 2 - 28 - i * 22, 0, i % 2 ? '🧑' : '👨', { fontSize: '18px' }).setOrigin(0.5, 1))
    const rope = this.scene.add.graphics().lineStyle(1.5, 0xd9c79a).lineBetween(-w / 2 - 80, -12, -w / 2, -22)
    c.add(rope)
    this.picture = c
    c.add(this.scene.add.text(0, -h - 16, '🛕 Rato Machhindranath · moving today (maybe)', { fontSize: '10px', color: '#ffe9a8', backgroundColor: '#1d1b2acc', padding: { x: 4, y: 2 } }).setOrigin(0.5, 1))
    // The hitbox stops short of the road: down in the ditch you're under it.
    const clear = this.param(J, 'clearPx')
    this.rath = this.scene.add.zone(left + w / 2, this.ground - clear - (h - clear) / 2, w - 8, h - clear)
    this.scene.physics.add.existing(this.rath)
    ;(this.rath.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setImmovable(true)
    this.scene.physics.add.overlap(this.player, this.rath, () => this.ctx.crash('jatra'))
  }

  update(): void {
    if (!this.rath.active) return
    const J = TRAPS.jatra
    const body = this.player.body as Phaser.Physics.Arcade.Body
    const rb = this.rath.body as Phaser.Physics.Arcade.Body
    this.picture.x = rb.center.x
    if (this.pulling) {
      if (rb.right < this.ditchL) this.hold = false // it's past the ditch: climb out
      if (rb.right >= this.ditchL - this.param(J, 'goneBehindPx')) return
      this.rath.destroy()
      this.picture.destroy()
      return
    }
    // It sets off once you're near the ditch on the road, from either side: parked, it would block the road for good.
    if (this.ditchL - body.right > this.param(J, 'rangePx') || !body.blocked.down) return
    this.pulling = true
    this.ctx.triggered()
    play('horn')
    this.say(0, -120, 'ho! ho! 🛕', '#ffe9a8', this.picture)
    rb.setVelocityX(-this.param(J, 'speed'))
  }
}
