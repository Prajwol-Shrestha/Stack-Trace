import { TILE } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, type TrapContext } from './Trap'

/**
 * Friday Deploy: a shortcut up and over the road, signposted "🚀 just deploy it, it's Friday".
 * It ends in an incident. The road underneath is fine and just as quick. Don't take the shortcut.
 * JSON: x, y = the tile the fire stands in, at the end of the ledge (on the tile below);
 * the steps and ledge are tiles in the grid.
 */
export class FridayDeploy extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const cx = (def.x + 0.5) * TILE
    const ground = (def.y + 1) * TILE
    const fire = this.scene.add.text(cx, ground, '🔥', { fontSize: '26px' }).setOrigin(0.5, 1)
    this.scene.tweens.add({ targets: fire, scaleY: 1.15, duration: 160, yoyo: true, repeat: -1 })
    this.scene.add
      .text(cx, ground - 32, 'INCIDENT #1', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#ff8b80', backgroundColor: '#0d0c1acc', padding: { x: 3, y: 1 } })
      .setOrigin(0.5, 1)
      .setDepth(10)
    this.scene.add
      .text((def.x - 8) * TILE, ground - TILE * 4, '🚀 shortcut: just deploy it, it’s Friday →', { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: '#9be3b1', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 2 } })
      .setOrigin(0, 1)
      .setDepth(10)
    this.solid(cx, ground - 12, 20, 24, () => this.ctx.crash('friday'))
  }
}
