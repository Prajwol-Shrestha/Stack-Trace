import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, type TrapContext } from './Trap'

// What the bar says as it grows, by how much of the gap it covers.
const LABELS: [upTo: number, text: string, color: number][] = [
  [0.35, 'Est: 2 days', 0x5cc27a],
  [0.55, 'Est: 3 days', 0x9bc25c],
  [0.75, 'Est: 1 week', 0xf2b45a],
  [0.95, 'Est: 2 sprints', 0xe2874c],
  [Infinity, 'Est: Q3 (probably)', 0xe2574c],
]

/**
 * Estimate It: a "2 days" task bar over a gap far too wide to jump. Come near and it grows,
 * like every estimate, until it covers the whole gap. Walk across it. Jump off early and you fall.
 * JSON: x, y = first tile of the bar, on the road row (the gap is under it); trigger a little before it.
 */
export class Estimate extends Trap {
  private readonly segments: Phaser.GameObjects.Zone[] = []
  private readonly fill: Phaser.GameObjects.Rectangle
  private readonly label: Phaser.GameObjects.Text
  private readonly span: number
  private length: number
  private growing = false

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    this.span = this.param(TRAPS.estimate, 'span')
    this.length = this.param(TRAPS.estimate, 'start')
    const top = def.y * TILE
    // One static zone per tile, switched on as the bar reaches it (resizing a static body is fiddly; rule 12).
    for (let i = 0; i < this.span; i++) {
      const z = this.solid((def.x + i + 0.5) * TILE, top + 7, TILE, 14)
      ;(z.body as Phaser.Physics.Arcade.StaticBody).enable = i < this.length
      this.segments.push(z)
    }
    this.scene.add.rectangle(def.x * TILE, top, this.span * TILE, 16, 0x000000, 0.25).setOrigin(0) // the track: where it'll end up
    this.fill = this.scene.add.rectangle(def.x * TILE, top, TILE, 16, LABELS[0][2]).setOrigin(0).setScale(this.length, 1)
    this.label = this.scene.add
      .text(def.x * TILE + 4, top + 8, LABELS[0][1], { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: '#0d0c1a' })
      .setOrigin(0, 0.5)
    this.onTrigger(() => (this.growing = true))
  }

  update(deltaMs: number): void {
    if (!this.growing || this.length >= this.span) return
    this.length = Math.min(this.span, this.length + (this.param(TRAPS.estimate, 'growTilesPerSec') * deltaMs) / 1000)
    this.fill.setScale(this.length, 1)
    this.segments.forEach((z, i) => ((z.body as Phaser.Physics.Arcade.StaticBody).enable = i < Math.floor(this.length)))
    const [, text, color] = LABELS.find(([upTo]) => this.length / this.span < upTo)!
    this.fill.setFillStyle(color)
    this.label.setText(text)
  }
}
