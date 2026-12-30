import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Band baja: the wedding band, marching down the middle of the road the way it always does, and
 * traffic (you) waits. Past the trigger you hear it first, then it comes at you shoulder to shoulder.
 * It doesn't stop for anyone. Jump it.
 * JSON: x, y = the tile the first player stands in (on the row below); trigger where you hear it.
 */
export class Baja extends Trap {
  /** Read by the test bot (docs/testing.md): the band, once it marches. */
  readonly movers: Phaser.GameObjects.Text[] = []

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const B = TRAPS.baja
    const ground = (def.y + 1) * TILE
    const band = Array.from({ length: this.param(B, 'count') }, (_, i) => {
      const player = this.scene.add.text((def.x + 0.5) * TILE + i * this.param(B, 'spacing'), ground, ['🥁', '🎺', '🎷'][i % 3], { fontSize: '22px' }).setOrigin(0.5, 1)
      this.scene.physics.add.existing(player)
      ;(player.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setSize(18, 20).setOffset(4, 6)
      this.scene.physics.add.overlap(this.player, player, () => this.ctx.crash('baja'))
      return player
    })

    this.onTrigger(() => {
      play('ping')
      this.say(band[0].x, ground - 44, '🥁 dhum dhum · the band is coming', '#ffcf73')
      this.scene.time.delayedCall(this.param(B, 'warnMs'), () => {
        for (const [i, player] of band.entries()) {
          ;(player.body as Phaser.Physics.Arcade.Body).setVelocityX(-this.param(B, 'speed'))
          this.scene.tweens.add({ targets: player, angle: i % 2 ? 10 : -10, duration: 180, delay: i * 60, yoyo: true, repeat: -1 }) // marching (the body moves, the picture sways)
          this.movers.push(player)
        }
      })
    })
  }

  update(): void {
    for (const m of this.movers) if (m.active && m.x < this.player.x - this.param(TRAPS.baja, 'goneBehindPx')) m.destroy()
  }
}
