import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { seeded } from '../systems/random'
import { Trap, type TrapContext } from './Trap'

/**
 * Dependabot: a bridge over a gap, one plank per auto-merged PR. Patch, minor, patch... all fine.
 * One of them is a major bump, merged just the same because the checks were green, and it doesn't hold.
 * Which one changes per run. Tell: read the version on each plank. Beat it: jump the 3.0.0.
 * JSON: x, y = the gap's first tile, on the road row (`planks` tiles of pit in the tiles). No trigger.
 */
export class Dependabot extends Trap {
  /** Read by the test bot (docs/testing.md): where you can stand. */
  readonly platforms: { x0: number; x1: number; y: number; live: boolean }[] = []

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const n = this.param(TRAPS.dependabot, 'planks')
    const major = 1 + Math.floor(seeded(ctx.run.seed ^ (def.x * 7919))() * (n - 5)) // a full jump from the plank before it lands on planks
    const top = def.y * TILE
    this.scene.add.text(def.x * TILE - 8, top - 44, '🤖 dependabot · auto-merge: on', { fontFamily: 'monospace', fontSize: '10px', color: '#cfd3dc' }).setOrigin(1, 1)
    for (let i = 0; i < n; i++) {
      const x0 = def.x + i
      const cx = x0 * TILE + TILE / 2
      const live = i !== major
      this.platforms.push({ x0, x1: x0 + 1, y: def.y, live })
      this.scene.add.rectangle(cx, top + 8, TILE, 16, 0x7a5a48).setStrokeStyle(2, 0x4a362b)
      const label = live ? `2.${4 + (i >> 1)}.${i % 2 ? 0 : i}` : '3.0.0'
      this.scene.add.text(cx, top - 4, label, { fontFamily: 'monospace', fontSize: '9px', color: live ? '#9be59b' : '#ff8a80' }).setOrigin(0.5, 1)
      if (live) this.solid(cx, top + 8, TILE, 16)
    }
    this.pitCause(def.x, def.y, n, 'dependabot')
  }
}
