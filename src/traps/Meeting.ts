import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Meeting Room: a glass room across the road, door open. Walk in and it locks behind you for a
 * "quick sync"; the far door opens when it's over. Jump onto the roof and across instead.
 * Tell: a calendar invite pops up as you pass its trigger.
 * JSON: x = left tile, y = the row it stands in (it's 2 tall), trigger near the slot start.
 */
export class Meeting extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const width = this.param(TRAPS.meeting, 'width')
    const left = def.x * TILE
    const right = left + width * TILE
    const top = (def.y - 1) * TILE
    const floor = (def.y + 1) * TILE
    const cx = (left + right) / 2

    const g = this.scene.add.graphics()
    g.fillStyle(0x9fd3e6, 0.22).fillRect(left, top, right - left, floor - top)
    g.fillStyle(0xcfe6ee, 1).fillRect(left - 2, top - 6, right - left + 4, 8) // roof
    g.fillStyle(0xcfe6ee, 0.7).fillRect(right - 4, top, 4, floor - top) // far door, shut
    g.fillStyle(0x6b5a4a, 1).fillRect(cx - 18, floor - 14, 36, 4) // the table
    this.scene.add.text(cx, top - 8, 'Room 2B · free', { fontFamily: 'monospace', fontSize: '11px', color: '#cfe6ee' }).setOrigin(0.5, 1)
    const near = this.scene.add.rectangle(left + 2, (top + floor) / 2, 4, floor - top, 0xcfe6ee, 0.7).setVisible(false) // door behind you

    this.solid(cx, top - 2, right - left + 4, 8) // roof: walk across it
    const farDoor = this.solid(right - 2, (top + floor) / 2, 4, floor - top)
    const nearDoor = this.solid(left + 2, (top + floor) / 2, 4, floor - top)
    const open = (door: Phaser.GameObjects.Zone) => ((door.body as Phaser.Physics.Arcade.StaticBody).enable = false)
    open(nearDoor)

    this.onTrigger(() => {
      play('ping')
      this.say(cx - left, -104, '📅 Invite: Quick sync · now · 5 min', '#cfe6ee', { x: left, y: floor })
    })

    const inside = this.scene.add.zone(cx, (top + floor) / 2 + 8, right - left - 24, floor - top - 16)
    this.scene.physics.add.existing(inside, true)
    const overlap = this.scene.physics.add.overlap(this.player, inside, () => {
      overlap.destroy()
      ;(nearDoor.body as Phaser.Physics.Arcade.StaticBody).enable = true
      near.setVisible(true)
      play('drop')
      this.say(0, -70, '🔒 Quick sync (5 min)', '#ffffff', { x: cx, y: floor })
      this.scene.time.delayedCall(this.param(TRAPS.meeting, 'lockMs'), () => {
        open(farDoor)
        g.fillStyle(0x9fd3e6, 0.22).fillRect(right - 4, top, 4, floor - top)
        this.say(0, -70, '…45 min later. Let’s take it offline.', '#ffcf73', { x: cx, y: floor })
      })
    })
  }
}
