import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Wires: the bundle of ISP cables strung pole to pole, with nobody's name on any of them. Walk up
 * and a cable tie snaps: the bundle sags to just over your head. Walk under it. Jump (like you have
 * been all day) and you're in it. Tell: the bundle hangs there, and it crackles as it drops.
 * JSON: x, y = the first tile it spans (in the row you stand in).
 */
export class Wires extends Trap {
  private readonly bundle: Phaser.GameObjects.Container
  private readonly left: number
  private readonly ground: number
  private sagged = false

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const W = TRAPS.wires
    const width = this.param(W, 'width') * TILE
    this.left = def.x * TILE
    this.ground = (def.y + 1) * TILE
    // Two poles, and the bundle between them: a few cables and a junction box nobody owns.
    for (const px of [this.left - 4, this.left + width + 2]) this.scene.add.rectangle(px, this.ground, 4, this.param(W, 'highPx') + 30, 0x6b6f7a).setOrigin(0.5, 1)
    this.bundle = this.scene.add.container(this.left, this.ground - this.param(W, 'highPx'))
    for (let i = 0; i < 4; i++) this.bundle.add(this.scene.add.rectangle(0, i * 3, width, 2, [0xa3a8b5, 0x7d8290, 0xc08f62, 0x8f95a3][i]).setOrigin(0, 0))
    this.bundle.add(this.scene.add.rectangle(width * 0.6, 4, 10, 8, 0xb9bdc8).setOrigin(0.5, 0))
  }

  update(): void {
    if (this.sagged) return
    const W = TRAPS.wires
    const body = this.player.body
    const dx = this.left - body.right
    // It snaps on someone walking up, not on someone mid-jump from the last trap (that'd be unbeatable).
    if (dx > this.param(W, 'rangePx') || !body.blocked.down) return
    if (dx < 0) return void (this.sagged = true) // you're already under or past it: it holds
    this.sagged = true
    this.ctx.triggered()
    play('drop')
    const lowPx = this.param(W, 'lowPx')
    const sagMs = this.param(W, 'sagMs')
    this.say(this.left + TILE, this.ground - this.param(W, 'highPx') - 8, 'bzzt', '#ffe66d')
    this.scene.tweens.add({ targets: this.bundle, y: this.ground - lowPx - 10, duration: sagMs, ease: 'Bounce.easeOut' })
    // The live part arrives on the scene clock (rule 17): from just over your head up 10 px.
    this.scene.time.delayedCall(sagMs, () => {
      const width = this.param(W, 'width') * TILE
      const z = this.scene.add.zone(this.left + width / 2, this.ground - lowPx - 5, width, 10)
      this.scene.physics.add.existing(z, true)
      this.scene.physics.add.overlap(this.player, z, () => this.ctx.crash('wires'))
    })
  }
}
