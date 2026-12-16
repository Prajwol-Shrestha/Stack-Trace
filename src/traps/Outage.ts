import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

const EXCUSES = ['back at 6 PM. Maybe.', 'the schedule said 4 PM. It is 2 PM.', 'inverter: 3%', 'the router died first. Of course.']

/**
 * Outage: the load-shedding schedule says 4 PM. It's 2 PM. Right before a small gap, the whole screen
 * goes black. You saw the gap a moment ago: jump where you remember it. Tell: the schedule board.
 * JSON: x, y = the tile where it goes dark, on the road row (the gap is the stamp's, two tiles on).
 */
export class Outage extends Trap {
  private fired = false
  private armed = false // only for someone coming from the left: never on a respawn past it

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    // The NEA schedule board, stuck to a pole: the tell.
    this.scene.add
      .text((def.x - 1) * TILE, def.y * TILE - 70, '⚡ LOAD-SHEDDING\n   today: 4–6 PM', { fontFamily: 'monospace', fontSize: '9px', fontStyle: 'bold', color: '#ffcf73', backgroundColor: '#1a1626', padding: { x: 3, y: 2 } })
      .setOrigin(0.5, 1)
    this.scene.add.rectangle((def.x - 1) * TILE, def.y * TILE, 3, 70, 0x6b6f7a).setOrigin(0.5, 1)
    this.pitCause(def.x + 2, def.y, 2, 'outage')
  }

  update(): void {
    if (this.player.body.right < this.def.x * TILE) return void (this.armed = true)
    if (this.fired || !this.armed) return
    this.fired = true
    this.ctx.triggered()
    play('powerCut')
    const cam = this.scene.cameras.main
    const dark = this.scene.add.rectangle(0, 0, cam.width, cam.height, 0x000000).setOrigin(0).setScrollFactor(0).setDepth(20)
    const caption = this.scene.add
      .text(cam.width / 2, cam.height * 0.38, `⚡ LOAD-SHEDDING ⚡\n${EXCUSES[Math.floor(Math.random() * EXCUSES.length)]}`, { fontSize: '18px', fontStyle: 'bold', color: '#ffcf73', align: 'center' })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(21)
    this.scene.time.delayedCall(this.param(TRAPS.outage, 'darkMs'), () => {
      dark.destroy()
      caption.destroy()
    })
  }
}
