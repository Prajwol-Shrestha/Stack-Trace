import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Temple monkey: sits on the trail, eyeing the phone in your pocket (the one paging you). Past the
 * trigger it says so, then charges you for it. Jump it. Anyone who has walked up temple steps in
 * Kathmandu has lost something to one.
 * JSON: x, y = the tile it sits in (standing on the row below); trigger where it notices you.
 */
export class Monkey extends Trap {
  /** Read by the test bot (docs/testing.md): the monkey, once it runs. */
  readonly movers: Phaser.GameObjects.Text[] = []

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const M = TRAPS.monkey
    const ground = (def.y + 1) * TILE
    // A troop: the first one sits in plain view, the rest wait behind it, further up the trail.
    const troop = Array.from({ length: this.param(M, 'count') }, (_, i) => {
      const monkey = this.scene.add.text((def.x + 0.5) * TILE + i * this.param(M, 'spacing'), ground, '🐒', { fontSize: '22px' }).setOrigin(0.5, 1)
      this.scene.physics.add.existing(monkey)
      ;(monkey.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setSize(18, 18).setOffset(4, 8)
      this.scene.physics.add.overlap(this.player, monkey, () => this.ctx.crash('monkey'))
      return monkey
    })

    this.onTrigger(() => {
      play('ping')
      this.say(troop[0].x, ground - 40, '🐒 wants your phone', '#ffcf73')
      this.scene.time.delayedCall(this.param(M, 'warnMs'), () => {
        for (const monkey of troop) {
          ;(monkey.body as Phaser.Physics.Arcade.Body).setVelocityX(-this.param(M, 'speed'))
          this.scene.tweens.add({ targets: monkey, angle: -12, duration: 90, yoyo: true, repeat: -1 })
          this.movers.push(monkey)
        }
      })
    })
  }

  update(): void {
    // Gone into the trees once it's well behind you.
    for (const m of this.movers) if (m.active && m.x < this.player.x - this.param(TRAPS.monkey, 'goneBehindPx')) m.destroy()
  }
}
