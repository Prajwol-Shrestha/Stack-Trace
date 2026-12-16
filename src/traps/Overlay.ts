import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Invisible overlay: a small gap with an invisible `div.overlay` hanging over it, two tiles up.
 * A full jump bonks your head on it and drops you in. A tiny hop from the very edge goes under. Once you've hit it,
 * it shows itself. Tell: the faintest dashed outline (a 1px border somebody forgot).
 * JSON: x, y = first tile of the gap, on the road row (cells empty, pit below); `width` tiles.
 */
export class Overlay extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const O = TRAPS.overlay
    const width = this.param(O, 'width')
    const x0 = (def.x - 1) * TILE // it starts a tile before the gap: you're under it when you jump
    const w = (width + 1) * TILE
    const top = (def.y - this.param(O, 'upTiles') - 1) * TILE // the block's top edge
    const box = this.scene.add.rectangle(x0, top, w, TILE).setOrigin(0).setStrokeStyle(1, 0xffffff, this.param(O, 'outlineAlpha'))
    const label = this.scene.add
      .text(x0 + w / 2, top - 4, 'div.overlay { opacity: 0; z-index: 9999 }', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#7fd1ff', backgroundColor: '#0d0c1acc', padding: { x: 3, y: 1 } })
      .setOrigin(0.5, 1)
      .setDepth(10)
      .setVisible(false)
    let shown = false
    this.solid(x0 + w / 2, top + TILE / 2, w, TILE, () => {
      if (shown) return
      shown = true
      play('drop')
      box.setFillStyle(0x7fd1ff, 0.25).setStrokeStyle(1, 0x7fd1ff, 0.9)
      label.setVisible(true)
    })
    const under = this.scene.add.zone((def.x + width / 2) * TILE, def.y * TILE + TILE * 1.5, width * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash(shown ? 'overlay' : 'pit'))
  }
}
