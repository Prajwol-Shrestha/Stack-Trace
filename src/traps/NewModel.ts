import type Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * New Model Released: a shiny pickup. Grab it and your jump is 35% stronger ("benchmarks: up"), and
 * the pothole ahead has ISP wires strung high over it: out of reach of a normal jump, not of v8's.
 * Skip it (jump over it), or take it and tap the jump short. Tell: the changelog popup, the wires.
 * JSON: x, y = tile it floats in, on the tile below. The wires span params.wireX.. (+wireW) tiles from it.
 */
export class NewModel extends Trap {
  private boosted = false
  private wireEnd = 0

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const N = TRAPS.newModel
    const cx = (def.x + 0.5) * TILE
    const ground = (def.y + 1) * TILE
    const chip = this.scene.add
      .text(cx, ground - 4, '🆕 v8', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#0d0c1a', backgroundColor: '#7fd1ff', padding: { x: 3, y: 2 } })
      .setOrigin(0.5, 1)
    this.scene.tweens.add({ targets: chip, y: ground - 10, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    // The wires: drawn sagging a little, a thin hitbox at their lowest point.
    const wx = (def.x + this.param(N, 'wireX')) * TILE
    const ww = this.param(N, 'wireW') * TILE
    this.wireEnd = wx + ww
    const wy = ground - this.param(N, 'wirePx')
    const g = this.scene.add.graphics()
    for (const [dy, col] of [[0, 0x1d1d1d], [4, 0x2a2a2a], [8, 0x3a3030]] as const) {
      g.lineStyle(2, col)
      g.beginPath()
      g.moveTo(wx - 6, wy - 10 + dy)
      g.lineTo(wx + ww / 2, wy + dy)
      g.lineTo(wx + ww + 6, wy - 10 + dy)
      g.strokePath()
    }
    this.scene.add.text(wx + ww / 2, wy + 10, '⚡', { fontSize: '10px' }).setOrigin(0.5, 0)
    const wire = this.scene.add.zone(wx + ww / 2, wy + 6, ww - 16, 10)
    this.scene.physics.add.existing(wire, true)
    this.scene.physics.add.overlap(this.player, wire, () => this.ctx.crash('newModel'))

    const zone = this.scene.add.zone(cx, ground - 12, 22, 24)
    this.scene.physics.add.existing(zone, true)
    const overlap = this.scene.physics.add.overlap(this.player, zone, () => {
      overlap.destroy()
      chip.destroy()
      this.ctx.triggered()
      play('checkpoint')
      const p = this.player
      p.jumpScale = this.param(N, 'boost')
      this.boosted = true
      this.say(0, -26, '🆕 Model v8: jumps +35%! (known issues: ceilings)', '#7fd1ff', p)
      this.scene.time.delayedCall(this.param(N, 'boostMs'), () => this.revert())
    })
  }

  private revert(): void {
    if (!this.boosted) return
    this.boosted = false
    this.player.jumpScale = 1
    this.say(0, -26, 'v8.0.1: reverted. Sorry for the inconvenience', '#ffcf73', this.player)
  }

  update(): void {
    // Past the wires, v8 is reverted: a boosted jump shouldn't reach the next slot (or your knees).
    if (this.boosted && this.player.x > this.wireEnd + TILE && (this.player.body as Phaser.Physics.Arcade.Body).blocked.down) this.revert()
  }
}
