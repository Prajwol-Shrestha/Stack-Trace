import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, type TrapContext } from './Trap'

/** Who's standing there, and what they say. Flavour: nobody here can hurt you. */
const NPCS = [
  { face: '🧑‍💼', line: 'can’t AI just do it? 🤔' },
  { face: '🤖', line: 'Great question! The office is to the left. ✅' },
  { face: '📰', line: 'AI WILL REPLACE ALL DEVELOPERS BY FRIDAY' },
  { face: '🧑‍💼', line: 'hey, quick one: is the login button done?' },
]

/**
 * An NPC beside the road: says their line once as you pass. Never solid, never a crash.
 * JSON: x, y = tile they stand in (on the tile below); params.who = index into NPCS.
 */
export class Npc extends Trap {
  private said = false
  private readonly cx: number
  private readonly who: (typeof NPCS)[number]

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    this.cx = (def.x + 0.5) * TILE
    this.who = NPCS[this.param(TRAPS.npc, 'who') % NPCS.length]
    this.scene.add.text(this.cx, (def.y + 1) * TILE - 10, this.who.face, { fontSize: '20px' }).setOrigin(0.5, 1).setAlpha(0.9)
  }

  update(): void {
    if (this.said || Math.abs(this.player.x - this.cx) > this.param(TRAPS.npc, 'rangePx')) return
    this.said = true
    this.say(this.cx, this.def.y * TILE - 24, this.who.line, '#e6e2f5')
  }
}
