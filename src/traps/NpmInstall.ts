import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

interface Plank {
  x0: number
  x1: number
  y: number
  live: boolean
  warn: boolean
  zone: Phaser.GameObjects.Zone
  img: Phaser.GameObjects.Image
}

/**
 * npm install: a pit, and a bridge that installs itself one plank (package) at a time once you walk up.
 * The last one fails (ERESOLVE), so jump the end. A moment later, `npm audit fix --force` removes the
 * bridge from the start. Run in early: no planks yet. Dawdle: no planks left. Tell: the progress text.
 * JSON: x, y = first plank tile, on the road row; `count` planks (the last fails); the pit is in the tiles.
 * trigger = where it starts installing.
 */
export class NpmInstall extends Trap {
  /** Read by the test bot (docs/testing.md), like Deprecated's: where you can stand right now. */
  readonly platforms: Plank[] = []
  readonly from: number
  readonly end: number

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const N = TRAPS.npmInstall
    const count = this.param(N, 'count')
    const top = def.y * TILE
    this.from = def.x - 1
    this.end = def.x + count - 1 // the failed plank's tile is a plain gap: jump it
    for (let i = 0; i < count - 1; i++) {
      const x0 = def.x + i
      const img = this.scene.add.image(x0 * TILE, top, 'tiles').setOrigin(0).setCrop(0, 0, TILE, TILE).setVisible(false)
      const zone = this.solid((x0 + 0.5) * TILE, top + TILE / 2, TILE, TILE)
      ;(zone.body as Phaser.Physics.Arcade.StaticBody).enable = false
      this.platforms.push({ x0, x1: x0 + 1, y: def.y, live: false, warn: false, zone, img })
    }
    const label = this.scene.add
      .text((def.x + count / 2) * TILE, top - 40, '$ npm install', { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: '#cfe6ee', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 2 } })
      .setOrigin(0.5, 1)
      .setDepth(10)
    this.pitCause(def.x, def.y, count, 'npm')

    this.onTrigger(() => {
      const buildMs = this.param(N, 'buildMs')
      this.platforms.forEach((p, i) =>
        this.scene.time.delayedCall((i + 1) * buildMs, () => {
          this.set(p, true)
          label.setText(`added ${i + 1} package${i ? 's' : ''}, ${(i + 1) * 312} vulnerabilities`)
        }),
      )
      this.scene.time.delayedCall(count * buildMs, () => {
        play('drop')
        label.setText('npm ERR! ERESOLVE unable to resolve dependency tree').setColor('#ff8b80')
      })
      // Then the "fix": planks go from the start, one by one.
      const auditAt = count * buildMs + this.param(N, 'auditMs')
      this.scene.time.delayedCall(auditAt, () => label.setText('$ npm audit fix --force').setColor('#ffcf73'))
      this.platforms.forEach((p, i) => this.scene.time.delayedCall(auditAt + (i + 1) * this.param(N, 'removeMs'), () => this.set(p, false)))
    })
  }

  private set(p: Plank, live: boolean): void {
    p.live = live
    p.img.setVisible(live)
    ;(p.zone.body as Phaser.Physics.Arcade.StaticBody).enable = live
    if (live) play('ping')
  }
}
