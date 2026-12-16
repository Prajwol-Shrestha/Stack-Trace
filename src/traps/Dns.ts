import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

const RESOLVING = ['resolving prod.button…', 'TTL: 300 s. Waiting.', 'flushed cache. Still no.', 'it’s not DNS', 'there’s no way it’s DNS']
const SHOTS = ['NXDOMAIN', 'SERVFAIL', 'TIMEOUT', 'REFUSED']
/** Gaps between shots, as multiples of shotMs: uneven, so you can't jump on a beat. */
const RHYTHM = [1, 0.55, 1.3, 0.5, 1.1, 0.6]

/**
 * It's DNS (the boss): the gate before the finish is "resolving", and DNS sits behind it firing
 * error codes along the road at you. Jump them until it resolves; then "it was DNS".
 * JSON: x, y = bottom tile of the gate (3 tall, standing on the tile below); trigger a little before it.
 * DNS itself sits 3 tiles past the gate.
 */
export class Dns extends Trap {
  /** Read by the test bot (docs/testing.md): the shots in flight. */
  readonly movers: Phaser.GameObjects.Text[] = []
  private readonly bossX: number

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const D = TRAPS.dns
    const cx = (def.x + 0.5) * TILE
    const ground = (def.y + 1) * TILE
    this.bossX = (def.x + 3.5) * TILE
    const gate = this.scene.add.rectangle(cx, ground, 12, 3 * TILE, 0x7fd1ff, 0.6).setOrigin(0.5, 1)
    const wall = this.solid(cx, ground - 1.5 * TILE, 12, 3 * TILE)
    const boss = this.scene.add.text(this.bossX, ground - 6, '🌐', { fontSize: '44px' }).setOrigin(0.5, 1).setDepth(10) // above Friday's dark: the boss is a tell
    const name = this.scene.add
      .text(this.bossX, ground - 58, 'DNS', { fontFamily: 'monospace', fontSize: '12px', fontStyle: 'bold', color: '#ff8b80', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 1 } })
      .setOrigin(0.5, 1)
      .setDepth(10)
    this.scene.tweens.add({ targets: [boss, name], y: '-=6', duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    const label = this.scene.add
      .text(cx, ground - 3 * TILE - 4, '🌐 resolving…', { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: '#7fd1ff', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 2 } })
      .setOrigin(0.5, 1)
      .setDepth(10)

    this.onTrigger(() => {
      const gateMs = this.param(D, 'gateMs')
      const shotMs = this.param(D, 'shotMs')
      let i = 0
      const tick = this.scene.time.addEvent({ delay: gateMs / RESOLVING.length, loop: true, callback: () => label.setText(`🌐 ${RESOLVING[i++ % RESOLVING.length]}`) })
      let n = 0
      const next = () => {
        this.shoot(ground)
        fire = this.scene.time.delayedCall(shotMs * RHYTHM[n++ % RHYTHM.length], next)
      }
      let fire = this.scene.time.delayedCall(shotMs / 2, next)
      this.scene.time.delayedCall(gateMs, () => {
        tick.remove()
        fire.remove()
        ;(wall.body as Phaser.Physics.Arcade.StaticBody).enable = false
        gate.setVisible(false)
        play('checkpoint')
        label.setText('✓ resolved. It was DNS.').setColor('#9be3b1')
        this.scene.tweens.add({ targets: [boss, name], alpha: 0, duration: 600 })
      })
    })
  }

  private shoot(ground: number): void {
    const shot = this.scene.add
      .text(this.bossX - 20, ground, SHOTS[Math.floor(Math.random() * SHOTS.length)], { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#ffffff', backgroundColor: '#c0392b', padding: { x: 3, y: 2 } })
      .setOrigin(0.5, 1)
      .setDepth(10)
    this.scene.physics.add.existing(shot)
    const body = shot.body as Phaser.Physics.Arcade.Body
    // A small hitbox in the shot's middle: forgiving, the label is wider than what hurts.
    body.setAllowGravity(false).setSize(16, 12).setOffset(shot.width / 2 - 8, shot.height - 12).setVelocityX(-this.param(TRAPS.dns, 'shotSpeed'))
    this.scene.physics.add.overlap(this.player, shot, () => this.ctx.crash('dns'))
    this.movers.push(shot)
  }

  update(): void {
    const gone = this.bossX - this.param(TRAPS.dns, 'shotRangePx')
    for (const s of this.movers) if (s.active && s.x < gone) s.destroy()
  }
}
