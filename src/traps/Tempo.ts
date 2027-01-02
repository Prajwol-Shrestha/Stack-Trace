import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Tempo: a safa tempo, the electric three-wheeler, comes up behind you faster than you can run,
 * horn going, and it isn't slowing down for you. It's low: hop over it as it passes.
 * Tell: "peep peep!" from behind, at the left of the screen. Beat it: jump when it reaches you.
 * JSON: x, y = the tile where you hear the horn (the row you stand in). No trigger.
 */
export class Tempo extends Trap {
  /** Read by the test bot (docs/testing.md): the tempo, once it's coming. */
  tempo?: Phaser.GameObjects.Zone
  private armed = false
  private picture?: Phaser.GameObjects.Text
  private readonly at: number
  private readonly ground: number

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    this.at = def.x * TILE
    this.ground = (def.y + 1) * TILE
  }

  update(): void {
    const T = TRAPS.tempo
    const body = this.player.body as Phaser.Physics.Arcade.Body
    if (this.tempo) {
      if (!this.tempo.active) return
      this.picture!.setPosition(this.tempo.x, this.ground + 4)
      if (this.tempo.x < body.x + this.param(T, 'gonePx')) return
      this.tempo.destroy()
      this.picture!.destroy()
      return
    }
    if (this.at - body.right > this.param(T, 'minPx') && body.blocked.down) this.armed = true
    if (!this.armed || body.right < this.at) return
    this.ctx.triggered()
    const x = this.scene.cameras.main.worldView.x - 60
    const h = this.param(T, 'heightPx')
    this.tempo = this.scene.add.zone(x, this.ground - h / 2, this.param(T, 'widthPx'), h)
    this.scene.physics.add.existing(this.tempo)
    ;(this.tempo.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setVelocityX(this.param(T, 'speed'))
    this.scene.physics.add.overlap(this.player, this.tempo, () => this.ctx.crash('tempo'))
    this.picture = this.scene.add.text(x, this.ground + 4, '🛺', { fontSize: '40px' }).setOrigin(0.5, 1).setFlipX(true)
    play('horn')
    this.say(this.scene.cameras.main.worldView.x + 90, this.ground - 70, '← peep peep! 🛺', '#ffe9a8')
  }
}
