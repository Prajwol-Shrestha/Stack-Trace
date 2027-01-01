import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * The 2FA gate: "🔐 verify it's you". Walk up and the code is sent; it arrives a moment later and the
 * gate opens, but the code expires fast and it shuts again (on you, if you're in it). Wait for the
 * code, then go at once. Tell: the countdown on the gate.
 * JSON: x, y = the gate's bottom tile (it stands on the tile below), params.height tiles tall.
 */
export class MfaGate extends Trap {
  /** Read by the test bot: wait at holdX while hold is set. */
  hold = true
  readonly holdX: number
  private armed = false
  private readonly cx: number

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const M = TRAPS.mfaGate
    const h = this.param(M, 'height') * TILE
    this.cx = (def.x + 0.5) * TILE
    const ground = (def.y + 1) * TILE
    this.holdX = this.cx - TILE * 1.5
    const door = this.scene.add.rectangle(this.cx, ground, 14, h, 0x3a5a8a).setOrigin(0.5, 1).setStrokeStyle(2, 0x7fb8ff)
    const wall = this.solid(this.cx, ground - h / 2, 14, h)
    const sign = this.scene.add
      .text(this.cx, ground - h - 4, '🔐 verify it’s you', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#cfe6ee', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 2 } })
      .setOrigin(0.5, 1)
    const body = wall.body as Phaser.Physics.Arcade.StaticBody
    const inGate = this.scene.add.zone(this.cx, ground - h / 2, 12, h)
    this.scene.physics.add.existing(inGate, true)

    const send = () => {
      this.hold = true
      sign.setText('📱 sending code…').setColor('#cfe6ee')
      this.scene.time.delayedCall(this.param(M, 'sendMs'), open)
    }
    const open = () => {
      this.hold = false
      body.enable = false
      door.setAlpha(0.2)
      play('checkpoint')
      const openMs = this.param(M, 'openMs')
      sign.setColor('#9be3b1')
      const tick = this.scene.time.addEvent({ delay: 100, loop: true, callback: () => sign.setText(`✓ 482 913 · expires in ${((openMs * (1 - expiry.getProgress())) / 1000).toFixed(1)} s`) })
      const expiry = this.scene.time.delayedCall(openMs, () => {
        tick.remove()
        close()
      })
    }
    const close = () => {
      body.enable = true
      door.setAlpha(1)
      sign.setText('⏱ code expired').setColor('#ff8a7a')
      if (this.scene.physics.overlap(this.player, inGate)) return void this.ctx.crash('mfa')
      if (this.player.x < this.cx) this.scene.time.delayedCall(this.param(M, 'resendMs'), send) // through: no more codes
    }
    this.startCycle = () => {
      this.ctx.triggered()
      send()
    }
  }

  private startCycle: () => void = () => {}

  update(): void {
    if (this.armed) return
    const dx = this.cx - this.player.x
    if (dx > 0 && dx < this.param(TRAPS.mfaGate, 'rangePx')) {
      this.armed = true
      this.startCycle()
    }
  }
}
