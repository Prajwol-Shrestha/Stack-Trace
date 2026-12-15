import { TILE } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, type TrapContext } from './Trap'

/**
 * The Cow (Blocker): lies in the middle of the road and never moves, like real Kathmandu cows.
 * Solid; you jump over it (or stand on it, it doesn't mind). Harmless. It's in the way.
 * JSON: x, y = left tile it lies in (it takes 2 tiles), resting on the tile below.
 */
export class Cow extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const cx = (def.x + 1) * TILE
    const ground = (def.y + 1) * TILE
    const cow = this.scene.add.image(cx, ground, 'cow').setOrigin(0.5, 1)
    // Breathing. That's all the movement you'll get.
    this.scene.tweens.add({ targets: cow, scaleY: 1.03, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    this.solid(cx + 2, ground - 14, 54, 28) // the body, not the horns
  }
}
