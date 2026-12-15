import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, type TrapContext } from './Trap'

/**
 * Monsoon puddle: muddy water flush with the road. It's a pothole. In Kathmandu it is always a pothole.
 * Tell: rain rings on the water and someone's chappal floating in it. Jump it.
 * JSON: x, y = first tile of the water, on the road row. Leave those cells (and everything under) empty.
 */
export class Puddle extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const width = this.param(TRAPS.puddle, 'width')
    const top = def.y * TILE
    for (let i = 0; i < width; i++) {
      this.scene.add.image((def.x + i) * TILE, top, 'water').setOrigin(0)
      // Brick under it, like the road around it: it looks shallow. (Visual only; the hole is real.)
      for (let d = 1; d <= 3; d++) this.scene.add.image((def.x + i - 1) * TILE, top + d * TILE, 'tiles').setOrigin(0).setCrop(TILE, 0, TILE, TILE)
    }

    const chappal = this.scene.add.text((def.x + width / 2) * TILE, top + 6, '🩴', { fontSize: '12px' }).setOrigin(0.5)
    this.scene.tweens.add({ targets: chappal, y: top + 8, angle: 8, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    // Rain rings: purely visual, so Math.random is fine (rule 16).
    this.scene.time.addEvent({
      delay: 260,
      loop: true,
      callback: () => {
        const ring = this.scene.add.ellipse((def.x + 0.3 + Math.random() * (width - 0.6)) * TILE, top + 4, 4, 2).setStrokeStyle(1, 0xdfe6f2, 0.8)
        this.scene.tweens.add({ targets: ring, scaleX: 3, scaleY: 3, alpha: 0, duration: 600, onComplete: () => ring.destroy() })
      },
    })

    // Under the surface: you went in. (Before the pit's own crash, so the message fits.)
    const under = this.scene.add.zone((def.x + width / 2) * TILE, top + TILE * 1.5, width * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('puddle'))
  }
}
