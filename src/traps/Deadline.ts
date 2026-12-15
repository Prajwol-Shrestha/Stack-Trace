import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

const FLIPS = ['DEADLINE: FRIDAY 🙂', 'DEADLINE: THURSDAY 😐', 'DEADLINE: WEDNESDAY 😬', 'DEADLINE: TODAY 17:00 💀']

/**
 * Deadline billboard: as you pass, the deadline jumps earlier, and earlier. Harmless; it's over a
 * stretch that needs your attention. JSON: x, y = left pole's tile (standing on the row below); trigger.
 */
export class Deadline extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const ground = (def.y + 1) * TILE
    const left = def.x * TILE
    const w = 8 * TILE
    const g = this.scene.add.graphics()
    g.fillStyle(0x8a87a0, 1).fillRect(left + 12, ground - 96, 5, 96).fillRect(left + w - 17, ground - 96, 5, 96) // poles
    g.fillStyle(0xf4f1ea, 1).fillRect(left, ground - 140, w, 48)
    g.lineStyle(3, 0x2a2738, 1).strokeRect(left, ground - 140, w, 48)
    const text = this.scene.add
      .text(left + w / 2, ground - 116, FLIPS[0], { fontFamily: 'monospace', fontSize: '15px', fontStyle: 'bold', color: '#2a2740' })
      .setOrigin(0.5)

    this.onTrigger(() => {
      FLIPS.slice(1).forEach((f, i) => {
        this.scene.time.delayedCall((i + 1) * this.param(TRAPS.deadline, 'flipMs'), () => {
          play('ping')
          this.scene.tweens.add({ targets: text, scaleY: 0, duration: 90, yoyo: true, onYoyo: () => text.setText(f).setColor(i === FLIPS.length - 2 ? '#c0392b' : '#2a2740') })
        })
      })
    })
  }
}
