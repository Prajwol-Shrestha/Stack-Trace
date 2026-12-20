import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { brickFill, dropRoad, fakeRoad, Trap, type FakeRoad, type TrapContext } from './Trap'

/**
 * Monsoon puddle: muddy water flush with the road. It's a pothole. In Kathmandu it is always a pothole.
 * Tell: rain rings on the water and someone's chappal floating in it. Jump it.
 * Variants (params, one per placement; the slot picks per run):
 * - shallow: it really is shallow. No chappal, and the road shows through. Walk through it; the slot
 *   puts rebar right where a pothole jump lands.
 * - splash: a bike horns, then blasts through it as you arrive. The spray kills. Wait, then jump.
 * - spread: a tile narrower than usual, until the rain picks up and the far edge goes. Jump from the edge.
 * JSON: x, y = first tile of the water, on the road row. Leave those cells (and everything under) empty,
 * except for `shallow`, which sits on real road.
 */
export class Puddle extends Trap {
  /** Read by the test bot: wait at holdX while hold is set. */
  hold = false
  holdX = 0
  private readonly left: number
  private readonly top: number
  private readonly width: number
  private readonly splash: boolean
  private readonly far?: FakeRoad
  private spray?: Phaser.GameObjects.Zone
  private done: boolean

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const P = TRAPS.puddle
    const shallow = this.param(P, 'shallow') === 1
    const spread = this.param(P, 'spread') === 1
    this.splash = this.param(P, 'splash') === 1
    this.done = !this.splash && !spread
    this.width = this.param(P, 'width')
    this.left = def.x * TILE
    this.top = def.y * TILE
    this.holdX = this.left - 6
    const water = spread ? this.width - 1 : this.width

    if (!shallow) brickFill(this.scene, def.x, def.y, water) // it looks like it has a bottom (picture only; the hole is real)
    for (let i = 0; i < water; i++) this.scene.add.image(this.left + i * TILE, this.top, 'water').setOrigin(0).setAlpha(shallow ? 0.55 : 1)
    if (spread) this.far = fakeRoad(this.scene, this.player, def.x + water, def.y, 1, 'road')

    if (!shallow) {
      const chappal = this.scene.add.text(this.left + (water / 2) * TILE, this.top + 6, '🩴', { fontSize: '12px' }).setOrigin(0.5)
      this.scene.tweens.add({ targets: chappal, y: this.top + 8, angle: 8, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
      // Under the surface: you went in. (Before the pit's own crash, so the message fits.)
      const under = this.scene.add.zone(this.left + (this.width / 2) * TILE, this.top + TILE * 1.5, this.width * TILE, TILE)
      this.scene.physics.add.existing(under, true)
      this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash(spread ? 'puddleSpread' : 'puddle'))
    }
    this.rain(water, spread ? 120 : 260)

    if (this.splash) {
      // The spray: everything over the water, up to the height of a jump. Off until the bike hits it.
      this.spray = this.scene.add.zone(this.left + (this.width / 2) * TILE, this.top - TILE * 1.5, this.width * TILE, TILE * 3)
      this.scene.physics.add.existing(this.spray, true)
      ;(this.spray.body as Phaser.Physics.Arcade.StaticBody).enable = false
      this.scene.physics.add.overlap(this.player, this.spray, () => this.ctx.crash('splash'))
    }
  }

  /** Rain rings on the water: purely visual, so Math.random is fine (rule 16). */
  private rain(tiles: number, every: number): Phaser.Time.TimerEvent {
    return this.scene.time.addEvent({
      delay: every,
      loop: true,
      callback: () => {
        const ring = this.scene.add.ellipse(this.left + (0.3 + Math.random() * (tiles - 0.6)) * TILE, this.top + 4, 4, 2).setStrokeStyle(1, 0xdfe6f2, 0.8)
        this.scene.tweens.add({ targets: ring, scaleX: 3, scaleY: 3, alpha: 0, duration: 600, onComplete: () => ring.destroy() })
      },
    })
  }

  update(): void {
    if (this.done) return
    const P = TRAPS.puddle
    const body = this.player.body
    const dx = this.left - body.right
    // Goes off on someone walking up, never on someone landing next to it from the last trap.
    if (dx > this.param(P, 'rangePx') || !body.blocked.down) return
    this.done = true
    if (dx < this.param(P, 'minPx')) return
    this.ctx.triggered()
    if (this.far) return this.widen()
    this.bike()
  }

  private widen(): void {
    const far = this.far!
    this.say(this.left + TILE, this.top - 40, 'the rain gets heavier…', '#cfe6ee')
    this.rain(this.width, 60)
    // Rule 17: the floor goes on the scene clock.
    this.scene.time.delayedCall(this.param(TRAPS.puddle, 'spreadMs'), () => {
      dropRoad(this.scene, far)
      const w = this.scene.add.image(this.left + (this.width - 1) * TILE, this.top, 'water').setOrigin(0).setAlpha(0)
      this.scene.tweens.add({ targets: w, alpha: 1, duration: 200 })
    })
  }

  private bike(): void {
    const P = TRAPS.puddle
    const warn = this.param(P, 'splashWarnMs')
    const spray = this.spray!
    this.hold = true
    play('horn')
    // The bike comes the other way, on the far lane: you never touch it, only its spray.
    const startX = this.left + this.width * TILE + 260
    const bike = this.scene.add.container(startX, this.top).setDepth(-1)
    const g = this.scene.add.graphics()
    g.fillStyle(0x1a1a22).fillCircle(-12, -6, 6).fillCircle(12, -6, 6) // wheels
    g.fillStyle(0xcf4b3c).fillRect(-12, -16, 24, 7) // tank and seat
    g.fillStyle(0x2f2f38).fillRect(-2, -30, 8, 15) // rider
    g.fillStyle(0xf2c53d).fillCircle(2, -34, 5) // helmet (yellow, unbuckled)
    bike.add(g)
    this.say(0, -48, 'peep peep!', '#ffcf73', bike)
    const center = this.left + (this.width / 2) * TILE
    this.scene.tweens.add({ targets: bike, x: center, duration: warn, ease: 'Linear' })
    this.scene.time.delayedCall(warn, () => {
      ;(spray.body as Phaser.Physics.Arcade.StaticBody).enable = true
      play('drop')
      for (let i = 0; i < 14; i++) {
        const drop = this.scene.add.ellipse(center + (i - 7) * 7, this.top - 4, 6, 9, 0x8fb4d9, 0.9)
        this.scene.tweens.add({ targets: drop, y: this.top - 40 - (i % 4) * 14, x: `+=${(i - 7) * 4}`, alpha: 0, duration: this.param(P, 'splashMs'), ease: 'Quad.easeOut', onComplete: () => drop.destroy() })
      }
      this.scene.tweens.add({ targets: bike, x: center - 900, duration: 2600, onComplete: () => bike.destroy() })
    })
    this.scene.time.delayedCall(warn + this.param(P, 'splashMs'), () => {
      ;(spray.body as Phaser.Physics.Arcade.StaticBody).enable = false
      this.hold = false
    })
  }
}
