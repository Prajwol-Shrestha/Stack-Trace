import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Brick: a house going up floor by floor, bamboo scaffolding, a worker on top. Run past and he
 * shouts and lets a brick go, aimed at where you'll be (he's done this before). Keep running or
 * keep hopping and it lands on you; stop when you hear him and it lands in front of you.
 * Twist (params.aim = 0, some days): the one in the hard hat shouts and waits. Stop anywhere near
 * (Monday's answer) and he drops it on your head. Keep moving.
 * JSON: x, y = the tile you trigger it from (the row you stand in).
 */
export class Brick extends Trap {
  private readonly ground: number
  private fired = false
  private watching = false // the hard hat: shouted, waiting for you to stop
  private armed = false // only once it's seen you coming: a respawn past it doesn't fire it at you standing still
  private brick?: Phaser.GameObjects.Rectangle
  /** Public for the playtest bot: the hard-hat twist. */
  readonly aimed: boolean

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    this.ground = (def.y + 1) * TILE
    this.aimed = this.param(TRAPS.brick, 'aim') === 0
    // A house going up over the road: a slab with rebar sticking out, a half-built wall, bamboo
    // scaffolding down to the road, and a worker on the edge with a brick in his hand. Look up.
    const top = this.ground - this.param(TRAPS.brick, 'dropPx')
    const sx = (def.x + 2) * TILE
    const add = this.scene.add
    for (const dx of [-26, 78]) add.rectangle(sx + dx, top - 56, 3, this.ground - top + 56, 0xc9a45c).setOrigin(0.5, 0) // bamboo poles
    for (const dy of [-40, 24]) add.rectangle(sx - 30, top + dy, 112, 3, 0xc9a45c).setOrigin(0, 0.5)
    add.line(0, 0, sx - 26, top + 24, sx + 78, top - 40, 0xc9a45c).setOrigin(0).setLineWidth(2)
    add.rectangle(sx - 22, top, 96, 9, 0x9a9aa4).setOrigin(0, 0).setStrokeStyle(1, 0x5d5d66) // the slab
    for (const [rx, lean] of [[-18, -4], [-12, 3], [68, 4], [62, -3]]) add.line(0, 0, sx + rx, top, sx + rx + lean, top - 22, 0x8a5a3c).setOrigin(0).setLineWidth(1.5) // rebar
    for (let row = 0; row < 4; row++) for (let b = 0; b < 3; b++) add.rectangle(sx + 34 + b * 12 + (row % 2) * 6, top - 6 - row * 6, 11, 5, row % 2 ? 0x7b3d2f : 0xa4492f).setOrigin(0, 0).setStrokeStyle(1, 0x3e2420) // half-built wall
    for (let i = 0; i < 3; i++) add.rectangle(sx + 14 + (i % 2) * 3, top - 5 - i * 5, 12, 5, 0xa4492f).setOrigin(0, 0).setStrokeStyle(1, 0x3e2420) // his stack
    // The worker: legs, shirt, head, topi, one arm up with the brick.
    add.rectangle(sx - 2, top, 3, 12, 0x3a3a48).setOrigin(0.5, 1)
    add.rectangle(sx + 4, top, 3, 12, 0x3a3a48).setOrigin(0.5, 1)
    add.rectangle(sx + 1, top - 11, 12, 14, 0xd9b04a).setOrigin(0.5, 1)
    add.circle(sx + 1, top - 30, 5, 0xc98b5f)
    if (this.aimed) add.arc(sx + 1, top - 33, 7, 180, 360, false, 0xf2c53d).setStrokeStyle(1, 0x8a6a10) // a hard hat: this one's a professional
    else add.rectangle(sx + 1, top - 34, 11, 5, 0x7a3b5c).setOrigin(0.5, 1).setStrokeStyle(1, 0xf2c53d)
    add.line(0, 0, sx - 4, top - 22, sx - 10, top - 34, 0xc98b5f).setOrigin(0).setLineWidth(3)
    add.rectangle(sx - 11, top - 36, 12, 6, 0xa4492f).setStrokeStyle(1, 0x3e2420)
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
    const body = this.player.body
    if (body.right < this.def.x * TILE) return void (this.armed = true)
    if (this.watching) {
      if (body.left > (this.def.x + 2) * TILE + this.param(B, 'watchPx')) return void (this.watching = false) // you kept going: he gives up
      if (body.velocity.x === 0 && body.blocked.down) this.drop(body.center.x)
      return
    }
    if (this.fired || !this.armed) return
    this.fired = true
    this.ctx.triggered()
    if (this.aimed) {
      this.watching = true
      this.say((this.def.x + 2) * TILE, this.ground - this.param(B, 'dropPx') - 44, 'OI! 🎯 stay there', '#ffb36b')
      return
    }
    // Aimed: where your middle will be when it reaches the road, if you keep doing what you're doing.
    const x = body.center.x + body.velocity.x * (this.param(B, 'fallMs') / 1000)
    this.say(x, this.ground - this.param(B, 'dropPx') - 44, 'OI! 🧱', '#ffb36b')
    this.drop(x)
  }

  private drop(x: number): void {
    const B = TRAPS.brick
    this.watching = false
    const fallMs = this.param(B, 'fallMs')
    const dropPx = this.param(B, 'dropPx')
    this.brick = this.scene.add.rectangle(x, this.ground - dropPx, 18, 10, 0xa4492f).setStrokeStyle(2, 0x3e2420)
    this.scene.physics.add.existing(this.brick)
    const body = this.brick.body as Phaser.Physics.Arcade.Body
    body.setAllowGravity(false).setVelocityY(dropPx / (fallMs / 1000))
    this.scene.physics.add.overlap(this.player, this.brick, () => body.enable && this.ctx.crash(this.aimed ? 'brickAimed' : 'brick'))
  }
}
