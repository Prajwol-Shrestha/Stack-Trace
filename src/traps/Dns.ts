import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

const RESOLVING = ['resolving prod.button…', 'DNS_PROBE_FINISHED_NXDOMAIN', 'TTL: 300 s. Waiting.', 'flushed cache. Still no.']

/**
 * It's DNS: the last gate before the finish is still resolving. It always is. Wait it out
 * (harmless, it's the time), then: "it was DNS".
 * JSON: x, y = bottom tile of the gate (3 tall, standing on the tile below); trigger a little before it.
 */
export class Dns extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const cx = (def.x + 0.5) * TILE
    const ground = (def.y + 1) * TILE
    const gate = this.scene.add.rectangle(cx, ground, 12, 3 * TILE, 0x7fd1ff, 0.6).setOrigin(0.5, 1)
    const label = this.scene.add
      .text(cx, ground - 3 * TILE - 4, '🌐 resolving…', { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: '#7fd1ff', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 2 } })
      .setOrigin(0.5, 1)
      .setDepth(10)
    const wall = this.solid(cx, ground - 1.5 * TILE, 12, 3 * TILE)

    this.onTrigger(() => {
      let i = 0
      const tick = this.scene.time.addEvent({ delay: this.param(TRAPS.dns, 'gateMs') / RESOLVING.length, loop: true, callback: () => label.setText(`🌐 ${RESOLVING[i++ % RESOLVING.length]}`) })
      this.scene.time.delayedCall(this.param(TRAPS.dns, 'gateMs'), () => {
        tick.remove()
        ;(wall.body as Phaser.Physics.Arcade.StaticBody).enable = false
        gate.setVisible(false)
        play('checkpoint')
        label.setText('✓ resolved. It was DNS.').setColor('#9be3b1')
      })
    })
  }
}
