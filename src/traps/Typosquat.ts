import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, type TrapContext } from './Trap'

const LABEL = { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 2 } }

/**
 * Typosquat Bridge: two bridges over one pit, both look like road. The one at road level is
 * `left-padd` (someone registered the typo; it's malware), the one above is the real `left-pad`.
 * The spelling is the only tell. Jump up to the real one.
 * JSON: x, y = first tile of the fake, on the road row (cells empty, pit below); the real bridge
 * is tiles in the grid, `realUp` rows higher.
 */
export class Typosquat extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const width = this.param(TRAPS.typosquat, 'width')
    const top = def.y * TILE
    const cx = (def.x + width / 2) * TILE
    for (let i = 0; i < width; i++) {
      this.scene.add.image((def.x + i) * TILE, top, 'tiles').setOrigin(0).setCrop(0, 0, TILE, TILE)
      // Brick under it like real road (the tiles crop shows its second tile one tile right).
      for (let d = 1; d <= 3; d++) this.scene.add.image((def.x + i - 1) * TILE, top + d * TILE, 'tiles').setOrigin(0).setCrop(TILE, 0, TILE, TILE)
    }
    this.scene.add.text(cx, top - 4, 'npm i left-padd', { ...LABEL, color: '#cfe6ee' }).setOrigin(0.5, 1)
    this.scene.add.text(cx, top - this.param(TRAPS.typosquat, 'realUp') * TILE - 4, 'npm i left-pad', { ...LABEL, color: '#cfe6ee' }).setOrigin(0.5, 1)

    const under = this.scene.add.zone(cx, top + TILE * 1.5, width * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('typosquat'))
  }
}
