import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

interface Platform {
  x0: number
  x1: number
  y: number
  live: boolean
  warn: boolean
  base: number
  zone: Phaser.GameObjects.Zone
  parts: Phaser.GameObjects.Image[]
}

/**
 * Format on save: platforms over a pit, and the editor reformats on every save. Your jump is the save:
 * each take-off over the pit re-indents every platform by `shiftTiles` (and the next one un-indents).
 * You're in the air when it happens: steer to where they went. Aim at where they were and you miss.
 * Tell: the "⚙ format on save" label, and "formatted" flashing as they move.
 * JSON: x, y = the pit's first tile, on the road row; the pit (`pit` tiles) is in the tiles.
 */
export class FormatOnSave extends Trap {
  /** Read by the test bot (docs/testing.md): where you can stand right now. */
  readonly platforms: Platform[] = []
  readonly from: number
  readonly end: number
  private indented = false
  private jumps: number
  private readonly label: Phaser.GameObjects.Text

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const F = TRAPS.formatOnSave
    const width = this.param(F, 'width')
    const top = def.y * TILE
    const pit = this.param(F, 'pit')
    this.from = def.x - 1
    this.end = def.x + pit
    this.jumps = this.player.jumps
    for (const base of [this.param(F, 'firstAt'), this.param(F, 'secondAt')]) {
      const x0 = def.x + base
      const parts = Array.from({ length: width }, (_, k) => this.scene.add.image((x0 + k) * TILE, top, 'tiles').setOrigin(0).setCrop(0, 0, TILE, TILE))
      const zone = this.solid((x0 + width / 2) * TILE, top + TILE / 2, width * TILE, TILE)
      this.platforms.push({ x0, x1: x0 + width, y: def.y, live: true, warn: false, base: x0, zone, parts })
    }
    this.label = this.scene.add
      .text((def.x + pit / 2) * TILE, top - 48, '⚙ format on save', { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: '#cfd3dc', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 2 } })
      .setOrigin(0.5, 1)
    this.pitCause(def.x, def.y, pit, 'format')
  }

  update(): void {
    if (this.player.jumps === this.jumps) return
    this.jumps = this.player.jumps
    const x = this.player.body.center.x / TILE
    if (x < this.from - 1 || x > this.end) return // only saves made here
    const F = TRAPS.formatOnSave
    const shiftMs = this.param(F, 'shiftMs')
    this.indented = !this.indented
    const by = this.indented ? this.param(F, 'shiftTiles') : 0
    play('ping')
    this.label.setText(this.indented ? '⚙ formatted 2 files (indent)' : '⚙ formatted 2 files (dedent)').setColor('#ffcf73')
    for (const p of this.platforms) {
      const x0 = p.base + by
      this.scene.tweens.add({ targets: p.parts, x: (_: unknown, __: unknown, ___: unknown, i: number) => (x0 + i) * TILE, duration: shiftMs, ease: 'Quad.easeOut' })
      // Rule 17: the solid part moves on the scene clock, the picture on the tween.
      this.scene.time.delayedCall(shiftMs, () => {
        p.x0 = x0
        p.x1 = x0 + p.parts.length
        const body = p.zone.body as Phaser.Physics.Arcade.StaticBody
        p.zone.setX((x0 + p.parts.length / 2) * TILE)
        body.updateFromGameObject()
      })
    }
  }
}
