import Phaser from 'phaser'
import { CRASH, TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Pop-up rebar: the tips of a slab's rebar barely poke out of the road. Get close and the whole
 * bundle springs up. Tell: the tips (look down). Jump before you're on top of it.
 * JSON: x, y = the tile the rebar stands in (on the road row below).
 */
export class PopRebar extends Trap {
  private readonly img: Phaser.GameObjects.Image
  private up = false
  private readonly ground: number

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    this.ground = (def.y + 1) * TILE
    // Squashed flat into the road: only the tips show.
    this.img = this.scene.add.image(def.x * TILE, this.ground, 'rebar').setOrigin(0, 1).setScale(1, this.param(TRAPS.popRebar, 'tipsPx') / TILE)
  }

  update(): void {
    if (this.up) return
    const P = TRAPS.popRebar
    const body = this.player.body
    if (body.left > (this.def.x + 1) * TILE) return void (this.up = true) // you're past it: it stays down
    // It springs at someone walking up to it, not at someone landing from another trap (that'd be unbeatable).
    const dx = this.def.x * TILE - body.right
    if (dx > this.param(P, 'rangePx') || dx < 0 || !body.blocked.down) return
    this.up = true
    play('drop')
    this.scene.tweens.add({ targets: this.img, scaleY: 1, duration: this.param(P, 'riseMs'), ease: 'Back.easeOut' })
    // The hitbox arrives on the scene clock (rule 17); same inset as the static rebar.
    this.scene.time.delayedCall(this.param(P, 'riseMs'), () => {
      const z = this.scene.add.zone((this.def.x + 0.5) * TILE, this.ground - (TILE - CRASH.hazardInsetTop) / 2, TILE - 2 * CRASH.hazardInsetX, TILE - CRASH.hazardInsetTop)
      this.scene.physics.add.existing(z, true)
      this.scene.physics.add.overlap(this.player, z, () => this.ctx.crash('rebar'))
    })
  }
}
