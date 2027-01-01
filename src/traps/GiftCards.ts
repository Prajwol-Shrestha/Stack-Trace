import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, type TrapContext } from './Trap'

/**
 * The CEO's urgent ask: "are you free? need 5 gift cards for a client, I'm in a meeting". The gift
 * cards float over the road at jump height. Grab one and you've been scammed. Walk under them.
 * Tell: the "CEO" is tagged (external), and no CEO has ever asked for gift cards.
 * JSON: x, y = tile the "CEO" stands in (on the tile below); the cards float over the next tiles.
 */
export class GiftCards extends Trap {
  private said = false
  private readonly cx: number

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const G = TRAPS.giftCards
    this.cx = (def.x + 0.5) * TILE
    const ground = (def.y + 1) * TILE
    this.scene.add.text(this.cx, ground - 8, '🧔', { fontSize: '20px' }).setOrigin(0.5, 1)
    this.scene.add
      .text(this.cx, ground - 36, 'CEO (external)', { fontFamily: 'monospace', fontSize: '9px', fontStyle: 'bold', color: '#ffcf73', backgroundColor: '#0d0c1acc', padding: { x: 3, y: 1 } })
      .setOrigin(0.5, 1)
    const n = this.param(G, 'count')
    const low = ground - this.param(G, 'lowPx')
    for (let i = 0; i < n; i++) {
      const x = this.cx + (i + 1.5) * this.param(G, 'spacingPx')
      const card = this.scene.add.text(x, low, '🎁', { fontSize: '16px' }).setOrigin(0.5, 1)
      this.scene.tweens.add({ targets: card, y: low - 5, duration: 500 + i * 60, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }) // the picture bobs; the hitbox stays put
      const zone = this.scene.add.zone(x, low - 10, 14, 14)
      this.scene.physics.add.existing(zone, true)
      this.scene.physics.add.overlap(this.player, zone, () => this.ctx.crash('giftCards'))
    }
  }

  update(): void {
    const dx = this.cx - this.player.x
    if (this.said || dx < 0 || dx > this.param(TRAPS.giftCards, 'sayRangePx')) return
    this.said = true
    this.say(this.cx, this.def.y * TILE - 30, 'are you free? need 5 gift cards for a client. urgent. in a meeting', '#ffcf73')
  }
}
