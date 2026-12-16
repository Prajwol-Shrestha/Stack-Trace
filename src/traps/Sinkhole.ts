import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, dropRoad, fakeRoad, type TrapContext } from './Trap'

/**
 * Sinkhole: perfectly normal road, except the pipeline crew dug under it and "filled it back in".
 * Step on it and it caves. Tell (easy to miss, that's the point): a faint spray-paint mark.
 * JSON: x, y = first tile, on the road row (cells empty, pit below).
 */
export class Sinkhole extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const S = TRAPS.sinkhole
    const width = this.param(S, 'width')
    let caving = false
    const road = fakeRoad(this.scene, this.player, def.x, def.y, width, 'road', () => {
      if (caving) return
      caving = true
      this.scene.time.delayedCall(this.param(S, 'delayMs'), () => dropRoad(this.scene, road))
    })
    // The pipeline crew's mark, spray-painted and half worn off. Usually on the hole; with markAt -1,
    // on the solid tile before it (they marked the wrong spot), and it stays when the hole caves.
    const early = this.param(S, 'markAt') < 0
    const mark = this.scene.add
      .text((early ? def.x - 0.5 : def.x + width / 2) * TILE, def.y * TILE + 9, '⌇ PIPE ⌇', { fontFamily: 'monospace', fontSize: '8px', fontStyle: 'bold', color: '#ff9f43' })
      .setOrigin(0.5)
      .setAlpha(this.param(S, 'markAlpha'))
    if (!early) road.parts.push(mark)
    const under = this.scene.add.zone((def.x + width / 2) * TILE, def.y * TILE + TILE * 1.5, width * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('sinkhole'))
  }
}
