import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

const LAXMI_PUJA = ['Laxmi Puja. The one night.', 'every house lit. Except the grid.', 'the diyo still work. They never needed NEA.']
const EXCUSES = ['back at 6 PM. Maybe.', 'the schedule said 4 PM. It is 2 PM.', 'inverter: 3%', 'the router died first. Of course.']

/**
 * Outage: the load-shedding schedule says 4 PM. It's 2 PM. Right before a small gap, the whole screen
 * goes black. You saw the gap a moment ago: jump where you remember it. Tell: the schedule board.
 * Variant (params.diyo = 1, Tihar): Laxmi Puja, the one night every house is lit, and the power goes anyway.
 * The diyo (oil lamps) along the road still burn through the dark, on the road and not over the gap: read the lamps.
 * JSON: x, y = the tile where it goes dark, on the road row (the gap is the stamp's, two tiles on).
 */
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)]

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
    if (!this.param(TRAPS.outage, 'diyo')) return
    // A diyo on every road tile around the gap, none over it. Above the dark (depth 20), so they're all you see.
    for (let dx = -6; dx <= 9; dx++) {
      if (dx === 2 || dx === 3) continue
      const x = (def.x + dx + 0.5) * TILE
      this.scene.add.ellipse(x, def.y * TILE - 2, 10, 4, 0xb5651d).setDepth(22)
      const flame = this.scene.add.ellipse(x, def.y * TILE - 7, 4, 7, 0xffc94d).setDepth(22)
      this.scene.tweens.add({ targets: flame, scaleY: 0.7, alpha: 0.8, duration: 160 + (dx & 3) * 40, yoyo: true, repeat: -1 })
    }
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
      .text(cam.width / 2, cam.height * 0.38, `⚡ LOAD-SHEDDING ⚡\n${pick(this.param(TRAPS.outage, 'diyo') ? LAXMI_PUJA : EXCUSES)}`, { fontSize: '18px', fontStyle: 'bold', color: '#ffcf73', align: 'center' })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(21)
    this.scene.time.delayedCall(this.param(TRAPS.outage, 'darkMs'), () => {
      dark.destroy()
      caption.destroy()
    })
  }
}
