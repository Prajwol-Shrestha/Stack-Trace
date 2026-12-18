import Phaser from 'phaser'
import { REBASE_LAYOUTS, TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

interface Commit {
  x0: number
  x1: number
  y: number
  live: boolean // for the bot: settled (rebase done)
  warn: boolean
  zone: Phaser.GameObjects.Zone
  parts: Phaser.GameObjects.GameObject[]
  hash: Phaser.GameObjects.Text
}

const hex = () => Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0') // which hash shows doesn't change play

/**
 * Git rebase: two commits over a pit. Walk up and `git rebase -i main` starts: the history is rewritten
 * one step at a time, and every step moves the commits (whatever is standing on them falls). When it
 * says "Successfully rebased", the layout is back where it started (new hashes, same code) and holds.
 * Tell: the progress text. Wait it out at the edge.
 * JSON: x, y = the pit's first tile, on the road row; the pit (`pit` tiles) is in the tiles. trigger = where it starts.
 */
export class GitRebase extends Trap {
  /** Read by the test bot (docs/testing.md): where you can stand, and whether to wait. */
  readonly platforms: Commit[] = []
  readonly from: number
  readonly end: number

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const G = TRAPS.gitRebase
    const width = this.param(G, 'width')
    const top = def.y * TILE
    const pit = this.param(G, 'pit')
    const layouts = REBASE_LAYOUTS
    const settled = layouts[layouts.length - 1]
    this.from = def.x - 1
    this.end = def.x + pit
    for (const at of settled) {
      const x0 = def.x + at
      const tiles = Array.from({ length: width }, (_, k) => this.scene.add.image((x0 + k) * TILE, top, 'tiles').setOrigin(0).setCrop(0, 0, TILE, TILE))
      const hash = this.scene.add.text((x0 + width / 2) * TILE, top - 2, hex(), { fontFamily: 'monospace', fontSize: '9px', fontStyle: 'bold', color: '#ffcf73', backgroundColor: '#0d0c1aaa', padding: { x: 2, y: 0 } }).setOrigin(0.5, 1)
      const zone = this.solid((x0 + width / 2) * TILE, top + TILE / 2, width * TILE, TILE)
      this.platforms.push({ x0, x1: x0 + width, y: def.y, live: true, warn: false, zone, parts: [...tiles, hash], hash })
    }
    const label = this.scene.add
      .text((def.x + pit / 2) * TILE, top - 48, '$ git rebase -i main', { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: '#cfd3dc', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 2 } })
      .setOrigin(0.5, 1)
    this.pitCause(def.x, def.y, pit, 'rebase')

    this.onTrigger(() => {
      const stepMs = this.param(G, 'stepMs')
      const moveMs = this.param(G, 'moveMs')
      for (const p of this.platforms) p.live = false
      layouts.forEach((layout, step) =>
        this.scene.time.delayedCall((step + 1) * stepMs, () => {
          const last = step === layouts.length - 1
          play(last ? 'checkpoint' : 'drop')
          label
            .setText(last ? 'Successfully rebased and updated refs/heads/dev.' : `Rebasing (${step + 1}/${layouts.length})… pick, squash, reword`)
            .setColor(last ? '#9be3b1' : '#ffcf73')
          this.platforms.forEach((p, i) => {
            const x0 = def.x + layout[i]
            p.hash.setText(hex())
            this.scene.tweens.add({ targets: p.parts, x: `+=${(x0 - p.x0) * TILE}`, duration: moveMs, ease: 'Quad.easeInOut' })
            // Rule 17: the solid part jumps on the scene clock; the picture slides on the tween.
            p.x0 = x0
            p.x1 = x0 + width
            this.scene.time.delayedCall(moveMs, () => {
              p.zone.setX((x0 + width / 2) * TILE)
              ;(p.zone.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject()
              p.live = last
            })
          })
        }),
      )
    })
  }
}
