import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/** Gaps between rocks, as multiples of rockMs: uneven, so you can't jump on a beat. */
const RHYTHM = [1, 0.75, 1.2, 0.8, 1.1, 0.7]

/**
 * पहिरो (landslide): every highway out of the valley has a stretch signed "landslide prone area", and
 * after a monsoon it means it. Past the sign, pebbles first, then rocks come down the slope and roll
 * along the road at you, on an uneven beat, until you're past where they fall. Jump each one.
 * JSON: x, y = the sign's tile (the row you stand in); rocks come down `width` tiles further on. Trigger
 * where the pebbles start.
 */
export class Landslide extends Trap {
  /** Read by the test bot (docs/testing.md): the rocks rolling. */
  readonly movers: Phaser.GameObjects.Text[] = []
  private readonly fallX: number
  private readonly ground: number

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const L = TRAPS.landslide
    this.ground = (def.y + 1) * TILE
    this.fallX = (def.x + this.param(L, 'width') + 0.5) * TILE
    const sx = (def.x + 0.5) * TILE
    this.scene.add.rectangle(sx, this.ground, 3, 34, 0x5a4630).setOrigin(0.5, 1)
    this.scene.add
      .text(sx, this.ground - 32, '⚠ पहिरो जाने क्षेत्र\nlandslide zone', { fontFamily: 'sans-serif', fontSize: '10px', fontStyle: 'bold', color: '#1d1d1d', backgroundColor: '#f2c53d', padding: { x: 4, y: 2 }, align: 'center' })
      .setOrigin(0.5, 1)
    // The scar on the hillside where it comes down.
    this.scene.add.triangle(this.fallX, this.ground, 0, 0, 60, 0, 30, -120, 0x8a6a4a, 0.7).setOrigin(0.5, 1)

    this.onTrigger(() => {
      play('ping')
      this.say(this.fallX, this.ground - 130, 'krrr… 🪨', '#e6d3b0')
      const rockMs = this.param(L, 'rockMs')
      let n = 0
      const next = () => {
        if (this.player.x > this.fallX) return // past it: they fall behind you now
        if (this.fallX - this.player.x > this.param(L, 'minPx')) this.drop() // not right on top of you: no rock you couldn't see coming
        this.scene.time.delayedCall(rockMs * RHYTHM[n++ % RHYTHM.length], next)
      }
      this.scene.time.delayedCall(this.param(L, 'warnMs'), next)
    })
  }

  private drop(): void {
    const rock = this.scene.add.text(this.fallX, this.ground - 13, '🪨', { fontSize: '22px' }).setOrigin(0.5) // centred: it spins about its middle
    this.scene.physics.add.existing(rock)
    ;(rock.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setSize(18, 18).setOffset(4, 6).setVelocityX(-this.param(TRAPS.landslide, 'speed'))
    this.scene.tweens.add({ targets: rock, angle: -360, duration: 700, repeat: -1 }) // rolling (the picture; the body slides)
    this.scene.physics.add.overlap(this.player, rock, () => this.ctx.crash('landslide'))
    this.movers.push(rock)
  }

  update(): void {
    const gone = this.fallX - this.param(TRAPS.landslide, 'rangePx')
    for (const r of this.movers) if (r.active && r.x < gone) r.destroy()
  }
}
