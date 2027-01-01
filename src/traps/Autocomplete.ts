import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, brickFill, fakeRoad, type TrapContext } from './Trap'

/**
 * Autocomplete: grey suggested road over a pothole, "⇥ Tab to accept". Sometimes the suggestion is
 * right and it holds; sometimes it's a ghost. The tell is in the suggestion: a `// TODO` means it isn't there.
 * params.real = 1: solid, suggests `return shortcut()`. Otherwise: nothing there, suggests `// TODO: handle null`.
 * JSON: x, y = first tile, on the road row (cells empty, pit below).
 */
export class Autocomplete extends Trap {
  /** Read by the test bot: the real suggestion is a platform. */
  readonly platforms: { x0: number; x1: number; y: number; live: boolean }[] = []

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const A = TRAPS.autocomplete
    const width = this.param(A, 'width')
    const real = this.param(A, 'real') === 1
    const top = def.y * TILE
    const cx = (def.x + width / 2) * TILE
    const parts: Phaser.GameObjects.GameObject[] = []
    if (real) {
      parts.push(...fakeRoad(this.scene, this.player, def.x, def.y, width, 'road').parts)
      this.platforms.push({ x0: def.x, x1: def.x + width, y: def.y, live: true })
    } else {
      parts.push(...brickFill(this.scene, def.x, def.y, width))
      for (let i = 0; i < width; i++) parts.push(this.scene.add.image((def.x + i) * TILE, top, 'tiles').setOrigin(0).setCrop(0, 0, TILE, TILE))
      const under = this.scene.add.zone(cx, top + TILE * 1.5, width * TILE, TILE)
      this.scene.physics.add.existing(under, true)
      this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('autocomplete'))
    }
    // Both look like a suggestion: grey and see-through. Only the text tells them apart.
    for (const p of parts) (p as Phaser.GameObjects.Image).setAlpha(0.45).setTint(0x9a9aae)
    this.scene.add
      .text(cx, top - 6, real ? 'return shortcut()' : '// TODO: handle null', { fontFamily: 'monospace', fontSize: '10px', color: '#a8a8bc', fontStyle: 'italic' })
      .setOrigin(0.5, 1)
    this.scene.add
      .text(cx, top - 22, '⇥ Tab to accept', { fontFamily: 'monospace', fontSize: '9px', color: '#0d0c1a', backgroundColor: '#a8a8bc', padding: { x: 3, y: 1 } })
      .setOrigin(0.5, 1)
  }
}
