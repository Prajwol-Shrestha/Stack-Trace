import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Water tank: a black plastic rooftop tank sits on a slab jutting out over the road, held on with
 * wire since forever. Walk under it and it comes down. Keep running and it lands behind you; stop
 * (say, because the code freeze taught you to) and it lands on you. Tell: it wobbles.
 * JSON: x, y = the tile it lands in (standing on the road row below).
 */
export class Tank extends Trap {
  private readonly tank: Phaser.GameObjects.Container
  private readonly cx: number
  private readonly ground: number
  private dropped = false

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    this.cx = (def.x + 0.5) * TILE
    this.ground = (def.y + 1) * TILE
    const up = this.param(TRAPS.tank, 'upPx')
    // The slab it sits on, and the wire that's been holding it since 2011.
    this.scene.add.rectangle(this.cx - TILE, this.ground - up, TILE * 2.2, 6, 0x8f8a80).setOrigin(0, 0)
    this.scene.add.line(0, 0, this.cx + 10, this.ground - up, this.cx + 26, this.ground - up - 40, 0x9aa0b4).setOrigin(0)
    this.tank = this.scene.add.container(this.cx, this.ground - up)
    this.tank.add(this.scene.add.rectangle(0, 0, 24, 30, 0x1d1f26).setOrigin(0.5, 1).setStrokeStyle(1, 0x3a3f4c))
    this.tank.add(this.scene.add.rectangle(0, -30, 14, 4, 0x2a2d36).setOrigin(0.5, 1))
    this.tank.add(this.scene.add.rectangle(-6, -18, 3, 10, 0x3a3f4c).setOrigin(0.5, 1)) // a highlight: it's a cylinder
    this.scene.tweens.add({ targets: this.tank, angle: 3, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
  }

  update(): void {
    const b = this.player.body
    if (this.dropped || b.right < this.cx - 6 || b.left > this.cx + 6) return
    this.dropped = true
    this.ctx.triggered()
    const fallMs = this.param(TRAPS.tank, 'fallMs')
    this.scene.tweens.killTweensOf(this.tank)
    this.tank.setAngle(0)
    this.scene.tweens.add({ targets: this.tank, y: this.ground, duration: fallMs, ease: 'Quad.easeIn' })
    // Landing on the scene clock (rule 17): whoever is under it now is crushed.
    this.scene.time.delayedCall(fallMs, () => {
      this.scene.tweens.killTweensOf(this.tank)
      this.tank.y = this.ground
      play('drop')
      this.scene.cameras.main.shake(90, 0.005)
      const p = this.player.body
      if (p.right > this.cx - 12 && p.left < this.cx + 12 && p.bottom > this.ground - 30) this.ctx.crash('tank')
    })
  }
}
