import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Coffee: grab it and you run faster for a bit, then the caffeine crash slows you down.
 * Not deadly on its own; it's the jump you misjudge while it wears off. Jump over it to skip it.
 * JSON: x, y = tile the cup stands in, on the tile below.
 */
export class Coffee extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const cx = def.x * TILE + TILE / 2
    const ground = (def.y + 1) * TILE
    const cup = this.scene.add.text(cx, ground, '☕', { fontSize: '20px' }).setOrigin(0.5, 1)
    this.scene.tweens.add({ targets: cup, y: ground - 4, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    const steam = this.scene.add.text(cx + 2, ground - 22, '~', { fontFamily: 'monospace', fontSize: '12px', color: '#dfe6f2' }).setOrigin(0.5, 1)
    this.scene.tweens.add({ targets: steam, y: ground - 32, alpha: 0, duration: 900, repeat: -1 })

    const zone = this.scene.add.zone(cx, ground - 12, 20, 24)
    this.scene.physics.add.existing(zone, true)
    const overlap = this.scene.physics.add.overlap(this.player, zone, () => {
      overlap.destroy()
      cup.destroy()
      steam.destroy()
      this.ctx.triggered()
      play('checkpoint')
      const p = this.player
      p.speedScale = this.param(TRAPS.coffee, 'boost')
      this.say(0, -26, '☕ +40% velocity', '#9be3b1', p)
      this.scene.time.delayedCall(this.param(TRAPS.coffee, 'boostMs'), () => {
        p.speedScale = this.param(TRAPS.coffee, 'slow')
        p.visual.setTint(0xb8b4c8)
        this.say(0, -26, '😵 caffeine crash', '#ffcf73', p)
        this.scene.time.delayedCall(this.param(TRAPS.coffee, 'slowMs'), () => {
          p.speedScale = 1
          p.visual.clearTint()
        })
      })
    })
  }
}
