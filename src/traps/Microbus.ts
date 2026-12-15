import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Microbus: parked, then pulls out without looking once you pass its trigger.
 * Tell: it shakes, honks "Pom pom!" and the conductor shouts "Khali cha!" ("there's space!")
 * for TRAPS.microbus.warnMs before it moves. There isn't space. Jump it.
 * JSON: x, y = front tile it stands in (resting on the tile below); trigger; params.direction -1 left / 1 right.
 */
export class Microbus extends Trap {
  private readonly bus: Phaser.Physics.Arcade.Image
  private driving = false

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const dir = this.param(TRAPS.microbus, 'direction') < 0 ? -1 : 1
    const speed = this.param(TRAPS.microbus, 'speed')
    const warnMs = this.param(TRAPS.microbus, 'warnMs')

    const bottom = (def.y + 1) * TILE
    const cx = def.x * TILE + (dir < 0 ? 56 : TILE - 56) // front edge on tile x
    this.bus = this.scene.physics.add.image(cx, bottom, 'bus').setOrigin(0.5, 1).setFlipX(dir > 0)
    this.bus.setImmovable(true)
    const body = this.bus.body as Phaser.Physics.Arcade.Body
    body.setAllowGravity(false)
    body.setSize(96, 38).setOffset(8, 14) // forgiving: the wheels and roof edge don't count
    this.scene.physics.add.overlap(this.player, this.bus, () => this.ctx.crash('microbus'))

    this.onTrigger(() => {
      const front = cx + dir * 56
      play('horn')
      // Bubbles ride with the bus (offsets from its origin: bottom centre).
      this.say(front - cx, -62, 'Pom pom!', '#ffcf73', this.bus)
      this.say(-dir * 30, -92, 'Khali cha! (there’s space!)', '#ffffff', this.bus)
      this.scene.tweens.add({ targets: this.bus, y: bottom - 2, duration: 50, yoyo: true, repeat: Math.floor(warnMs / 100) })
      this.scene.time.delayedCall(warnMs, () => {
        this.driving = true
        body.setVelocityX(dir * speed)
      })
    })
  }

  update(): void {
    // Off the edge of the world: gone, until the next respawn rebuilds it.
    if (this.driving && this.bus.active && (this.bus.x < -200 || this.bus.x > this.scene.physics.world.bounds.right + 200)) {
      this.bus.destroy()
    }
  }
}
