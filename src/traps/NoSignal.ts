import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, type TrapContext } from './Trap'

const LEVELS = ['P2', 'P1', 'your manager', 'the VP of Engineering']

/**
 * No signal: a stretch of trail with no bars, while you're on call. The page escalates while
 * you're in it: get through before it reaches the VP. Stopping is what kills you.
 * JSON: x, y = first tile of the stretch (y: any row, it's the columns that count).
 */
export class NoSignal extends Trap {
  private readonly x0: number
  private readonly x1: number
  private readonly label: Phaser.GameObjects.Text
  private inMs = 0

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const width = this.param(TRAPS.noSignal, 'width')
    this.x0 = def.x * TILE
    this.x1 = (def.x + width) * TILE
    const sign = { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', backgroundColor: '#0d0c1acc', padding: { x: 3, y: 1 } }
    const top = def.y * TILE
    this.scene.add.text(this.x0, top - 4, '📶 ✗ no signal ahead', { ...sign, color: '#ff8b80' }).setOrigin(0, 1)
    this.scene.add.text(this.x1, top - 4, '📶 signal', { ...sign, color: '#9be3b1' }).setOrigin(0, 1)
    this.label = this.scene.add.text(0, 0, '', { ...sign, fontSize: '11px', color: '#ffcf73' }).setOrigin(0.5, 1).setDepth(10).setVisible(false)
  }

  update(deltaMs: number): void {
    const x = this.player.x
    const inside = x > this.x0 && x < this.x1
    this.label.setVisible(inside)
    if (!inside) return void (this.inMs = 0)
    this.inMs += deltaMs
    const grace = this.param(TRAPS.noSignal, 'graceMs')
    const step = Math.min(LEVELS.length - 1, Math.floor((this.inMs / grace) * LEVELS.length))
    this.label.setText(`📶 ▁ no signal · escalated to: ${LEVELS[step]}`).setPosition(x, this.player.y - 40)
    if (this.inMs >= grace) this.ctx.crash('escalated')
  }
}
