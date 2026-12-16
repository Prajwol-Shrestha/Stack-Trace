import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Hallucinated Platform: road that looks solid and comes with a "✓ verified" tag. It isn't there.
 * Tell: it shimmers, the way real road never does. Jump the gap.
 * With params.flag = 1 it also carries a fake "Deployed" finish ("✅ Done! I've deployed your changes."),
 * said when you pass the trigger (if any).
 * JSON: x, y = first tile, on the road row. Leave those cells (and everything under) empty.
 */
export class Hallucination extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const width = this.param(TRAPS.hallucination, 'width')
    const top = def.y * TILE
    const cx = (def.x + width / 2) * TILE
    const parts = []
    for (let i = 0; i < width; i++) {
      parts.push(this.scene.add.image((def.x + i) * TILE, top, 'tiles').setOrigin(0).setCrop(0, 0, TILE, TILE))
      // Brick under it like real road (visual only; the tiles crop shows its second tile one tile right).
      for (let d = 1; d <= 3; d++) parts.push(this.scene.add.image((def.x + i - 1) * TILE, top + d * TILE, 'tiles').setOrigin(0).setCrop(TILE, 0, TILE, TILE))
    }
    if (this.param(TRAPS.hallucination, 'flag')) parts.push(this.scene.add.image(cx, top, 'finish').setOrigin(0.5, 1))
    parts.push(
      this.scene.add
        .text(cx, top - this.param(TRAPS.hallucination, this.param(TRAPS.hallucination, 'flag') ? 'flagTagUp' : 'tagUp'), '✓ verified', { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: '#7fd1ff', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 2 } })
        .setOrigin(0.5, 1),
    )
    // The tell: real road doesn't breathe.
    this.scene.tweens.add({ targets: parts, alpha: 0.55, duration: this.param(TRAPS.hallucination, 'shimmerMs'), yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })

    if (def.trigger) this.onTrigger(() => {
      play('ping')
      this.say(cx, top - this.param(TRAPS.hallucination, 'sayUp'), '✅ Done! I’ve deployed your changes.', '#9be3b1')
    })

    // Under the surface: you believed it. (Before the pit's own crash, so the message fits.)
    const under = this.scene.add.zone(cx, top + TILE * 1.5, width * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('hallucination'))
  }
}
