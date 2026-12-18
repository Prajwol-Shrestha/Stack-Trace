import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Infinite loop: `while (true) {` over a stretch of road with ↻ arrows on it. Reach the `}` and you're
 * back at the top, still running. On lap `laps` the page hangs (crash). The way out is the `break;`
 * block over the middle: jump into it from below.
 * Tell: the sign, the arrows, and the "iteration n" counter after the first lap.
 * JSON: x, y = the loop's first tile (the row you stand in); `width` tiles to the `}`.
 */
export class InfiniteLoop extends Trap {
  /** Public for the playtest bot: out of the loop, and the block's centre. */
  broken = false
  readonly breakX: number
  private lap = 0
  private readonly left: number
  private readonly right: number
  private readonly counter: Phaser.GameObjects.Text
  private readonly block: Phaser.GameObjects.Rectangle
  private readonly blockLabel: Phaser.GameObjects.Text

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const L = TRAPS.infiniteLoop
    const width = this.param(L, 'width')
    const ground = (def.y + 1) * TILE
    this.left = def.x * TILE
    this.right = (def.x + width) * TILE
    this.breakX = this.left + (width / 2) * TILE
    const code = { fontFamily: 'monospace', fontSize: '12px', fontStyle: 'bold', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 2 } }
    this.scene.add.text(this.left, ground - 64, 'while (true) {', { ...code, color: '#c792ea' }).setOrigin(0, 1)
    this.scene.add.text(this.right, ground - 64, '}', { ...code, color: '#c792ea' }).setOrigin(1, 1)
    for (let i = 1; i < width; i += 2) this.scene.add.text((def.x + i + 0.5) * TILE, ground + 9, '↻', { fontSize: '12px', color: '#c792ea' }).setOrigin(0.5).setAlpha(0.6)
    this.counter = this.scene.add.text(this.breakX, ground - 40, '', { ...code, fontSize: '11px', color: '#ffcf73' }).setOrigin(0.5, 1)

    // The way out: a block you headbutt, bottom edge breakUpTiles over the road.
    const by = ground - this.param(L, 'breakUpTiles') * TILE - TILE / 2
    this.block = this.scene.add.rectangle(this.breakX, by, TILE * 1.5, TILE, 0x2a2440).setStrokeStyle(2, 0xc792ea)
    this.blockLabel = this.scene.add.text(this.breakX, by, 'break;', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#c792ea' }).setOrigin(0.5)
    this.solid(this.breakX, by, TILE * 1.5, TILE, () => {
      if (this.broken || !this.player.body.blocked.up) return
      this.broken = true
      play('checkpoint')
      this.block.setFillStyle(0x3a6b4a).setStrokeStyle(2, 0x9be3b1)
      this.blockLabel.setColor('#9be3b1')
      this.counter.setText(this.lap ? `exited after ${this.lap} iteration${this.lap > 1 ? 's' : ''}` : 'break; (before it even looped)').setColor('#9be3b1')
    })
  }

  update(): void {
    if (this.broken) return
    const body = this.player.body
    if (body.left < this.right) return
    if (body.left > this.right + TILE) return void (this.broken = true) // came in past it (a respawn): not looping
    this.lap++
    if (this.lap >= this.param(TRAPS.infiniteLoop, 'laps')) return this.ctx.crash('loop')
    // Back to the top, still running. Moving the sprite keeps the body's velocity (it syncs next step).
    this.ctx.triggered()
    play('drop')
    this.player.x -= this.right - this.left - TILE
    this.counter.setText(`iteration ${this.lap + 1} of ∞`)
  }
}
