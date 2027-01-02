import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Wires: the bundle of ISP cables strung pole to pole, with nobody's name on any of them. Walk up
 * and a cable tie snaps: the bundle sags to just over your head. Walk under it. Jump (like you have
 * been all day) and you're in it. Tell: the bundle hangs there, and it crackles as it drops.
 * Twist (params.drop = 1, some days): it's already sagging at head height, sparking. Walk up and the
 * other tie goes: the whole bundle drops onto the road. Walk under it (Monday's answer) and you're in it. Jump it.
 * Variant (params.coil = -1 / 1, picked per run): it hangs high and stays there, but one tie snaps and
 * that end's loose cable lands on the road under the first (-1) or last (1) tile. Hop the end (a short
 * hop: there may be a pit right after); walk under the rest. Tell: "SNAP" and the end falling. Overrides the day's drop twist.
 * Variant (params.kite = 1, Dashain): a cut kite's string, draped over the same poles. Manja is coated in
 * ground glass; it hangs at head height, then "chet!" (someone's kite got cut) and it drops onto the road.
 * It behaves like the drop twist: let it land, then jump it.
 * JSON: x, y = the first tile it spans (in the row you stand in).
 */
export class Wires extends Trap {
  private readonly bundle: Phaser.GameObjects.Container
  private readonly left: number
  private readonly ground: number
  private sagged = false
  /** Public for the playtest bot: the drop twist, and the bundle down on the road. */
  readonly drop: boolean
  down = false
  /** Read by the bot: the loose end on the road, hop it from here (px): a short hop, there may be a pit after. */
  jumpAt?: number
  readonly hop = true
  private readonly coil: number
  private readonly width: number
  private readonly kite: boolean

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const W = TRAPS.wires
    const width = this.param(W, 'width') * TILE
    this.width = width
    this.left = def.x * TILE
    this.ground = (def.y + 1) * TILE
    const high = this.param(W, 'highPx')
    this.coil = Math.sign(this.param(W, 'coil'))
    this.kite = this.param(W, 'kite') === 1
    this.drop = (this.param(W, 'drop') === 1 || this.kite) && !this.coil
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
    if (this.kite) {
      // One thin pink string with a torn kite caught in it, sagging already.
      const g = this.scene.add.graphics()
      const pts = Array.from({ length: 13 }, (_, k) => new Phaser.Math.Vector2((k / 12) * width, 8 * Math.sin((k / 12) * Math.PI)))
      g.lineStyle(4, 0xffffff, 0.25).strokePoints(pts)
      g.lineStyle(1.5, 0xff5fa2).strokePoints(pts)
      this.bundle.add(g)
      this.bundle.add(this.scene.add.text(width * 0.6, 4, '🪁', { fontSize: '16px' }).setOrigin(0.5, 0).setAngle(160))
      this.bundle.y = this.ground - this.param(W, 'lowPx') - 10
      return
    }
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
    this.scene.tweens.add({ targets: spark, alpha: { from: 1, to: 0 }, scale: { from: 1.3, to: 0.6 }, duration: 260, repeat: -1, repeatDelay: this.drop ? 250 : 900 })
    if (!this.drop) return
    // The twist: one tie already gone. It hangs at head height, sparking a lot more. (Live only once
    // it's on the road: a jump from the last trap coming down into it would be unbeatable.)
    this.bundle.y = this.ground - this.param(W, 'lowPx') - 10
  }

  private liveZone(cy: number, h: number, inset: number): void {
    const width = this.param(TRAPS.wires, 'width') * TILE
    const z = this.scene.add.zone(this.left + width / 2, cy, width - 2 * inset, h)
    this.scene.physics.add.existing(z, true)
    this.scene.physics.add.overlap(this.player, z, () => this.ctx.crash(this.kite ? 'manja' : this.drop ? 'wiresDown' : 'wires'))
  }

  update(): void {
    if (this.sagged) return
    if (this.coil) return this.coilUpdate()
    const W = TRAPS.wires
    const body = this.player.body
    const dx = this.left - body.right
    // It snaps on someone walking up, not on someone mid-jump from the last trap (that'd be unbeatable).
    if (dx > this.param(W, this.drop ? 'dropRangePx' : 'rangePx') || !body.blocked.down) return
    // You're already under or past it (or, the drop twist, too close to see it land and jump): it holds.
    if (dx < (this.drop ? this.param(W, 'dropMinPx') : 0)) return void (this.sagged = true)
    this.sagged = true
    this.ctx.triggered()
    play('drop')
    const sagMs = this.param(W, 'sagMs')
    if (this.drop) {
      this.say(this.left + TILE, this.ground - 70, this.kite ? 'chet! 🪁' : 'bzzt… SNAP', this.kite ? '#ff9ac6' : '#ffe66d')
      this.scene.tweens.add({ targets: this.bundle, y: this.ground - 18, duration: sagMs, ease: 'Bounce.easeOut' })
      // Rule 17: the hitbox moves on the scene clock, the picture on the tween.
      this.scene.time.delayedCall(sagMs, () => {
        this.down = true
        const h = this.param(W, 'downPx')
        this.liveZone(this.ground - h / 2, h, this.param(W, 'downInsetPx'))
      })
      return
    }
    const lowPx = this.param(W, 'lowPx')
    this.say(this.left + TILE, this.ground - this.param(W, 'highPx') - 8, 'bzzt', '#ffe66d')
    this.scene.tweens.add({ targets: this.bundle, y: this.ground - lowPx - 10, duration: sagMs, ease: 'Bounce.easeOut' })
    // The live part arrives on the scene clock (rule 17): from just over your head up 10 px.
    this.scene.time.delayedCall(sagMs, () => this.liveZone(this.ground - lowPx - 5, 10, 0))
  }

  /** The loose end's spot on the road: under the first or the last tile of the span (inside its own spot). */
  private get coilX(): number {
    return this.coil < 0 ? this.left : this.left + this.width - TILE
  }

  private coilUpdate(): void {
    const W = TRAPS.wires
    const body = this.player.body
    const dx = this.coilX - body.right
    if (dx > this.param(W, 'coilRangePx') || !body.blocked.down) return
    this.sagged = true
    if (dx < this.param(W, 'coilMinPx')) return // too close to see it land: it holds
    this.ctx.triggered()
    play('drop')
    const poleX = this.coil < 0 ? this.left - 5 : this.left + this.width + 5
    const topY = this.ground - this.param(W, 'highPx') - 22
    this.say(poleX, topY - 8, 'bzzt… SNAP', '#ffe66d')
    // The loose end: a cable from the crossarm, its end swinging down onto the road.
    const g = this.scene.add.graphics()
    const end = { x: poleX, y: topY }
    const to = { x: this.coilX + TILE / 2, y: this.ground - 4 }
    const draw = () => {
      g.clear()
      g.lineStyle(6, 0xffe66d, 0.35).lineBetween(poleX, topY, end.x, end.y)
      g.lineStyle(3, 0x1a1a22).lineBetween(poleX, topY, end.x, end.y)
      if (end.y > this.ground - 12) g.lineStyle(3, 0x1a1a22).strokeEllipse(to.x, this.ground - 4, TILE - 4, 6) // coiled on the road
    }
    const fall = this.param(W, 'coilFallMs')
    this.scene.tweens.add({ targets: end, x: to.x, y: to.y, duration: fall, ease: 'Quad.easeIn', onUpdate: draw, onComplete: draw })
    const spark = this.scene.add.text(to.x, this.ground - 6, '✦', { fontSize: '12px', color: '#ffe66d' }).setOrigin(0.5).setAlpha(0)
    // Rule 17: the live end lands on the scene clock.
    this.scene.time.delayedCall(fall, () => {
      spark.setAlpha(1)
      this.scene.tweens.add({ targets: spark, alpha: { from: 1, to: 0.2 }, scale: { from: 1.3, to: 0.7 }, duration: 200, yoyo: true, repeat: -1 })
      const z = this.scene.add.zone(this.coilX + TILE / 2, this.ground - 5, TILE - 8, 10)
      this.scene.physics.add.existing(z, true)
      this.scene.physics.add.overlap(this.player, z, () => this.ctx.crash('wiresCoil'))
      this.jumpAt = this.coilX + 4
    })
  }
}
