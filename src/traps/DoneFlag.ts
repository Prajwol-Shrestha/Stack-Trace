import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, dropRoad, fakeRoad, type TrapContext } from './Trap'

/**
 * "Done" flag: looks like the finish. As you run up to it, QA reopens the ticket: the flag
 * slides away and the road in front of it drops. The real finish ("DEPLOYED") is further on.
 * Tell: it says DONE, not DEPLOYED, and there's a little bug on the cloth.
 * JSON: x, y = first tile of the road that drops, on the road row (leave those cells empty in the grid).
 * trigger = where the player sets it off; put it before the pit so a jump clears it.
 */
export class DoneFlag extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const pitWidth = this.param(TRAPS.doneFlag, 'pitWidth')
    const slide = this.param(TRAPS.doneFlag, 'slideTiles') * TILE

    const road = fakeRoad(this.scene, this.player, def.x, def.y, pitWidth, 'road')
    const flagX = (def.x + pitWidth / 2) * TILE
    const flag = this.scene.add.image(flagX, def.y * TILE, 'done-flag').setOrigin(0.1, 1)

    this.onTrigger(() => {
      dropRoad(this.scene, road)
      this.say(flagX, def.y * TILE - 64, 'Reopened by QA 🐞', 1800, '#ff8b80')
      this.scene.tweens.add({ targets: flag, x: flagX + slide, duration: 700, ease: 'Cubic.easeOut' })
    })
  }
}
