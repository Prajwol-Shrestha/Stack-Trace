import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, dropRoad, fakeRoad, type TrapContext } from './Trap'

/**
 * Rewrite It in Rust: the road ahead is old JavaScript, and it works. Walk up and someone decides to
 * rewrite it: the old road is deleted first (it's all pit now), then `cargo build` takes its time,
 * and only then does the new road come up. Wait at the edge for "Finished", then cross.
 * Tell: the 🦀 sign over a perfectly good road, and the build bar.
 * JSON: x, y = first tile of the road, on the road row; params.width tiles empty, pit below.
 */
export class Rewrite extends Trap {
  /** Read by the test bot: wait at holdX while hold is set. */
  hold = true
  readonly holdX: number
  readonly platforms: { x0: number; x1: number; y: number; live: boolean }[]
  private readonly x0: number
  private start?: () => void

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const R = TRAPS.rewrite
    const w = this.param(R, 'width')
    const x0 = (this.x0 = def.x * TILE)
    const top = def.y * TILE
    this.holdX = x0 - TILE * 1.5
    this.platforms = [{ x0: def.x, x1: def.x + w, y: def.y, live: false }]
    const old = fakeRoad(this.scene, this.player, def.x, def.y, w, 'road')
    const label = this.scene.add
      .text(x0 + (w / 2) * TILE, top - 4, 'legacy.js · works, nobody knows why', { fontFamily: 'monospace', fontSize: '9px', color: '#0d0c1a', backgroundColor: '#f2dd4d', padding: { x: 2, y: 1 } })
      .setOrigin(0.5, 1)
    const sign = this.scene.add
      .text(x0 + (w / 2) * TILE, top - 60, '🦀 proposal: rewrite it in Rust?', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#ffb38a', backgroundColor: '#0d0c1acc', padding: { x: 4, y: 2 } })
      .setOrigin(0.5, 1)

    this.start = () => {
      this.start = undefined
      this.ctx.triggered()
      this.say(x0 - TILE, top - 40, '“it’ll be memory safe 🦀”', '#ffb38a')
      label.destroy()
      dropRoad(this.scene, old) // step one of every rewrite: delete the old code
      const buildMs = this.param(R, 'buildMs')
      const crates = this.param(R, 'crates')
      const show = (p: number) => sign.setText(`⚙ cargo build · Compiling ${Math.floor(crates * p)} of ${crates} crates`)
      show(0)
      const tick = this.scene.time.addEvent({ delay: 100, loop: true, callback: () => show(done.getProgress()) })
      const done = this.scene.time.delayedCall(buildMs, () => {
        tick.remove()
        build()
      })
    }
    const build = () => {
      this.hold = false
      this.platforms[0].live = true
      play('checkpoint')
      sign.setText('✓ Finished release · 0 unsafe · blazing fast 🚀').setColor('#9be3b1')
      const road = fakeRoad(this.scene, this.player, def.x, def.y, w, 'road')
      for (const p of road.parts) (p as Phaser.GameObjects.Image).setTint(0xffc3a0) // oxidized
      this.scene.tweens.add({ targets: road.parts, alpha: { from: 0, to: 1 }, duration: 250 }) // the picture; the floor is already solid
    }

    // Respawned past it: the rewrite already shipped.
    if (this.player.x > x0) {
      this.start = undefined
      for (const p of old.parts) p.destroy()
      old.floor.destroy()
      label.destroy()
      build()
    }

    const under = this.scene.add.zone(x0 + (w / 2) * TILE, top + TILE * 1.5, w * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('rewrite'))
  }

  update(): void {
    if (this.start && this.x0 - this.player.body.right < this.param(TRAPS.rewrite, 'rangePx')) this.start()
  }
}
