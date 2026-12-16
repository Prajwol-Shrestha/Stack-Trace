import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, dropRoad, fakeRoad, type TrapContext } from './Trap'

/**
 * Ticket: the finish. The real one, as far as anyone can tell: same DEPLOYED banner, same jingle.
 * Then PM has "one small thing": the road under it drops and it turns into a ticket. The real
 * finish is further on. Tell: the asterisk ("*terms apply"), and the road keeps going past it.
 * JSON: x, y = first tile of the 3-tile pit, on the road row (cells empty, pit below).
 */
export class Ticket extends Trap {
  private fired = false
  private readonly flagX: number
  private readonly dropRoad: () => void

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const width = 3
    this.flagX = (def.x + width / 2) * TILE
    const road = fakeRoad(this.scene, this.player, def.x, def.y, width, 'road')
    const flag = this.scene.add.image(this.flagX, def.y * TILE, 'finish').setOrigin(0.5, 1)
    const star = this.scene.add.text(this.flagX + 34, def.y * TILE - 66, '*', { fontFamily: 'monospace', fontSize: '12px', color: '#ffffff' }).setAlpha(0.6)
    road.parts.push(flag, star)
    this.dropRoad = () => {
      dropRoad(this.scene, road)
      this.say(this.flagX, def.y * TILE - 90, '🎫 TICKET-4128: "one small thing"', '#ffd166')
    }
    const under = this.scene.add.zone(this.flagX, def.y * TILE + TILE * 1.5, width * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('ticket'))
  }


  update(): void {
    if (this.fired || this.player.body.right < this.def.x * TILE + TILE / 2) return
    this.fired = true
    this.ctx.triggered()
    play('checkpoint')
    this.say(this.flagX, this.def.y * TILE - 90, '✓ DONE! 🎉', '#9be3b1')
    // The road goes on the scene clock (rule 17), a beat after the jingle: long enough to believe it.
    this.scene.time.delayedCall(this.param(TRAPS.ticket, 'delayMs'), this.dropRoad)
  }
}
