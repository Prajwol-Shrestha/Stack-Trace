import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { seeded } from '../systems/random'
import { Trap, dropRoad, fakeRoad, type TrapContext } from './Trap'

/**
 * Merge conflict: a low passage (the ceiling is in the tiles) with two doors in a row, `<<<<<<< HEAD`
 * and `>>>>>>> main`. One of them is the floor; the other one's floor drops. Which is which is this
 * run's (seeded): you find out once. A full jump bonks the ceiling; a small hop clears a bad door.
 * JSON: x, y = the first door's first tile, on the road row; the doors are 2 tiles wide with a tile of
 * road between them. The cells under both doors are empty, with a pit below.
 */
export class MergeConflict extends Trap {
  /** For the playtest bot: the bad door's first tile, and the good door as something to stand on. */
  readonly badX: number
  readonly platforms: { x0: number; x1: number; y: number; live: boolean; warn: boolean }[]
  private caved = false

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const bad = seeded(ctx.run.seed ^ (def.x * 7919))() < 0.5 ? 0 : 1
    const doors = [def.x, def.x + 3]
    this.badX = doors[bad]
    const good = doors[1 - bad]
    this.platforms = [{ x0: good, x1: good + 2, y: def.y, live: true, warn: false }]
    ;['<<<<<<< HEAD', '>>>>>>> main'].forEach((name, i) => {
      const x = doors[i]
      const road = fakeRoad(this.scene, this.player, x, def.y, 2, 'road', () => {
        if (i !== bad || this.caved) return
        this.caved = true
        this.scene.time.delayedCall(this.param(TRAPS.mergeConflict, 'delayMs'), () => dropRoad(this.scene, road))
      })
      // The door: a frame you walk through, labelled like the conflict markers.
      this.scene.add.rectangle(x * TILE + 4, def.y * TILE, 2 * TILE - 8, 2 * TILE - 4, 0x3b2a20, 0.55).setOrigin(0, 1).setStrokeStyle(2, 0x8a6a4a)
      this.scene.add
        .text((x + 1) * TILE, def.y * TILE - 2 * TILE + 8, name, { fontFamily: 'monospace', fontSize: '8px', fontStyle: 'bold', color: i ? '#9be3b1' : '#ff8b80' })
        .setOrigin(0.5, 0)
      this.pitCause(x, def.y, 2, 'merge')
    })
  }

}
