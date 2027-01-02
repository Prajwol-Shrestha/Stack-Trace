import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * CI door: "required check: CI ❌". Nobody changed anything; you re-run it. Stand at the door and the job
 * re-runs (🟡), goes green, the door opens... and a moment later the same test flakes and it slams shut
 * again. Don't be in the doorway when it does. It reaches the sky: no jumping a required check.
 * Tell: 🟡 re-running, ✅ passing, then "(flaky?)" just before it fails. Beat it: go through on a fresh ✅.
 * JSON: x, y = the door's tile, in the row you stand in. No trigger.
 */
export class CiDoor extends Trap {
  /** Read by the test bot (docs/testing.md): wait at holdX while hold is set. */
  hold = true
  readonly holdX: number
  private state: 'red' | 'run' | 'green' = 'red'
  private openedAt = 0
  private readonly left: number
  private readonly ground: number
  private readonly door: Phaser.GameObjects.Zone
  private readonly picture: Phaser.GameObjects.Rectangle
  private readonly badge: Phaser.GameObjects.Text

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    this.left = def.x * TILE
    this.ground = (def.y + 1) * TILE
    this.holdX = this.left - 8
    this.picture = this.scene.add.rectangle(this.left + TILE / 2, this.ground, TILE, this.ground, 0x3a3f4a).setOrigin(0.5, 1).setStrokeStyle(2, 0x6b7080)
    this.badge = this.scene.add.text(this.left + TILE / 2, this.ground - 100, 'CI ❌ failing', { fontFamily: 'monospace', fontSize: '11px', color: '#ffffff', backgroundColor: '#b33a3a', padding: { x: 4, y: 2 } }).setOrigin(0.5, 1).setDepth(5)
    this.door = this.solid(this.left + TILE / 2, this.ground / 2, TILE, this.ground)
  }

  private open(): void {
    const C = TRAPS.ciDoor
    this.state = 'green'
    this.openedAt = this.scene.time.now
    ;(this.door.body as Phaser.Physics.Arcade.StaticBody).enable = false
    this.picture.setAlpha(0.15)
    this.badge.setText('CI ✅ passing').setBackgroundColor('#2e8b57')
    play('ping')
    this.scene.time.delayedCall(this.param(C, 'openMs') - this.param(C, 'warnMs'), () => this.badge.setText('CI ✅ (flaky?)'))
    this.scene.time.delayedCall(this.param(C, 'openMs'), () => this.close())
  }

  private close(): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body
    if (body.right > this.left && body.left < this.left + TILE) return this.ctx.crash('ciDoor')
    this.state = 'red'
    this.hold = true
    ;(this.door.body as Phaser.Physics.Arcade.StaticBody).enable = true
    this.picture.setAlpha(1)
    this.badge.setText('CI ❌ flaky. re-run?').setBackgroundColor('#b33a3a')
  }

  update(): void {
    const C = TRAPS.ciDoor
    if (this.state === 'green') {
      this.hold = this.openedAt + this.param(C, 'openMs') - this.scene.time.now < this.param(C, 'needMs')
      return
    }
    const body = this.player.body as Phaser.Physics.Arcade.Body
    const dx = this.left - body.right
    if (this.state !== 'red' || dx > this.param(C, 'rangePx') || dx < -TILE || !body.blocked.down) return
    this.state = 'run'
    this.ctx.triggered()
    this.badge.setText('CI 🟡 re-running…').setBackgroundColor('#b38a1a')
    this.scene.time.delayedCall(this.param(C, 'rerunMs'), () => this.open())
  }
}
