import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, dropRoad, fakeRoad, type TrapContext } from './Trap'

/**
 * The 4,000-line PR: a wall of diff to climb, and at its foot a big green "✓ Approve" pad.
 * Approving without reading opens the trapdoor. Jump it and climb the diff.
 * Draws the diff over the wall's tiles: params.wallX/wallY/wallW/wallH (tiles) is the solid block to paint.
 * JSON: x, y = first tile of the pad, on the road row (cells empty, pit below).
 */
export class Approve extends Trap {
  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const A = TRAPS.approve
    const width = this.param(A, 'width')
    let stepped = false
    const road = fakeRoad(this.scene, this.player, def.x, def.y, width, 'road', () => {
      if (stepped || !this.player.body.touching.down) return
      stepped = true
      this.ctx.triggered()
      this.say((def.x + width / 2) * TILE, def.y * TILE - 24, '✅ LGTM (didn’t read it)', '#9be3b1')
      this.scene.time.delayedCall(this.param(A, 'delayMs'), () => dropRoad(this.scene, road))
    })
    const top = def.y * TILE
    road.parts.push(this.scene.add.rectangle(def.x * TILE, top, width * TILE, 10, 0x2ea043).setOrigin(0))
    road.parts.push(this.scene.add.text((def.x + width / 2) * TILE, top + 5, '✓ Approve', { fontFamily: 'monospace', fontSize: '9px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5))

    // The diff, painted on the wall: + lines green, - lines red. Which line is which doesn't change play.
    const [wx, wy, ww, wh] = [this.param(A, 'wallX'), this.param(A, 'wallY'), this.param(A, 'wallW'), this.param(A, 'wallH')]
    if (ww > 0) {
      const g = this.scene.add.graphics()
      for (let y = wy * TILE + 4; y < (wy + wh) * TILE - 4; y += 6) {
        g.fillStyle(Math.random() < 0.5 ? 0x2ea043 : 0xd9453d, 0.55)
        g.fillRect(wx * TILE + 6 + Math.random() * 12, y, 30 + Math.random() * (ww * TILE - 60), 3)
      }
      this.scene.add
        .text((wx + ww / 2) * TILE, wy * TILE - 6, 'PR #4012 “small refactor” · +4,012 −3,987 · 238 files', { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: '#cfe6ee', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 2 } })
        .setOrigin(0.5, 1)
    }

    const under = this.scene.add.zone((def.x + width / 2) * TILE, top + TILE * 1.5, width * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('lgtm'))
  }
}
