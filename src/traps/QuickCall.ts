import { TILE, TRAPS } from '../config'
import { emit } from '../game/events'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

const ASKS = ['Sir, quick call? 5 min only 🙏', 'hello? can you hear me? quick one', 'are you free? small doubt only', 'sir, client is asking, 2 min call?']

/**
 * Quick call: "PM is typing…" over a small gap. The moment you jump, the call screen fills the middle of
 * the screen (the game keeps running underneath). Keep holding right and you land. Tell: "PM is typing…".
 * JSON: x, y = first tile of the 2-tile gap, on the road row.
 */
export class QuickCall extends Trap {
  private fired = false

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    this.say((def.x - 1) * TILE, def.y * TILE - 50, 'PM is typing…', '#cfd3dc')
    this.pitCause(def.x, def.y, 2, 'quickCall')
  }

  update(): void {
    const b = this.player.body
    // The first jump within a few tiles of the gap.
    if (this.fired || b.blocked.down || b.velocity.y >= 0 || b.right < (this.def.x - 3) * TILE || b.left > (this.def.x + 2) * TILE) return
    this.fired = true
    this.ctx.triggered()
    play('ping')
    emit(this.scene.game, 'interrupt', { kind: 'quickCall', text: ASKS[Math.floor(Math.random() * ASKS.length)], costMs: this.param(TRAPS.quickCall, 'showMs') })
  }
}
