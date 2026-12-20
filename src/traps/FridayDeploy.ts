import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Friday Deploy: a shortcut up and over the road, signposted "🚀 just deploy it, it's Friday".
 * It ends in an incident: prod is on fire at the end of the ledge. So you take the road underneath,
 * like a sensible person. But incidents spread: as you come up under the ledge's end, the fire drops
 * off it ("it's in prod now") and burns on the road for a moment. Stop, let it burn out, or jump it.
 * Tell: 📟 the pager, the fire leaning over the edge.
 * JSON: x, y = the tile the fire stands in, at the end of the ledge (on the tile below);
 * params.drop = rows from the ledge down to the road you walk on. The steps and ledge are tiles in the grid.
 */
export class FridayDeploy extends Trap {
  /** Read by the test bot: wait at holdX while hold is set. */
  hold = false
  readonly holdX: number
  private readonly dropX: number
  private readonly road: number
  private readonly fire: Phaser.GameObjects.Text
  private armed: boolean

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const F = TRAPS.fridayDeploy
    const cx = (def.x + 0.5) * TILE
    const ground = (def.y + 1) * TILE
    const drop = this.param(F, 'drop')
    this.armed = drop > 0
    this.road = ground + drop * TILE
    this.dropX = cx + TILE // just past the ledge's end, on the road below
    this.holdX = this.dropX - TILE * 1.5
    this.fire = this.scene.add.text(cx, ground, '🔥', { fontSize: '26px' }).setOrigin(0.5, 1)
    this.scene.tweens.add({ targets: this.fire, scaleY: 1.15, duration: 160, yoyo: true, repeat: -1 })
    this.scene.add
      .text(cx, ground - 32, 'INCIDENT #1 · prod is down', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#ff8b80', backgroundColor: '#0d0c1acc', padding: { x: 3, y: 1 } })
      .setOrigin(0.5, 1)
      .setDepth(10)
    this.scene.add
      .text((def.x - 8) * TILE, ground - TILE * 4, '🚀 shortcut: just deploy it, it’s Friday →', { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: '#9be3b1', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 2 } })
      .setOrigin(0, 1)
      .setDepth(10)
    this.solid(cx, ground - 12, 20, 24, () => this.ctx.crash('friday'))
  }

  update(): void {
    if (!this.armed) return
    const F = TRAPS.fridayDeploy
    const body = this.player.body
    if (body.bottom < this.road - 4 || !body.blocked.down) return // only for someone on the road below
    const dx = this.dropX - TILE / 2 - body.right
    if (dx > this.param(F, 'rangePx')) return
    this.armed = false
    if (dx < this.param(F, 'minPx')) return // too close to react: it stays up there
    this.ctx.triggered()
    this.hold = true
    play('ping')
    this.say(this.dropX, this.road - 60, '📟 it spread to prod', '#ff8b80')
    // The picture falls; the burning spot arrives on the scene clock (rule 17).
    const blob = this.scene.add.text(this.fire.x, this.fire.y, '🔥', { fontSize: '22px' }).setOrigin(0.5, 1)
    const fallMs = this.param(F, 'fallMs')
    this.scene.tweens.add({ targets: blob, x: this.dropX, y: this.road, duration: fallMs, ease: 'Quad.easeIn' })
    this.scene.time.delayedCall(fallMs, () => {
      play('drop')
      this.scene.tweens.add({ targets: blob, scaleY: 1.2, duration: 140, yoyo: true, repeat: -1 })
      const z = this.scene.add.zone(this.dropX, this.road - 12, 22, 24)
      this.scene.physics.add.existing(z, true)
      this.scene.physics.add.overlap(this.player, z, () => this.ctx.crash('fridaySpread'))
      this.scene.time.delayedCall(this.param(F, 'burnMs'), () => {
        z.destroy()
        this.hold = false
        this.scene.tweens.add({ targets: blob, alpha: 0, duration: 300, onComplete: () => blob.destroy() })
        this.say(this.dropX, this.road - 40, '✅ resolved (rolled back)', '#7dff9a')
      })
    })
  }
}
