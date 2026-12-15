import { TILE, TRAPS } from '../config'
import { emit } from '../game/events'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Small Change: a finish that looks like the real one. As you reach it the PM asks for "a small
 * change", and it slides off to where the real finish is, further on. Harmless; it's the time.
 * JSON: x, y = fake finish tile; trigger before it; params.slideTiles = distance to the real finish.
 */
export class SmallChange extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const sign = this.scene.add.image(def.x * TILE + TILE / 2, (def.y + 1) * TILE, 'finish').setOrigin(0.5, 1)
    this.onTrigger(() => {
      play('ping')
      emit(this.scene.game, 'interrupt', { kind: 'ping', text: 'small change 🙏 can the finish be a bit more to the right?' })
      this.say(0, -80, 'a bit more to the right 🙏', '#ffffff', sign)
      const tiles = this.param(TRAPS.smallChange, 'slideTiles')
      this.scene.tweens.add({ targets: sign, x: `+=${tiles * TILE}`, delay: 500, duration: tiles * 60, ease: 'Quad.easeInOut', onComplete: () => sign.destroy() })
    })
  }
}
