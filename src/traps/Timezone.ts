import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Timezone: the bridge over this gap "deployed at 17:00". 17:00 UTC. It's drawn right there, ticked ✓,
 * and it isn't in Kathmandu yet: Nepal is UTC+5:45 (yes, the :45). Walk onto it now and you fall through.
 * Wait the 5 h 45 min (about two seconds here) and it goes live.
 * Tell: the faint bridge and "⏳ +5:45" as you come. Beat it: wait at the edge until it's solid.
 * JSON: x, y = the gap's first tile, on the road row (`width` tiles of pit in the tiles). No trigger.
 */
export class Timezone extends Trap {
  /** Read by the test bot (docs/testing.md). */
  hold = true
  readonly holdX: number
  readonly platforms: { x0: number; x1: number; y: number; live: boolean }[]
  private started = false
  private readonly bridge: Phaser.GameObjects.Zone
  private readonly picture: Phaser.GameObjects.Rectangle
  private readonly label: Phaser.GameObjects.Text

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const w = this.param(TRAPS.tz, 'width')
    this.holdX = def.x * TILE
    const cx = this.holdX + (w * TILE) / 2
    this.platforms = [{ x0: def.x, x1: def.x + w, y: def.y, live: false }]
    this.picture = this.scene.add.rectangle(cx, def.y * TILE + 8, w * TILE, 16, 0x8a8d96).setStrokeStyle(2, 0xcfd3dc).setAlpha(0.35)
    this.label = this.scene.add.text(cx, def.y * TILE - 6, '✓ deployed 17:00 UTC', { fontFamily: 'monospace', fontSize: '10px', color: '#9be59b' }).setOrigin(0.5, 1)
    this.bridge = this.solid(cx, def.y * TILE + 8, w * TILE, 16)
    ;(this.bridge.body as Phaser.Physics.Arcade.StaticBody).enable = false
    this.pitCause(def.x, def.y, w, 'timezone')
  }

  update(): void {
    if (this.started) return
    const body = this.player.body as Phaser.Physics.Arcade.Body
    const dx = this.holdX - body.right
    if (dx > this.param(TRAPS.tz, 'rangePx') || dx < -TILE || !body.blocked.down) return
    this.started = true
    this.ctx.triggered()
    this.say(this.holdX, this.picture.y - 40, '⏳ Kathmandu is UTC+5:45…', '#ffe9a8')
    this.scene.time.delayedCall(this.param(TRAPS.tz, 'lateMs'), () => {
      ;(this.bridge.body as Phaser.Physics.Arcade.StaticBody).enable = true
      this.platforms[0].live = true
      this.hold = false
      this.picture.setAlpha(1)
      this.label.setText('✓ live 22:45 NPT')
      play('ping')
    })
  }
}
