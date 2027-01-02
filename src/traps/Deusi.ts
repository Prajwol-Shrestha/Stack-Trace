import type Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

const VERSES = ['🎶 deusi re…', '🎶 bhailo re…', '🎶 (one more verse)', '🎶 (the verse about your company)']

/**
 * Deusi-bhailo: on Tihar nights a group goes door to door with a madal, singing for money and sel roti,
 * and tonight they've taken the whole lane. Walk into them and you're in it: they sing at you until you
 * pay, verse after verse. Harmless, and it costs you the time. Jump them (they're only shoulder high),
 * or pay. Tell: the madal, and "deusi re!" as you come.
 * JSON: x, y = the first tile they stand in (2 wide), on the row below. No trigger: they see you coming.
 */
export class Deusi extends Trap {
  private waved = false
  private held = false
  private readonly cx: number
  private readonly ground: number

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    this.cx = (def.x + 1) * TILE
    this.ground = (def.y + 1) * TILE
    const people = ['🧑', '👩', '🧒']
    people.forEach((p, i) => this.scene.add.text(this.cx - 20 + i * 20, this.ground, p, { fontSize: '20px' }).setOrigin(0.5, 1))
    this.scene.add.text(this.cx + 30, this.ground - 4, '🥁', { fontSize: '13px' }).setOrigin(0.5, 1) // the madal
    const wall = this.solid(this.cx, this.ground - 20, 2 * TILE - 8, 40, () => {
      if (this.held) return
      this.held = true
      this.ctx.triggered()
      play('ping')
      const D = TRAPS.deusi
      const verses = this.param(D, 'verses')
      for (let i = 0; i < verses; i++) this.scene.time.delayedCall(i * (this.param(D, 'holdMs') / verses), () => this.say(this.cx, this.ground - 30, VERSES[Math.min(i, VERSES.length - 1)], '#ffe9a8'))
      this.scene.time.delayedCall(this.param(D, 'holdMs'), () => {
        ;(wall.body as Phaser.Physics.Arcade.StaticBody).enable = false
        this.say(this.cx, this.ground - 30, 'Rs 500 + sel roti. Shubha Tihar 🙏', '#ffcf73')
      })
    })
  }

  update(): void {
    const dx = this.cx - this.player.body.right
    if (this.waved || dx > this.param(TRAPS.deusi, 'rangePx') || dx < 0) return
    this.waved = true
    this.say(this.cx, this.ground - 30, 'deusi re! 🥁', '#ffe9a8')
  }
}
