import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * The office chair with the broken gas lift, left out on the road. Walk into it and you sit down
 * (everyone does), and it sinks, slowly, while you wait. Harmless; it just costs you the time.
 * Jump over it. Tell: it's already a little lower than a chair should be.
 * JSON: x, y = the tile it stands in, on the tile below.
 */
export class Chair extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const C = TRAPS.chair
    const cx = (def.x + 0.5) * TILE
    const ground = (def.y + 1) * TILE
    const chair = this.scene.add.text(cx, ground + 4, '🪑', { fontSize: '22px' }).setOrigin(0.5, 1)
    const zone = this.scene.add.zone(cx, ground - 12, 18, 24)
    this.scene.physics.add.existing(zone, true)
    const overlap = this.scene.physics.add.overlap(this.player, zone, () => {
      overlap.destroy()
      const p = this.player
      play('drop')
      this.say(0, -26, '🪑 sat down. gas lift: sinking…', '#ffcf73', p)
      p.sitFor = this.param(C, 'sitMs')
      this.scene.tweens.add({ targets: chair, y: ground + 14, duration: this.param(C, 'sitMs') })
    })
  }
}
