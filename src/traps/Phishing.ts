import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, dropRoad, fakeRoad, type TrapContext } from './Trap'

/**
 * The phishing link: an "urgent" link painted across the road. Step on it and the road is gone, like
 * your session cookie. Tell: the domain is spelled with a zero. Jump it.
 * JSON: x, y = first tile of the link, on the road row (cells empty, pit below).
 */
export class Phishing extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const P = TRAPS.phishing
    const width = this.param(P, 'width')
    const cx = (def.x + width / 2) * TILE
    const top = def.y * TILE
    let clicked = false
    const road = fakeRoad(this.scene, this.player, def.x, def.y, width, 'road', () => {
      if (clicked || !this.player.body.touching.down) return
      clicked = true
      this.ctx.triggered()
      this.say(cx, top - 24, '🔗 clicked. Session: theirs now.', '#ff8a7a')
      this.scene.time.delayedCall(this.param(P, 'delayMs'), () => dropRoad(this.scene, road))
    })
    road.parts.push(
      this.scene.add.text(cx, top + 6, 'verify-l0gin.co', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#7fb8ff' }).setOrigin(0.5),
      this.scene.add.rectangle(cx, top + 13, width * TILE - 12, 1.5, 0x7fb8ff),
    )
    this.scene.add
      .text(cx, top - 38, '📧 URGENT: verify your account\nor lose access in 24 h', { fontFamily: 'sans-serif', fontSize: '10px', fontStyle: 'bold', color: '#1d1d1d', backgroundColor: '#fff4d6', padding: { x: 4, y: 2 }, align: 'center' })
      .setOrigin(0.5, 1)

    const under = this.scene.add.zone(cx, top + TILE * 1.5, width * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('phishing'))
  }
}
