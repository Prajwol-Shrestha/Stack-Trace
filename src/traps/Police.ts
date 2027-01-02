import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Traffic police: a junction, an officer on his little stand with the umbrella, a white stop line. As
 * you come he blows the whistle and holds up a hand: stop. Then he waves a microbus through from the
 * other side, and it turns off into the gully right past the line. Stop at the line and it never reaches
 * you; keep walking (the signal was for you) and you meet it in the junction. Jumping it works too, as ever.
 * Tell: the whistle and the ✋. Beat it: stop at the line, go on 👉.
 * JSON: x, y = the stop line's tile (the row you stand in). No trigger: he watches you come.
 */
export class Police extends Trap {
  /** Read by the test bot (docs/testing.md): wait at holdX while hold is set. */
  hold = true
  readonly holdX: number
  private armed = false // short of the line, on the road: a respawn before it counts, a landing past it doesn't
  private whistled = false
  private readonly turnX: number
  private readonly ground: number
  private car?: Phaser.Physics.Arcade.Image

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const P = TRAPS.police
    this.ground = (def.y + 1) * TILE
    this.holdX = def.x * TILE + TILE / 2
    this.turnX = this.holdX + this.param(P, 'turnPx')
    this.scene.add.rectangle(this.holdX, this.ground - 1, 6, 3, 0xf2f2f2) // the stop line
    // The gully the bus turns into: a darker gap between the houses.
    this.scene.add.rectangle(this.turnX + 56, this.ground, 112, 90, 0x1d1b2a, 0.55).setOrigin(0.5, 1)
    this.scene.add.text(this.turnX + 56, this.ground - 92, '← गल्ली', { fontSize: '10px', color: '#cfcfcf' }).setOrigin(0.5, 1)
    // The stand, the umbrella, the officer.
    const sx = this.holdX + 18
    this.scene.add.rectangle(sx, this.ground, 18, 8, 0xe0e0e0).setOrigin(0.5, 1)
    this.scene.add.rectangle(sx, this.ground - 8, 2, 46, 0x8a8d96).setOrigin(0.5, 1)
    this.scene.add.ellipse(sx, this.ground - 54, 40, 12, 0x2f6fd9)
    this.scene.add.text(sx, this.ground - 8, '👮', { fontSize: '20px' }).setOrigin(0.5, 1)
  }

  update(): void {
    const P = TRAPS.police
    const body = this.player.body as Phaser.Physics.Arcade.Body
    const dx = this.holdX - body.right
    if (dx > this.param(P, 'minPx') && body.blocked.down) this.armed = true
    if (!this.armed) return
    if (!this.whistled) {
      if (dx > this.param(P, 'rangePx') || !body.blocked.down) return
      this.whistled = true
      this.ctx.triggered()
      play('ping')
      this.say(this.holdX + 18, this.ground - 62, 'tweeeet! ✋', '#ffffff')
      this.car = this.scene.physics.add.image(this.turnX + this.param(P, 'spawnPx') + 56, this.ground, 'bus').setOrigin(0.5, 1).setImmovable(true)
      const cb = this.car.body as Phaser.Physics.Arcade.Body
      cb.setAllowGravity(false).setSize(96, 38).setOffset(8, 14).setVelocityX(-this.param(P, 'speed'))
      this.scene.physics.add.overlap(this.player, this.car, () => this.ctx.crash('police'))
      play('horn')
      return
    }
    const car = this.car
    if (!car?.active) return
    const cb = car.body as Phaser.Physics.Arcade.Body
    if (!cb.enable || cb.left > this.turnX) return
    // Into the gully: the hitbox goes now (the scene's update, rule 17); the picture drives off up the lane.
    cb.enable = false
    this.hold = false
    this.scene.tweens.add({ targets: car, y: this.ground - 30, scale: 0.55, alpha: 0, duration: 450, onComplete: () => car.destroy() })
    this.say(this.holdX + 18, this.ground - 62, '👉 jaau!', '#ffe9a8')
  }
}
