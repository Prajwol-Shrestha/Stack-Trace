import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { settings } from '../systems/settings'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Production Is Down: a long stretch of road over a pit. Past the trigger the siren goes and the
 * screen flashes red; step onto it and it falls away tile by tile behind you, a little slower than
 * you run. Don't stop. (It only starts once you're on it, so waiting at the edge never strands you.)
 * JSON: x, y = first tile, on the road row (cells empty, pit below); trigger a few tiles before it.
 */
export class ProdDown extends Trap {
  /** Read by the test bot (docs/testing.md): the road, tile by tile, until it goes. */
  readonly platforms: { x0: number; x1: number; y: number; live: boolean; warn: boolean }[] = []
  private readonly zones: Phaser.GameObjects.Zone[] = []
  private readonly tiles: Phaser.GameObjects.Image[] = []
  private collapsed: number // tiles gone, as a fraction (starts below 0: your head start)
  private running = false

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const width = this.param(TRAPS.prodDown, 'width')
    this.collapsed = -this.param(TRAPS.prodDown, 'headStartTiles')
    const top = def.y * TILE
    const gapAt = this.param(TRAPS.prodDown, 'gapAt')
    const gapW = this.param(TRAPS.prodDown, 'gapW')
    for (let i = 0; i < width; i++) {
      const missing = gapAt > 0 && i >= gapAt && i < gapAt + gapW // already gone: jump it mid-panic
      this.tiles.push(this.scene.add.image((def.x + i) * TILE, top, 'tiles').setOrigin(0).setCrop(0, 0, TILE, TILE).setVisible(!missing))
      const zone = this.solid((def.x + i + 0.5) * TILE, top + TILE / 2, TILE, TILE, () => this.start())
      ;(zone.body as Phaser.Physics.Arcade.StaticBody).enable = !missing
      this.zones.push(zone)
      this.platforms.push({ x0: def.x + i, x1: def.x + i + 1, y: def.y, live: !missing, warn: false })
    }
    this.onTrigger(() => {
      play('siren')
      if (settings().shake) this.scene.cameras.main.flash(this.param(TRAPS.prodDown, 'flashMs'), 200, 30, 30)
      this.say((def.x + 2) * TILE, top - 40, '🚨 PROD IS DOWN · don’t stop', '#ff8b80')
    })

    const under = this.scene.add.zone((def.x + width / 2) * TILE, top + TILE * 1.5, width * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('prodDown'))
  }

  private start(): void {
    if (this.running) return
    this.running = true
    this.ctx.triggered()
  }

  update(deltaMs: number): void {
    if (!this.running || this.collapsed >= this.zones.length) return
    const before = Math.floor(this.collapsed)
    this.collapsed = Math.min(this.zones.length, this.collapsed + (this.param(TRAPS.prodDown, 'collapseTilesPerSec') * deltaMs) / 1000)
    for (let i = Math.max(0, before); i < Math.floor(this.collapsed); i++) {
      ;(this.zones[i].body as Phaser.Physics.Arcade.StaticBody).enable = false
      this.platforms[i].live = false
      this.scene.tweens.add({ targets: this.tiles[i], y: '+=320', angle: Phaser.Math.Between(-25, 25), duration: 650, ease: 'Quad.easeIn' })
    }
    this.ctx.triggered() // keep interruptions off while it's going
  }
}
