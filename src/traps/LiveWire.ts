import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, type TrapContext } from './Trap'

/**
 * Live wire: one cable snapped off a pole and hangs from it, swinging across the road like a pendulum.
 * The live end sparks. Out at either side of the swing it's over your head; near the middle it's at
 * your knees. Go when it swings toward you (it passes overhead), and you're through before it comes back.
 * Tell: the sparking end, swinging the whole time.
 * JSON: x, y = the tile the pole stands in (resting on the road row below).
 */
export class LiveWire extends Trap {
  /** Read by the test bot: wait at holdX while hold is set. */
  hold = true
  readonly holdX: number
  private readonly pivot: { x: number; y: number }
  private readonly tip: Phaser.GameObjects.Zone
  private readonly cable: Phaser.GameObjects.Graphics
  private readonly spark: Phaser.GameObjects.Text
  private elapsed = 0 // its own clock: stops while the scene is paused (a huddle), unlike scene.time.now

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const L = TRAPS.liveWire
    const ground = (def.y + 1) * TILE
    const x = (def.x + 0.5) * TILE
    this.pivot = { x, y: ground - this.param(L, 'pivotPx') }
    this.holdX = x - this.param(L, 'waitPx')
    // The pole, its crossarm, and the danger sign nobody reads.
    this.scene.add.rectangle(x, ground, 6, this.param(L, 'pivotPx') + 30, 0x8a8d96).setOrigin(0.5, 1).setStrokeStyle(1, 0x55585f)
    this.scene.add.rectangle(x, this.pivot.y - 4, 30, 3, 0x6b6f7a)
    this.scene.add.rectangle(x, ground - 60, 30, 18, 0xd9453d).setStrokeStyle(2, 0xffffff)
    this.scene.add.text(x, ground - 60, 'खतरा⚡', { fontSize: '10px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5)
    this.cable = this.scene.add.graphics()
    this.spark = this.scene.add.text(0, 0, '✦', { fontSize: '14px', color: '#ffe66d' }).setOrigin(0.5)
    this.scene.tweens.add({ targets: this.spark, alpha: { from: 1, to: 0.3 }, scale: { from: 1.4, to: 0.8 }, duration: 120, yoyo: true, repeat: -1 })
    // The live end: a small box that follows the swing. Dynamic so it can move; nothing pushes it.
    const t = this.param(L, 'tipPx')
    this.tip = this.scene.add.zone(x, ground, t, t)
    this.scene.physics.add.existing(this.tip)
    ;(this.tip.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setImmovable(true)
    this.scene.physics.add.overlap(this.player, this.tip, () => this.ctx.crash('liveWire'))
    this.update()
  }

  /** The swing angle now, from straight down (radians; negative = toward the player, on the left). */
  private angle(): { phi: number; phase: number } {
    const L = TRAPS.liveWire
    // One clock for the picture and the hitbox, and it pauses with the game.
    const phase = ((this.elapsed / this.param(L, 'periodMs')) % 1) * Math.PI * 2
    return { phi: Phaser.Math.DegToRad(this.param(L, 'amplitudeDeg')) * Math.sin(phase), phase }
  }

  update(delta = 0): void {
    this.elapsed += delta
    const L = TRAPS.liveWire
    const { phi, phase } = this.angle()
    const len = this.param(L, 'lengthPx')
    const end = { x: this.pivot.x + len * Math.sin(phi), y: this.pivot.y + len * Math.cos(phi) }
    this.cable.clear()
    this.cable.lineStyle(6, 0xffe66d, 0.3).lineBetween(this.pivot.x, this.pivot.y, end.x, end.y)
    this.cable.lineStyle(3, 0x1a1a22).lineBetween(this.pivot.x, this.pivot.y, end.x, end.y)
    this.spark.setPosition(end.x, end.y)
    ;(this.tip.body as Phaser.Physics.Arcade.Body).reset(end.x, end.y)
    // The bot's go signal: the live end out at your side, at the top of its swing (high over you).
    // From the wait line you're past the pole before it swings back down through the middle.
    const deg = Phaser.Math.RadToDeg(phase)
    this.hold = !(deg > 245 && deg < 262)
  }
}
