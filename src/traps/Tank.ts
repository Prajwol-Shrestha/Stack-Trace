import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { settings } from '../systems/settings'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Water tank: a black plastic rooftop tank sits on a slab jutting out over the road, held on with
 * wire since forever. Run up and the wire goes: it's timed to land on someone running flat out,
 * and when it hits the road it splits and 1000 L floods the road ahead (it's downhill). Ran past it,
 * hopped over it, jumped it: you're in the water. Stop when it creaks, let it drain, jump the tank.
 * Tell: it wobbles, then creaks.
 * Twist (params.fixed = 1, some days): "FIXED ✓", taped, and it doesn't wobble any more. Run under it
 * and nothing happens. Stand still near it (Monday's answer) and it goes, and the flood runs back
 * down the road at you (they fixed the slope too). Don't stop.
 * JSON: x, y = the tile it lands in (standing on the road row below).
 */
export class Tank extends Trap {
  private readonly tank: Phaser.GameObjects.Container
  private readonly cx: number
  private readonly ground: number
  /** Public for the playtest bot: dropping, and down in the road. */
  dropped = false
  landed = false
  flooding = false
  private falling?: Phaser.GameObjects.Zone
  private armed = false // only drops on someone coming from the left (not on a respawn past it)
  /** Public for the playtest bot: the "FIXED ✓" twist. */
  readonly fixed: boolean
  private stillMs = 0

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    this.cx = (def.x + 0.5) * TILE
    this.ground = (def.y + 1) * TILE
    const up = this.param(TRAPS.tank, 'upPx')
    this.fixed = this.param(TRAPS.tank, 'fixed') === 1
    // The slab it sits on, and the wire that's been holding it since 2011.
    this.scene.add.rectangle(this.cx - TILE, this.ground - up, TILE * 2.2, 6, 0x8f8a80).setOrigin(0, 0)
    this.scene.add.line(0, 0, this.cx + 10, this.ground - up, this.cx + 26, this.ground - up - 40, 0x9aa0b4).setOrigin(0)
    this.tank = this.scene.add.container(this.cx, this.ground - up)
    this.tank.add(this.scene.add.rectangle(0, 0, 24, 30, 0x1d1f26).setOrigin(0.5, 1).setStrokeStyle(1, 0x3a3f4c))
    this.tank.add(this.scene.add.rectangle(0, -30, 14, 4, 0x2a2d36).setOrigin(0.5, 1))
    this.tank.add(this.scene.add.rectangle(-6, -18, 3, 10, 0x3a3f4c).setOrigin(0.5, 1)) // a highlight: it's a cylinder
    if (!this.fixed) {
      this.scene.tweens.add({ targets: this.tank, angle: 3, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
      return
    }
    // Fixed: three more wires, a lot of tape, and a sign. It doesn't move at all now. Suspicious.
    for (const dx of [-14, -4, 18]) this.scene.add.line(0, 0, this.cx + dx, this.ground - up, this.cx + dx + 6, this.ground - up - 44, 0x9aa0b4).setOrigin(0)
    this.tank.add(this.scene.add.rectangle(0, -14, 26, 5, 0xc8b88a).setOrigin(0.5)) // the tape
    this.scene.add.text(this.cx - TILE, this.ground - up + 8, 'FIXED ✓', { fontFamily: 'monospace', fontSize: '9px', fontStyle: 'bold', color: '#7dff9a', backgroundColor: '#0d0c1acc', padding: { x: 2, y: 1 } }).setOrigin(0.5, 0)
  }

  update(deltaMs: number): void {
    const T = TRAPS.tank
    if (this.falling) {
      // The picture follows the physics body (rule 17: the hitbox is on the physics clock).
      this.tank.y = this.falling.y + 15
      if (this.falling.y < this.ground - 15) return
      this.tank.y = this.ground
      this.falling.destroy()
      this.falling = undefined
      this.landed = true
      play('drop')
      if (settings().shake) this.scene.cameras.main.shake(90, 0.005)
      this.solid(this.cx, this.ground - 15, 24, 30) // it's in the road now: jump it
      this.flood()
      return
    }
    const fallMs = this.param(T, 'fallMs')
    const body = this.player.body
    if (body.right < this.cx - 12) this.armed = true
    if (this.dropped || !this.armed) return
    if (this.fixed) {
      // Fixed: only someone standing still near it (left of it, or under it).
      const near = body.center.x >= this.cx - this.param(T, 'fixedRangePx') && body.center.x <= this.cx + 12
      this.stillMs = near && body.velocity.x === 0 && body.blocked.down ? this.stillMs + deltaMs : 0
      if (this.stillMs < this.param(T, 'fixedStillMs')) return
    } else {
      // Let go when a runner is exactly fallMs away from being under it.
      const lead = (body.velocity.x * fallMs) / 1000
      if (body.center.x < this.cx - Math.max(lead, this.param(T, 'minLeadPx'))) return
    }
    this.dropped = true
    this.ctx.triggered()
    this.say(this.cx, this.ground - this.param(T, 'upPx') - 40, this.fixed ? 'kreeek (fixed™)' : 'kreeek', '#cfd3dc')
    this.scene.tweens.killTweensOf(this.tank)
    this.tank.setAngle(0)
    const z = this.scene.add.zone(this.cx, this.tank.y - 15, 24, 30)
    this.scene.physics.add.existing(z)
    ;(z.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setVelocityY((this.param(T, 'upPx') * 1000) / fallMs)
    this.scene.physics.add.overlap(this.player, z, () => this.ctx.crash(this.fixed ? 'tankFixed' : 'tank'))
    this.falling = z
  }

  /** The tank splits: water runs down the road to the right. Everyone ahead of it, on the ground or about to land, is in it. */
  private flood(): void {
    const T = TRAPS.tank
    const len = this.param(T, 'floodPx')
    const h = this.param(T, 'floodHeightPx')
    this.flooding = true
    this.say(this.cx + (this.fixed ? -40 : 40), this.ground - 50, this.fixed ? '← 💦 1000 L (they fixed the slope too)' : '💦 1000 L →', '#7fd1ff')
    // Fixed: the slope was "fixed" too. The water runs left, back down the road you came on.
    const water = this.scene.add.rectangle(this.cx, this.ground, 1, h, 0x4aa8e8, 0.8).setOrigin(this.fixed ? 1 : 0, 1).setDepth(5)
    this.scene.tweens.add({ targets: water, width: len, duration: 140, ease: 'Quad.easeOut' })
    // The hitbox is on the scene clock (rule 17): all of it at once, for floodMs.
    const z = this.scene.add.zone(this.cx + (this.fixed ? -len / 2 : len / 2), this.ground - h / 2, len, h)
    this.scene.physics.add.existing(z, true)
    this.scene.physics.add.overlap(this.player, z, () => this.ctx.crash(this.fixed ? 'tankFixed' : 'tank'))
    this.scene.time.delayedCall(this.param(T, 'floodMs'), () => {
      z.destroy()
      this.flooding = false
      this.scene.tweens.add({ targets: water, alpha: 0, duration: 300, onComplete: () => water.destroy() })
    })
  }
}
