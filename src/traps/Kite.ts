import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, type TrapContext } from './Trap'

/**
 * Kite: Dashain, and the sky is 40% kites. A kid on the roof behind flies one; the string (glass-coated,
 * of course) crosses a small gap, swaying up and down. A full jump goes through it. A small hop goes
 * under it, if the string is up. Tell: the kite, the string, its rhythm.
 * JSON: x, y = first tile of the 2-tile gap, on the road row.
 */
export class Kite extends Trap {
  private readonly line: Phaser.GameObjects.Line
  private readonly kite: Phaser.GameObjects.Text
  private readonly ground: number

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    this.ground = def.y * TILE
    this.line = this.scene.add.line(0, 0, 0, 0, 0, 0, 0xf2f2f2, 0.9).setOrigin(0).setLineWidth(1)
    this.kite = this.scene.add.text(0, 0, '◆', { fontSize: '22px', color: '#ff5e7e' }).setOrigin(0.5)
    this.pitCause(def.x, def.y, 2, 'kite')
    this.update()
  }

  /** Public for the playtest bot: the string's height over the road at the gap, in px. */
  height(): number {
    const K = TRAPS.kite
    const phase = (this.scene.time.now / this.param(K, 'periodMs')) * Math.PI * 2
    return this.param(K, 'midPx') + this.param(K, 'swingPx') * Math.sin(phase)
  }

  update(): void {
    // A straight string rising to the right, through `height()` over the gap's middle.
    const h = this.height()
    const mx = (this.def.x + 1) * TILE
    const slope = this.param(TRAPS.kite, 'slope')
    const yAt = (x: number) => this.ground - h - slope * (x - mx)
    this.line.setTo(mx - 5 * TILE, yAt(mx - 5 * TILE), mx + 6 * TILE, yAt(mx + 6 * TILE))
    this.kite.setPosition(mx + 6 * TILE, yAt(mx + 6 * TILE))
    // The cut: only over the gap, where nobody is standing.
    const b = this.player.body
    if (b.center.x < this.def.x * TILE || b.center.x > (this.def.x + 2) * TILE) return
    const y = yAt(b.center.x)
    if (b.top < y + 2 && b.bottom > y - 2) this.ctx.crash('kite')
  }
}
