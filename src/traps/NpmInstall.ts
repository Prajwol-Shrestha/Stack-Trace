import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { seeded } from '../systems/random'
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
 * One of them fails (ERESOLVE), and which one is random per run: it could be the next plank, not the
 * end. The rest then install slowly ("resolving peer dependencies…") while `npm audit fix --force`
 * removes the bridge from the start, behind you. Run in early: no planks yet. Dawdle: no planks left.
 * Tell: the progress text, and ✗ over the plank that failed.
 * JSON: x, y = first plank tile, on the road row; `count` planks; the pit is in the tiles.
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
    this.end = def.x + count
    // Which package fails: seeded (rule 16), never the first two (you'd have no run-up).
    const fail = 2 + Math.floor(seeded(this.ctx.run.seed ^ (def.x * 7919))() * (count - 2))
    for (let i = 0; i < count; i++) {
      if (i === fail) continue // the failed plank's tile stays a gap: jump it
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
      const failAt = (fail + 1) * buildMs
      // Before the failure, a package a beat; after it, slowly: it's resolving peer dependencies.
      const at = (i: number) => (i < fail ? (i + 1) * buildMs : failAt + (i - fail) * this.param(N, 'slowMs'))
      this.platforms.forEach((p, i) => {
        const n = p.x0 - def.x
        this.scene.time.delayedCall(at(n), () => {
          this.set(p, true)
          label.setText(n < fail ? `added ${i + 1} package${i ? 's' : ''}, ${(i + 1) * 312} vulnerabilities` : `resolving peer dependencies… (${n + 1}/${count})`)
        })
      })
      this.scene.time.delayedCall(failAt, () => {
        play('drop')
        label.setText('npm ERR! ERESOLVE unable to resolve dependency tree').setColor('#ff8b80')
        this.say((def.x + fail + 0.5) * TILE, top - 8, '✗', '#ff8b80')
      })
      // Then the "fix": planks go from the start, one by one, while the last ones are still installing.
      const auditAt = failAt + this.param(N, 'auditMs')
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
