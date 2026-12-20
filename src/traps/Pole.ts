import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Leaning pole: a concrete pole with a crack at the foot, leaning since the 2015 earthquake, every ISP's
 * cables tied to it. Walk up and it finishes leaning: it falls along the road ahead, slow at first,
 * then all at once, and lies there with its cables live. Anyone under it while it falls is under it.
 * Wait for it to land, then jump it. Tell: the crack, the lean, "krrrk".
 * JSON: x, y = the tile its foot stands in (resting on the road row below). It falls right.
 */
export class Pole extends Trap {
  /** Read by the test bot: wait at holdX while hold is set; then the fallen pole, jump it from `left`. */
  hold = false
  readonly holdX: number
  down = false
  readonly left: number
  private readonly ground: number
  private readonly len: number
  private readonly pole: Phaser.GameObjects.Container
  private readonly hits: Phaser.GameObjects.Zone[] = []
  private fallAt = -1
  private armed = true

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const P = TRAPS.pole
    this.left = def.x * TILE + 6
    this.holdX = this.left - 8
    this.ground = (def.y + 1) * TILE
    this.len = this.param(P, 'lengthTiles') * TILE
    // Drawn upright, pivoting at its foot; already leaning a little toward the road ahead.
    this.pole = this.scene.add.container(this.left, this.ground).setAngle(4)
    this.pole.add(this.scene.add.rectangle(0, 0, 7, this.len, 0x8a8d96).setOrigin(0.5, 1).setStrokeStyle(1, 0x55585f))
    this.pole.add(this.scene.add.rectangle(0, -this.len + 6, 26, 3, 0x6b6f7a))
    this.pole.add(this.scene.add.rectangle(0, -38, 22, 14, 0xd9453d).setStrokeStyle(1, 0xffffff))
    const g = this.scene.add.graphics()
    const colors = [0x1a1a22, 0x3b6fd9, 0xe0a030, 0xcf4b3c]
    colors.forEach((c, i) => g.lineStyle(2, c).lineBetween(-10, -this.len + 8 + i * 2, -40 - i * 6, -this.len + 30 + i * 6)) // cables, to the next pole
    this.pole.add(g)
    // The crack at the foot: the tell that's always there.
    this.scene.add.text(this.left + 6, this.ground - 14, '⟋', { fontSize: '14px', color: '#2a2d36', fontStyle: 'bold' }).setOrigin(0.5)
    // The falling pole's hitbox: a few boxes along it, moved with it.
    for (let i = 1; i <= 4; i++) {
      const z = this.scene.add.zone(this.left, this.ground - (this.len * i) / 4, 14, 14)
      this.scene.physics.add.existing(z)
      ;(z.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setImmovable(true).enable = false
      this.scene.physics.add.overlap(this.player, z, () => this.ctx.crash('pole'))
      this.hits.push(z)
    }
  }

  update(): void {
    const P = TRAPS.pole
    if (this.fallAt < 0) {
      if (!this.armed) return
      const body = this.player.body
      const dx = this.left - body.right
      if (dx > this.param(P, 'rangePx') || !body.blocked.down) return
      this.armed = false
      if (dx < this.param(P, 'minPx')) return // landed right next to it: it holds, today
      this.ctx.triggered()
      this.hold = true
      play('drop')
      this.say(this.left, this.ground - this.len - 16, 'krrrk…', '#cfd3dc')
      this.fallAt = this.scene.time.now
      for (const z of this.hits) (z.body as Phaser.Physics.Arcade.Body).enable = true
      return
    }
    if (this.down) return
    // Scene clock (rule 17): picture and hitboxes from the same angle. Slow at first, then all at once.
    const t = Math.min(1, (this.scene.time.now - this.fallAt) / this.param(P, 'fallMs'))
    const deg = 4 + 86 * t * t
    this.pole.setAngle(deg)
    const a = Phaser.Math.DegToRad(deg)
    this.hits.forEach((z, i) => {
      const s = (this.len * (i + 1)) / 4
      ;(z.body as Phaser.Physics.Arcade.Body).reset(this.left + s * Math.sin(a), this.ground - s * Math.cos(a))
    })
    if (t < 1) return
    // Down: it lies on the road, cables and all, live. Jump it.
    this.down = true
    this.hold = false
    play('drop')
    for (const z of this.hits) z.destroy()
    const h = this.param(P, 'downPx')
    const z = this.scene.add.zone(this.left + this.len / 2, this.ground - h / 2, this.len, h)
    this.scene.physics.add.existing(z, true)
    this.scene.physics.add.overlap(this.player, z, () => this.ctx.crash('pole'))
  }
}
