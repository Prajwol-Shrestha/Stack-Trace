import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, dropRoad, fakeRoad, type TrapContext } from './Trap'

/**
 * Works on My Machine: a short stretch of road over a pit. The first time you reach it, it holds
 * ("✓ works on my machine"). Respawn behind it and it has been deployed to prod since: the badge
 * says so, and the road drops when you land. The run remembers (`run.seen`), the scene doesn't.
 * JSON: x, y = first tile, on the road row (cells empty, pit below); trigger = where it counts as reached.
 */
export class Womm extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const W = TRAPS.womm
    const width = this.param(W, 'width')
    const key = `${def.x},${def.y}`
    const prod = ctx.run.seen?.includes(key) ?? false
    const top = def.y * TILE
    const cx = (def.x + width / 2) * TILE

    let dropping = false
    const road = fakeRoad(this.scene, this.player, def.x, def.y, width, 'road', () => {
      if (!prod || dropping) return
      dropping = true
      this.scene.time.delayedCall(this.param(W, 'delayMs'), () => dropRoad(this.scene, road))
    })
    this.scene.add
      .text(cx, top - 6, prod ? '🚀 deployed to prod' : '✓ works on my machine', {
        fontFamily: 'monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: prod ? '#ff8b80' : '#9be3b1',
        backgroundColor: '#0d0c1acc',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5, 1)
    this.onTrigger(() => {
      if (!prod) (ctx.run.seen ??= []).push(key)
    })

    const under = this.scene.add.zone(cx, top + TILE * 1.5, width * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('womm'))
    if (prod) this.scene.tweens.add({ targets: road.parts, y: '+=1', duration: 80, yoyo: true, repeat: -1, ease: Phaser.Math.Easing.Stepped }) // it isn't quite the same road
  }
}
