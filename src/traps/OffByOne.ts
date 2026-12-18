import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, dropRoad, fakeRoad, type TrapContext } from './Trap'

/**
 * Off-by-one: a gap with its tiles numbered on the road edge, "0 1". Someone wrote `i <= length`:
 * the next tile looks like road and caves when you land on it. A hop that clears the gap lands on it.
 * Tell: the faint "2" on that tile (and the `<=`). A full jump clears all three.
 * JSON: x, y = the first tile of the gap, on the road row; `width` gap tiles are open in the tiles,
 * plus one more (empty cells, pit below) for the fake tile.
 */
export class OffByOne extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const O = TRAPS.offByOne
    const width = this.param(O, 'width')
    const style = { fontFamily: 'monospace', fontSize: '9px', fontStyle: 'bold', color: '#7fd1ff' }
    for (let i = 0; i < width; i++) this.scene.add.text((def.x + i + 0.5) * TILE, def.y * TILE - 4, String(i), style).setOrigin(0.5, 1)
    this.scene.add.text((def.x + width / 2) * TILE, def.y * TILE - 16, `for (i = 0; i <= ${width}; i++)`, { ...style, color: '#cfd3dc' }).setOrigin(0.5, 1)
    let caving = false
    const road = fakeRoad(this.scene, this.player, def.x + width, def.y, 1, 'road', () => {
      if (caving) return
      caving = true
      this.scene.time.delayedCall(this.param(O, 'delayMs'), () => dropRoad(this.scene, road))
    })
    // The tell: index `width`, faint, on a tile that looks like every other tile.
    road.parts.push(this.scene.add.text((def.x + width + 0.5) * TILE, def.y * TILE + 9, String(width), { ...style, color: '#ff8b80' }).setOrigin(0.5).setAlpha(this.param(O, 'tellAlpha')))
    this.pitCause(def.x, def.y, width + 1, 'offByOne')
  }
}
