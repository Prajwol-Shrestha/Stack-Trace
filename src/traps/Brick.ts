import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Brick: a house going up floor by floor, bamboo scaffolding, a worker on top. Run past and he
 * shouts and lets a brick go, aimed at where you'll be (he's done this before). Keep running or
 * keep hopping and it lands on you; stop when you hear him and it lands in front of you.
 * JSON: x, y = the tile you trigger it from (the row you stand in).
 */
export class Brick extends Trap {
  private readonly ground: number
  private fired = false
  private armed = false // only once it's seen you coming: a respawn past it doesn't fire it at you standing still
  private brick?: Phaser.GameObjects.Rectangle

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    this.ground = (def.y + 1) * TILE
    // Bamboo scaffolding above the road ahead: the tell, if you look up.
    const top = this.ground - this.param(TRAPS.brick, 'dropPx')
    const sx = (def.x + 2) * TILE
    for (const dx of [0, 40]) this.scene.add.rectangle(sx + dx, top - 40, 3, 60, 0xc9a45c).setOrigin(0.5, 0)
    for (const dy of [0, 30]) this.scene.add.rectangle(sx - 6, top - 30 + dy, 54, 3, 0xc9a45c).setOrigin(0, 0.5)
  }

  update(): void {
    const B = TRAPS.brick
    if (this.brick) {
      const body = this.brick.body as Phaser.Physics.Arcade.Body
      if (body.enable && this.brick.y >= this.ground - 6) {
        body.enable = false
        this.brick.y = this.ground - 6
        play('drop')
      }
      return
    }
    if (this.player.body.right < this.def.x * TILE) return void (this.armed = true)
    if (this.fired || !this.armed) return
    this.fired = true
    this.ctx.triggered()
    const fallMs = this.param(B, 'fallMs')
    const dropPx = this.param(B, 'dropPx')
    // Aimed: where your middle will be when it reaches the road, if you keep doing what you're doing.
    const x = this.player.body.center.x + this.player.body.velocity.x * (fallMs / 1000)
    this.say(x, this.ground - dropPx - 44, 'OI! 🧱', '#ffb36b')
    this.brick = this.scene.add.rectangle(x, this.ground - dropPx, 16, 12, 0xa4492f).setStrokeStyle(1, 0x5a2216)
    this.scene.physics.add.existing(this.brick)
    const body = this.brick.body as Phaser.Physics.Arcade.Body
    body.setAllowGravity(false).setVelocityY(dropPx / (fallMs / 1000))
    this.scene.physics.add.overlap(this.player, this.brick, () => body.enable && this.ctx.crash('brick'))
  }
}
