import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, type TrapContext } from './Trap'

const ETAS = ['about 2 min left', 'about 5 min left', 'about 1 hour left', 'calculating…', 'almost there']

/**
 * 99% Bridge: a deploy progress bar over a pit. Come near and it fills ahead of you, walkable,
 * then stops at 99%: the last stretch never comes. The track shows where it should end. Jump the rest.
 * JSON: x, y = first tile of the bar, on the road row, over a pit `span` wide; trigger a little before it.
 */
export class Progress extends Trap {
  /** Read by the test bot (docs/testing.md): each filled tile is a platform. */
  readonly platforms: { x0: number; x1: number; y: number; live: boolean; warn: boolean }[] = []
  readonly from: number
  readonly end: number
  private readonly zones: Phaser.GameObjects.Zone[] = []
  private readonly fill: Phaser.GameObjects.Rectangle
  private readonly label: Phaser.GameObjects.Text
  private readonly stopAt: number
  private length: number
  private filling = false

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const P = TRAPS.progress
    const span = this.param(P, 'span')
    this.stopAt = span - this.param(P, 'missingTiles')
    this.length = this.param(P, 'start')
    this.from = def.x - 1
    this.end = def.x + span
    const top = def.y * TILE
    for (let i = 0; i < this.stopAt; i++) {
      const z = this.solid((def.x + i + 0.5) * TILE, top + 7, TILE, 14)
      this.zones.push(z)
      this.platforms.push({ x0: def.x + i, x1: def.x + i + 1, y: def.y, live: false, warn: false })
    }
    this.scene.add.rectangle(def.x * TILE, top, span * TILE, 16, 0x000000, 0.35).setOrigin(0).setStrokeStyle(1, 0x7fd1ff, 0.5) // the track: where 100% would be
    this.fill = this.scene.add.rectangle(def.x * TILE, top, TILE, 16, 0x3d7bd9).setOrigin(0)
    this.label = this.scene.add
      .text(def.x * TILE + 4, top + 8, '', { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: '#ffffff' })
      .setOrigin(0, 0.5)
      .setDepth(10) // above the blackout
    this.grow(0)
    this.onTrigger(() => (this.filling = true))

    const under = this.scene.add.zone((def.x + span / 2) * TILE, top + TILE * 1.5, span * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('progress'))
  }

  update(deltaMs: number): void {
    if (this.filling && this.length < this.stopAt) this.grow(deltaMs)
  }

  private grow(deltaMs: number): void {
    const span = this.end - this.def.x
    this.length = Math.min(this.stopAt, this.length + (this.param(TRAPS.progress, 'fillTilesPerSec') * deltaMs) / 1000)
    this.fill.setScale(this.length, 1)
    this.zones.forEach((z, i) => {
      const on = i < Math.floor(this.length)
      ;(z.body as Phaser.Physics.Arcade.StaticBody).enable = on
      this.platforms[i].live = on
    })
    if (this.length < this.stopAt) return void this.label.setText(`Deploying… ${Math.round((this.length / span) * 99)}%`)
    // Stuck. It will be stuck for a while.
    this.label.setText('Deploying… 99%')
    this.scene.time.addEvent({ delay: this.param(TRAPS.progress, 'etaMs'), loop: true, callback: () => this.label.setText(`99% · ${ETAS[Math.floor(Math.random() * ETAS.length)]}`) })
  }
}
