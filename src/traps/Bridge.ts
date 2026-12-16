import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Suspension bridge over a gorge. Every plank you touch drops a moment later, and the pager goes off
 * the moment you step on. Keep walking; read it on the other side.
 * JSON: x, y = first plank, on the road row (cells empty, gorge below), `width` planks long.
 */
export class Bridge extends Trap {
  /** Read by the test bot (docs/testing.md): each plank, live until it drops. */
  readonly platforms: { x0: number; x1: number; y: number; live: boolean; warn: boolean }[] = []
  private paged = false

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const B = TRAPS.bridge
    const width = this.param(B, 'width')
    const top = def.y * TILE
    const x0 = def.x * TILE
    const x1 = (def.x + width) * TILE

    // Posts and the two hand ropes, sagging in the middle.
    const g = this.scene.add.graphics()
    g.fillStyle(0x6b4a2b)
    g.fillRect(x0 - 6, top - 34, 5, 34).fillRect(x1 + 1, top - 34, 5, 34)
    g.lineStyle(2, 0xc9b27a)
    const sag = this.param(B, 'sagPx')
    for (const lift of [30, 4]) {
      const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(x0, top - lift), new Phaser.Math.Vector2((x0 + x1) / 2, top - lift + sag * 2), new Phaser.Math.Vector2(x1, top - lift))
      curve.draw(g)
    }
    this.scene.add.text(x0 - 4, top - 40, '📶 1 bar here', { fontFamily: 'monospace', fontSize: '10px', color: '#ffcf73', backgroundColor: '#0d0c1acc', padding: { x: 3, y: 1 } }).setOrigin(0, 1)

    const missingAt = this.param(B, 'missingAt')
    const missingW = this.param(B, 'missingW')
    for (let i = 0; i < width; i++) {
      if (missingAt > 0 && i >= missingAt && i < missingAt + missingW) {
        this.platforms.push({ x0: def.x + i, x1: def.x + i + 1, y: def.y, live: false, warn: true }) // already gone
        continue
      }
      const plank = this.scene.add.rectangle((def.x + i + 0.5) * TILE, top + 4, TILE - 4, 8, 0x8a6a42).setStrokeStyle(1, 0x4a3420)
      const zone = this.solid((def.x + i + 0.5) * TILE, top + 4, TILE, 8, () => this.step(i, plank, zone))
      this.platforms.push({ x0: def.x + i, x1: def.x + i + 1, y: def.y, live: true, warn: false })
    }

    const under = this.scene.add.zone((x0 + x1) / 2, top + TILE * 1.5, width * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('bridge'))
  }

  private step(i: number, plank: Phaser.GameObjects.Rectangle, zone: Phaser.GameObjects.Zone): void {
    const p = this.platforms[i]
    if (p.warn) return
    p.warn = true
    this.ctx.triggered()
    if (!this.paged) {
      this.paged = true
      play('siren')
      this.say(0, -50, '📟 PAGER: P1 · login button moved 2px', '#ff8b80', this.player)
    }
    this.scene.tweens.add({ targets: plank, y: '+=3', duration: 60, yoyo: true, repeat: 2 })
    this.scene.time.delayedCall(this.param(TRAPS.bridge, 'dropMs'), () => {
      p.live = false
      ;(zone.body as Phaser.Physics.Arcade.StaticBody).enable = false
      this.scene.tweens.add({ targets: plank, y: '+=320', angle: Phaser.Math.Between(-40, 40), duration: 700, ease: 'Quad.easeIn' })
    })
  }
}
