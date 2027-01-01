import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, dropRoad, fakeRoad, type TrapContext } from './Trap'

const ANSWER = 'Great question! Here is a complete, production-ready solution that handles every edge case: first, we'.split(' ')

/**
 * Token Limit: the road over the pit is the AI's answer, streaming. It holds while the answer does,
 * and the answer stops at max_tokens, mid-sentence: "…", and it drops. The counter over it is the
 * tell. Keep running, don't stop to read it.
 * JSON: x, y = first tile of the bridge, on the road row (cells empty, pit below).
 */
export class TokenLimit extends Trap {
  /** Read by the test bot: the bridge as a platform while it holds. */
  readonly platforms: { x0: number; x1: number; y: number; live: boolean }[]

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const T = TRAPS.tokenLimit
    const width = this.param(T, 'width')
    const limitMs = this.param(T, 'limitMs')
    const max = this.param(T, 'maxTokens')
    const top = def.y * TILE
    const plat = { x0: def.x, x1: def.x + width, y: def.y, live: true }
    this.platforms = [plat]
    const counter = this.scene.add
      .text((def.x + width / 2) * TILE, top - 40, `🤖 generating… 0 / ${max.toLocaleString()} tokens`, { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: '#cfe6ee', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 2 } })
      .setOrigin(0.5, 1)
    let started = false
    const road = fakeRoad(this.scene, this.player, def.x, def.y, width, 'road', () => {
      if (started || !this.player.body.touching.down) return
      started = true
      this.ctx.triggered()
      const drop = this.scene.time.delayedCall(limitMs, () => {
        tick.remove()
        plat.live = false
        counter.setText('… (max_tokens reached)').setColor('#ff8a7a')
        dropRoad(this.scene, road)
      })
      // The counter follows the drop timer itself, so a pause can't put them out of step.
      const tick = this.scene.time.addEvent({
        delay: 100,
        loop: true,
        callback: () => counter.setText(`🤖 generating… ${Math.round(max * drop.getProgress()).toLocaleString()} / ${max.toLocaleString()} tokens`),
      })
    })
    // The answer, one word per tile, on the road.
    for (let i = 0; i < width; i++)
      road.parts.push(this.scene.add.text((def.x + i + 0.5) * TILE, top + 6, i === width - 1 ? '…' : ANSWER[i % ANSWER.length], { fontFamily: 'monospace', fontSize: '7px', color: '#e8f1ff' }).setOrigin(0.5))

    const under = this.scene.add.zone((def.x + width / 2) * TILE, top + TILE * 1.5, width * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('tokenLimit'))
  }
}
