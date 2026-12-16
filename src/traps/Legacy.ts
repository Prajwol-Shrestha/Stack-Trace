import { TILE } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, type TrapContext } from './Trap'

/**
 * Legacy Code: a door in the road with a sign, "DO NOT TOUCH. It works. Nobody knows why."
 * Touch it and it stops working, and so do you. Jump it.
 * JSON: x, y = tile it stands in (it's 1 wide, 2 tall, on the tile below).
 */
export class Legacy extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const cx = (def.x + 0.5) * TILE
    const ground = (def.y + 1) * TILE
    const g = this.scene.add.graphics()
    g.fillStyle(0x5e4632, 1).fillRect(cx - 12, ground - 2 * TILE, 24, 2 * TILE)
    g.fillStyle(0x3e2c20, 1).fillRect(cx - 9, ground - 2 * TILE + 4, 18, 2 * TILE - 4)
    g.fillStyle(0xd9b45a, 1).fillCircle(cx + 5, ground - TILE + 2, 2) // the handle nobody turns
    this.scene.add
      .text(cx, ground - 2 * TILE - 4, '⚠ DO NOT TOUCH\nworks, nobody knows why\nlast commit: 2009', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#ffcf73', align: 'center', backgroundColor: '#0d0c1acc', padding: { x: 3, y: 2 } })
      .setOrigin(0.5, 1)
    this.solid(cx, ground - TILE, 20, 2 * TILE - 4, () => this.ctx.crash('legacy'))
  }
}
