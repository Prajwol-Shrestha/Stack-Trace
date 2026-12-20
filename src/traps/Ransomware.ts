import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Auto-update: you pass the sign, the road auto-updates to v4.2.1 (published two minutes ago, new
 * maintainer), and its postinstall script starts encrypting the road behind you: a red wave, a little
 * slower than you, all the way to the patch. Stop, for a break or a creak, and it has you. Don't stop.
 * Tell: the update toast, and the red wave you can see coming.
 * JSON: x, y = where the wave starts (the row you stand in); trigger; params.lengthTiles.
 */
export class Ransomware extends Trap {
  /** Read by the test bot: no breaks while it's chasing. */
  chasing = false
  private front: number
  private readonly start: number
  private readonly end: number
  private readonly ground: number
  private readonly wave: Phaser.GameObjects.Rectangle
  private readonly edge: Phaser.GameObjects.Zone

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const R = TRAPS.ransomware
    this.start = def.x * TILE
    this.front = this.start
    this.end = (def.x + this.param(R, 'lengthTiles')) * TILE
    this.ground = (def.y + 1) * TILE
    const h = this.param(R, 'heightPx')
    // The sign at the start, the patch at the end.
    this.scene.add.text(this.start + TILE, this.ground - 52, '🔄 auto-update: ON', { fontFamily: 'monospace', fontSize: '10px', color: '#cfe6ee', backgroundColor: '#0d0c1acc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1)
    this.scene.add.text(this.end, this.ground - 52, '🛡️ v4.2.2 · patched', { fontFamily: 'monospace', fontSize: '10px', color: '#7dff9a', backgroundColor: '#0d0c1acc', padding: { x: 3, y: 1 } }).setOrigin(0.5, 1)
    this.wave = this.scene.add.rectangle(this.start, this.ground, 0, h, 0xd9453d, 0.35).setOrigin(0, 1).setDepth(4)
    // The wave's leading edge is the hitbox: everything behind it was already reached by it.
    this.edge = this.scene.add.zone(this.start, this.ground - h / 2, 14, h)
    this.scene.physics.add.existing(this.edge)
    const b = this.edge.body as Phaser.Physics.Arcade.Body
    b.setAllowGravity(false).setImmovable(true).enable = false
    this.scene.physics.add.overlap(this.player, this.edge, () => this.ctx.crash('ransomware'))

    this.onTrigger(() => {
      play('siren')
      this.say(0, -50, '✨ auto-updated to v4.2.1 (new maintainer)', '#cfe6ee', this.player)
      this.scene.time.delayedCall(700, () => this.say(0, -50, '🔒 postinstall: encrypting road… don’t stop', '#ff8b80', this.player))
      this.chasing = true
      b.enable = true
    })
  }

  update(deltaMs: number): void {
    if (!this.chasing) return
    this.front = Math.min(this.end, this.front + (this.param(TRAPS.ransomware, 'speed') * deltaMs) / 1000)
    this.wave.width = this.front - this.start
    ;(this.edge.body as Phaser.Physics.Arcade.Body).reset(this.front - 7, this.ground - this.param(TRAPS.ransomware, 'heightPx') / 2)
    if (this.front < this.end) return
    this.chasing = false
    ;(this.edge.body as Phaser.Physics.Arcade.Body).enable = false
    this.scene.tweens.add({ targets: this.wave, alpha: 0, duration: 600 })
  }
}
