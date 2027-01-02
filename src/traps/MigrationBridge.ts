import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, dropRoad, fakeRoad, type FakeRoad, type TrapContext } from './Trap'

const UPGRADES = ['v2 → v3', 'v3 → v4', 'v4 → v5']

/**
 * The Migration Bridge: too far to jump, and only the first stretch is there. Each stretch carries a
 * 📦 upgrade: step on and you take it, the next stretch gets built ahead of you, and the one you're on
 * breaks a moment later ("BREAKING CHANGES"). Keep moving; you can't stop mid-migration.
 * Tell: the labels, the ghost outline of the next stretch, and the stretch shaking before it goes.
 * JSON: x, y = first tile of the bridge, on the road row; segments × segW tiles empty, pit below.
 */
export class MigrationBridge extends Trap {
  /** Read by the test bot: the stretches that are up. */
  readonly platforms: { x0: number; x1: number; y: number; live: boolean }[] = []

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const M = TRAPS.migration
    const n = this.param(M, 'segments')
    const w = this.param(M, 'segW')
    const top = def.y * TILE
    const roads: (FakeRoad | undefined)[] = []
    let reached = -1

    const build = (k: number) => {
      if (k >= n || roads[k]) return
      roads[k] = fakeRoad(this.scene, this.player, def.x + k * w, def.y, w, 'road', () => enter(k))
      this.platforms[k].live = true
    }
    const enter = (k: number) => {
      if (k <= reached || !this.player.body.touching.down) return
      reached = k
      if (k === 0) this.ctx.triggered()
      play('checkpoint')
      pkgs[k].destroy()
      this.say((def.x + k * w + w / 2) * TILE, top - 40, k === n - 1 ? '✓ migration complete. 214 warnings' : `📦 ${UPGRADES[k % UPGRADES.length]}: BREAKING CHANGES`, k === n - 1 ? '#9be3b1' : '#ffcf73')
      build(k + 1)
      const road = roads[k]!
      this.scene.tweens.add({ targets: road.parts, x: '+=1', duration: 50, yoyo: true, repeat: -1 }) // the shake (the picture only)
      this.scene.time.delayedCall(this.param(M, 'dropMs'), () => {
        this.platforms[k].live = false
        dropRoad(this.scene, road)
      })
    }

    const pkgs = Array.from({ length: n }, (_, k) => {
      this.platforms.push({ x0: def.x + k * w, x1: def.x + (k + 1) * w, y: def.y, live: false })
      // Where the stretch will be: a faint outline, so you can see the plan before it's built.
      if (k > 0) this.scene.add.rectangle((def.x + k * w) * TILE, top, w * TILE, TILE, 0x000000, 0).setOrigin(0).setStrokeStyle(1, 0x7fd1ff, 0.5)
      return this.scene.add
        .text((def.x + k * w + 0.5) * TILE, top - 4, `📦 ${UPGRADES[k % UPGRADES.length]}`, { fontFamily: 'monospace', fontSize: '9px', fontStyle: 'bold', color: '#0d0c1a', backgroundColor: '#f2c53d', padding: { x: 2, y: 1 } })
        .setOrigin(0, 1)
    })
    this.scene.add
      .text((def.x + (n * w) / 2) * TILE, top - 60, '🚧 migration in progress · do not stop', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#cfe6ee', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 2 } })
      .setOrigin(0.5, 1)
    build(0)

    const under = this.scene.add.zone((def.x + (n * w) / 2) * TILE, top + TILE * 1.5, n * w * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('migration'))
  }
}
