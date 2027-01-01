import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, dropRoad, fakeRoad, type TrapContext } from './Trap'

/**
 * The Vibe-Coded Bridge: "✨ works first try". Step on it and the planks start falling away behind
 * you, one at a time, a little slower than you run; and the last plank was never written (a 🐛 where
 * it should be). Keep running and jump the end.
 * JSON: x, y = first tile, on the road row; `width` tiles empty with a pit below. The last tile is the gap.
 */
export class VibeBridge extends Trap {
  /** Read by the test bot: the planks still up. */
  readonly platforms: { x0: number; x1: number; y: number; live: boolean }[] = []

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const V = TRAPS.vibeBridge
    const width = this.param(V, 'width')
    const top = def.y * TILE
    let started = false
    const planks = Array.from({ length: width - 1 }, (_, i) => {
      const plat = { x0: def.x + i, x1: def.x + i + 1, y: def.y, live: true }
      this.platforms.push(plat)
      return { plat, road: fakeRoad(this.scene, this.player, def.x + i, def.y, 1, 'road', () => start()) }
    })
    const start = () => {
      if (started || !this.player.body.touching.down) return
      started = true
      this.ctx.triggered()
      this.say((def.x + width / 2) * TILE, top - 30, '✨ vibe-coded. works first try', '#d9b8ff')
      planks.forEach(({ plat, road }, i) =>
        this.scene.time.delayedCall(this.param(V, 'graceMs') + i * this.param(V, 'collapseMs'), () => {
          plat.live = false
          dropRoad(this.scene, road)
        }),
      )
    }
    this.scene.add.text((def.x + width - 0.5) * TILE, top + 2, '🐛', { fontSize: '14px' }).setOrigin(0.5, 0)
    this.scene.add
      .text((def.x + width / 2) * TILE, top - 8, '✨ vibe-coded · 0 tests', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#d9b8ff', backgroundColor: '#0d0c1acc', padding: { x: 3, y: 1 } })
      .setOrigin(0.5, 1)
    const under = this.scene.add.zone((def.x + width / 2) * TILE, top + TILE * 1.5, width * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('vibeBridge'))
  }
}
