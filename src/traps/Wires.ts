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
    const high = this.param(W, 'highPx')
    // Two concrete poles with crossarms, and the red danger sign every pole has (and everyone ignores).
    for (const px of [this.left - 5, this.left + width + 5]) {
      this.scene.add.rectangle(px, this.ground, 6, high + 34, 0x8a8d96).setOrigin(0.5, 1).setStrokeStyle(1, 0x55585f)
      this.scene.add.rectangle(px, this.ground - high - 22, 26, 3, 0x6b6f7a)
      for (const ix of [-10, 10]) this.scene.add.circle(px + ix, this.ground - high - 25, 2, 0xf2f2f2)
    }
    this.scene.add.rectangle(this.left - 5, this.ground - 96, 38, 22, 0xd9453d).setStrokeStyle(2, 0xffffff)
    this.scene.add.text(this.left - 5, this.ground - 96, 'खतरा⚡', { fontSize: '12px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5)
    // The bundle: ISP cables, each a little slack, outlined so it reads on the night days too.
    this.bundle = this.scene.add.container(this.left, this.ground - high)
    const g = this.scene.add.graphics()
    const colors = [0x1a1a22, 0x3b6fd9, 0xe0a030, 0x2f2f38, 0xcf4b3c]
    const cable = (i: number) => Array.from({ length: 13 }, (_, k) => new Phaser.Math.Vector2((k / 12) * width, i * 2.6 + (4 + i) * Math.sin((k / 12) * Math.PI)))
    colors.forEach((_, i) => g.lineStyle(7, 0xffe66d, 0.35).strokePoints(cable(i)))
    colors.forEach((c, i) => g.lineStyle(3, c).strokePoints(cable(i)))
    g.lineStyle(3, 0x1a1a22).strokeCircle(width * 0.25, 16, 6) // the coil of spare cable. Every bundle has one.
    this.bundle.add(g)
    this.bundle.add(this.scene.add.rectangle(width * 0.65, 2, 14, 11, 0xb9bdc8).setOrigin(0.5, 0).setStrokeStyle(1, 0x55585f))
    const led = this.scene.add.circle(width * 0.65 + 4, 6, 1.5, 0x5cff7a)
    const spark = this.scene.add.text(width * 0.65 - 10, -6, '✦', { fontSize: '12px', color: '#ffe66d' }).setOrigin(0.5)
    this.bundle.add([led, spark])
    // Live, and it wants you to know: a blinking LED and the odd spark (picture only).
    this.scene.tweens.add({ targets: led, alpha: 0.2, duration: 400, yoyo: true, repeat: -1 })
    this.scene.tweens.add({ targets: spark, alpha: { from: 1, to: 0 }, scale: { from: 1.3, to: 0.6 }, duration: 260, repeat: -1, repeatDelay: 900 })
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
