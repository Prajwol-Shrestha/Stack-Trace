import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { seeded } from '../systems/random'
import { Trap, type TrapContext } from './Trap'

/**
 * Fuel queue: petrol's rationed again, and the queue of motorbikes fills the road, engines off, riders
 * pushing them along a metre at a time. Walk along the tops; it's the only way through. One rider has
 * his engine running (he's been told the tanker is here) and pulls out the moment you're on his bike.
 * Which one changes per run. Tell: the 💨 from its exhaust. Beat it: jump that one.
 * JSON: x, y = the first bike's tile, in the row they stand in. No trigger.
 */
export class Fuel extends Trap {
  private readonly left: number
  private readonly runL: number

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const F = TRAPS.fuel
    const n = this.param(F, 'bikes')
    const lo = this.param(F, 'firstRunning')
    const running = lo + Math.floor(seeded(ctx.run.seed ^ (def.x * 104729))() * (n - 1 - lo)) // never the last
    const h = this.param(F, 'heightPx')
    const ground = (def.y + 1) * TILE
    this.left = def.x * TILE
    this.runL = this.left + running * TILE
    this.scene.add.text(this.left - 6, ground - 40, '⛽ 2 L per bike · queue since 5 AM', { fontFamily: 'monospace', fontSize: '10px', color: '#ffe9a8' }).setOrigin(1, 1)
    for (let i = 0; i < n; i++) this.scene.add.text(this.left + i * TILE + TILE / 2, ground + 2, '🏍️', { fontSize: '28px' }).setOrigin(0.5, 1)
    const puff = this.scene.add.text(this.runL - 2, ground - 6, '💨', { fontSize: '14px' }).setOrigin(1, 1)
    this.scene.tweens.add({ targets: puff, alpha: 0.2, x: puff.x - 8, duration: 500, yoyo: true, repeat: -1 })
    const seg = (from: number, to: number, onTouch?: () => void) => to > from && this.solid(this.left + ((from + to) / 2) * TILE, ground - h / 2, (to - from) * TILE, h, onTouch)
    seg(0, running)
    seg(running + 1, n)
    seg(running, running + 1, () => {
      play('horn')
      this.ctx.crash('fuel')
    })
  }

  /** Read by the test bot: jump from here (onto the queue, then over the running bike). */
  get jumpAt(): number | undefined {
    const r = this.player.body.right
    if (r < this.left - 2) return this.left - 4
    if (r < this.runL) return this.runL - 2
    return undefined
  }
}
