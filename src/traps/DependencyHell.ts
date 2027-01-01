import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

const PACKAGES = ['is-even', 'is-odd', 'left-pad', 'is-number', 'true']

/**
 * Dependency Hell: a wobbling tower of packages, each depending on the one under it. Walk into it
 * and the whole tree comes down on you. Stand on top (it holds weight, just not a bump from the
 * side), or jump over it. Tell: it wobbles, and "npm WARN peer dep" over it.
 * JSON: x, y = bottom crate's tile (it stands on the tile below); params.height crates tall.
 */
export class DependencyHell extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const D = TRAPS.dependencyHell
    const h = this.param(D, 'height')
    const cx = (def.x + 0.5) * TILE
    const ground = (def.y + 1) * TILE
    const crates = Array.from({ length: h }, (_, i) =>
      this.scene.add.container(cx, ground - (i + 0.5) * TILE, [
        this.scene.add.rectangle(0, 0, TILE - 2, TILE - 2, 0x8a6a3a).setStrokeStyle(2, 0x5a4420),
        this.scene.add.text(0, 0, PACKAGES[i % PACKAGES.length], { fontFamily: 'monospace', fontSize: '7px', fontStyle: 'bold', color: '#fff4d6' }).setOrigin(0.5),
      ]),
    )
    const wobble = this.scene.tweens.add({ targets: crates, angle: { from: -2, to: 2 }, duration: 380, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: (_: unknown, __: string, ___: unknown, i: number) => i * 90 })
    this.scene.add
      .text(cx, ground - h * TILE - 6, 'npm WARN peer dep', { fontFamily: 'monospace', fontSize: '9px', fontStyle: 'bold', color: '#1d1d1d', backgroundColor: '#f2c53d', padding: { x: 3, y: 1 } })
      .setOrigin(0.5, 1)

    let fallen = false
    this.solid(cx, ground - (h * TILE) / 2, TILE - 4, h * TILE, () => {
      const b = this.player.body as Phaser.Physics.Arcade.Body
      // Standing on it is fine, and so is landing on its corner: only a bump below its top edge counts.
      if (fallen || b.touching.down || b.bottom <= ground - h * TILE + 6) return
      fallen = true
      play('drop')
      wobble.stop()
      this.scene.tweens.add({ targets: crates, angle: -70, x: cx - TILE, duration: 300, ease: 'Quad.easeIn' })
      this.ctx.crash('dependencyHell')
    })
  }
}
