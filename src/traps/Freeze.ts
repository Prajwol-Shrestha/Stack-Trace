import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { settings } from '../systems/settings'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Code freeze: a giant pause button drops onto the road just ahead of you (its shadow is there
 * the whole time) and stays there. Touch it and you're frozen out. Jump it.
 * JSON: x, y = the tile it lands in (standing on the row below); trigger where it starts to fall.
 */
export class Freeze extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const F = TRAPS.freeze
    const cx = (def.x + 0.5) * TILE
    const ground = (def.y + 1) * TILE
    const shadow = this.scene.add.ellipse(cx, ground - 2, 30, 6, 0x000000, 0.35)
    this.scene.tweens.add({ targets: shadow, scaleX: 0.7, duration: 500, yoyo: true, repeat: -1 })

    const fallPx = this.param(F, 'fallPx')
    const block = this.scene.add.container(cx, ground - TILE / 2 - fallPx).setDepth(10)
    block.add(this.scene.add.rectangle(0, 0, 28, 28, 0x3d7bd9).setStrokeStyle(2, 0xffffff))
    block.add(this.scene.add.text(0, 0, '⏸', { fontSize: '18px', color: '#ffffff' }).setOrigin(0.5))
    const label = this.scene.add
      .text(cx, ground - TILE - 6, '🧊 CODE FREEZE', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#7fd1ff', backgroundColor: '#0d0c1acc', padding: { x: 3, y: 1 } })
      .setOrigin(0.5, 1)
      .setDepth(10)
      .setVisible(false)

    this.onTrigger(() => {
      const fallMs = this.param(F, 'fallMs')
      this.scene.tweens.add({ targets: block, y: ground - TILE / 2, duration: fallMs, ease: 'Quad.easeIn' })
      // Landing runs on the scene clock, not the tween's, so it's the same at any frame rate (and for the bot).
      // While it falls it can't hit you: it lands before you get there (the trigger is far enough back).
      this.scene.time.delayedCall(fallMs, () => {
        // Running flat out, you're under it now.
        const b = this.player.body
        if (b.right > cx - 13 && b.left < cx + 13 && b.bottom > ground - 28) this.ctx.crash('freeze')
        this.scene.tweens.killTweensOf(block)
        block.y = ground - TILE / 2
        play('drop')
        if (settings().shake) this.scene.cameras.main.shake(80, 0.004)
        label.setVisible(true)
        shadow.destroy()
        this.solid(cx, ground - 14, 26, 28, () => this.ctx.crash('freeze'))
      })
    })
  }
}
