import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, type TrapContext } from './Trap'

/**
 * Flaky Test: a platform over a pit that passes, then fails, then passes again, on a fixed rhythm
 * (no randomness: it's the same flake every time, like the real ones). Tell: before it fails it
 * flickers and asks "flaky?". Wait for ✓ PASS, then go.
 * JSON: x, y = left tile of the platform, on the road row; the pit under it (a `gap` each side) is in the tiles.
 */
export class Flaky extends Trap {
  /** Read by the test bot (docs/testing.md): where you can stand right now, and for how long. */
  readonly platforms: { x0: number; x1: number; y: number; live: boolean; warn: boolean; leftMs: number }[]
  readonly from: number
  readonly end: number
  private readonly parts: Phaser.GameObjects.Image[]
  private readonly label: Phaser.GameObjects.Text
  private readonly zone: Phaser.GameObjects.Zone
  private clock = 0
  private state = ''

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const F = TRAPS.flaky
    const width = this.param(F, 'width')
    const top = def.y * TILE
    this.from = def.x - this.param(F, 'gap')
    this.end = def.x + width + this.param(F, 'gap')
    this.platforms = [{ x0: def.x, x1: def.x + width, y: def.y, live: true, warn: false, leftMs: 0 }]
    this.parts = Array.from({ length: width }, (_, k) => this.scene.add.image((def.x + k) * TILE, top, 'tiles').setOrigin(0).setCrop(0, 0, TILE, TILE))
    this.label = this.scene.add
      .text((def.x + width / 2) * TILE, top - 4, '', { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', backgroundColor: '#0d0c1acc', padding: { x: 3, y: 1 } })
      .setOrigin(0.5, 1)
    this.zone = this.solid((def.x + width / 2) * TILE, top + TILE / 2, width * TILE, TILE)

    // Under it: the test failed and so did you. (Before the pit's own crash, so the message fits.)
    const under = this.scene.add.zone(((this.from + this.end) / 2) * TILE, top + TILE * 1.5, (this.end - this.from) * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('flaky'))
    this.update(0)
  }

  update(deltaMs: number): void {
    const F = TRAPS.flaky
    const pass = this.param(F, 'passMs')
    const warn = this.param(F, 'warnMs')
    this.clock += deltaMs
    const t = this.clock % (pass + warn + this.param(F, 'failMs'))
    const state = t < pass ? 'pass' : t < pass + warn ? 'warn' : 'fail'
    const p = this.platforms[0]
    p.leftMs = state === 'fail' ? 0 : pass + warn - t
    if (state === this.state) return
    this.state = state
    p.live = state !== 'fail'
    p.warn = state === 'warn'
    ;(this.zone.body as Phaser.Physics.Arcade.StaticBody).enable = p.live
    this.scene.tweens.killTweensOf(this.parts)
    if (state === 'pass') {
      this.parts.forEach((o) => o.setAlpha(1))
      this.label.setText('✓ PASS').setColor('#9be3b1')
    } else if (state === 'warn') {
      this.label.setText('⚠ flaky?').setColor('#ffcf73')
      this.scene.tweens.add({ targets: this.parts, alpha: 0.3, duration: this.param(F, 'flickerMs'), yoyo: true, repeat: -1 })
    } else {
      this.parts.forEach((o) => o.setAlpha(0.15))
      this.label.setText('✗ FAIL (re-run?)').setColor('#ff8b80')
    }
  }
}
