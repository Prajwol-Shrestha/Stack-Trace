import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, dropRoad, fakeRoad, type FakeRoad, type TrapContext } from './Trap'

/**
 * Tech Debt patch: a stretch of road that's been "fixed for now". Stand on it and it holds
 * for a moment, wobbles, then drops into the pit under it.
 * Tell: the asphalt is a shade off, hairline-cracked, and stencilled "// TODO".
 * JSON: x, y = first tile of the patch, on the road row. Leave those cells empty in the grid.
 */
export class TechDebt extends Trap {
  private readonly road: FakeRoad
  private stepped = false

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const width = this.param(TRAPS.techDebt, 'width')
    const delayMs = this.param(TRAPS.techDebt, 'delayMs')

    this.road = fakeRoad(this.scene, this.player, def.x, def.y, width, 'patch', () => {
      if (this.stepped || !this.player.body.touching.down) return
      this.stepped = true
      this.scene.tweens.add({ targets: this.road.parts, x: '+=1', duration: 40, yoyo: true, repeat: Math.floor(delayMs / 80) })
      this.scene.time.delayedCall(delayMs, () => dropRoad(this.scene, this.road))
    })

    const stencil = this.scene.add
      .text((def.x + width / 2) * TILE, def.y * TILE + 6, '// TODO', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#c9c4dd' })
      .setOrigin(0.5)
    this.road.parts.push(stencil)
  }
}
