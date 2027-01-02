import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

const FRAMEWORKS = ['AngularJS', 'Angular 2 (rewrite)', 'Svelte 5 (runes!)', 'Next.js 16']
const MODELS = ['v7.3-turbo', 'v7.4-mini', 'v8-preview', 'v8', 'v8.1-final', 'v8.2-pro', 'v9-max', 'v9-lite']

interface Platform {
  x0: number // tiles, [x0, x1)
  x1: number
  y: number
  live: boolean // you can stand on it
  warn: boolean // sunset notice is up; gone soon
  zone: Phaser.GameObjects.Zone
  parts: Phaser.GameObjects.Image[]
  label: Phaser.GameObjects.Text
}

/**
 * Framework of the Week: platforms over a pit, each with this week's version on it. Land on one and it
 * gets a sunset notice, then it's gone. Keep moving.
 * Model of the Week (params.models = 1): nothing to land on at first. Past the trigger a new model drops
 * in every releaseMs, each lives lifeMs (the last warnMs of it deprecated), then comes back as the next
 * version, forever, so waiting at the edge is always safe. Jump to each new one before yours retires.
 * JSON: x, y = left tile of the first platform, on the road row; the pit under them is in the tiles.
 */
export class Deprecated extends Trap {
  /** Read by the test bot (docs/testing.md): where you can stand right now. */
  readonly platforms: Platform[] = []
  private released = 0
  private noticed = false
  /** Tiles [from, end): the pit with the platforms in it (the bot reads this too). */
  readonly from: number
  readonly end: number

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const D = TRAPS.deprecated
    const count = this.param(D, 'count')
    const width = this.param(D, 'width')
    const gap = this.param(D, 'gap')
    const models = this.param(D, 'models') === 1
    const top = def.y * TILE
    this.from = def.x - gap
    this.end = def.x + count * (width + gap)

    for (let i = 0; i < count; i++) {
      const x0 = def.x + i * (width + gap)
      const parts = Array.from({ length: width }, (_, k) => this.scene.add.image((x0 + k) * TILE, top, 'tiles').setOrigin(0).setCrop(0, 0, TILE, TILE))
      const label = this.scene.add
        .text((x0 + width / 2) * TILE, top - 4, models ? '' : FRAMEWORKS[i % FRAMEWORKS.length], { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: '#cfe6ee', backgroundColor: '#0d0c1acc', padding: { x: 3, y: 1 } })
        .setOrigin(0.5, 1)
      const p: Platform = { x0, x1: x0 + width, y: def.y, live: !models, warn: false, zone: undefined!, parts, label }
      p.zone = this.solid((x0 + width / 2) * TILE, top + TILE / 2, width * TILE, TILE, () => {
        if (!models && this.player.body.blocked.down) this.land(p)
      })
      if (models) this.hide(p)
      this.platforms.push(p)
    }

    if (models) this.onTrigger(() => {
      play('ping')
      this.say((def.x + 4) * TILE, top - 80, '📈 New model every week. Benchmarks: up.', '#9be3b1')
      this.platforms.forEach((p, i) =>
        this.scene.time.delayedCall(i * this.param(D, 'releaseMs'), () => {
          this.release(p)
          this.scene.time.addEvent({ delay: count * this.param(D, 'releaseMs'), loop: true, callback: () => this.release(p) })
        }),
      )
    })

    // Under the platforms: you fell through a version. (Before the pit's own crash, so the message fits.)
    const under = this.scene.add.zone(((this.from + this.end) / 2) * TILE, top + TILE * 1.5, (this.end - this.from) * TILE, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('deprecated'))
  }

  /** Framework of the Week: you landed on it, so it's deprecated now. */
  private land(p: Platform): void {
    if (p.warn || !p.live) return
    this.ctx.triggered()
    this.sunset(p)
    if (!this.noticed) {
      this.noticed = true
      this.say((p.x0 + 1.5) * TILE, p.y * TILE - 24, '📢 Sunset notice: support ends in 30 days', '#ffcf73')
    }
    this.scene.time.delayedCall(this.param(TRAPS.deprecated, 'deprecateMs'), () => this.retire(p))
  }

  private sunset(p: Platform): void {
    p.warn = true
    p.label.setText('⚠ deprecated').setColor('#ffcf73')
    for (const part of p.parts) part.setTint(0xe2a86b)
    this.scene.tweens.add({ targets: p.parts, x: '+=2', duration: this.param(TRAPS.deprecated, 'shakeMs'), yoyo: true, repeat: -1 })
  }

  private retire(p: Platform): void {
    p.live = false
    p.warn = false
    ;(p.zone.body as Phaser.Physics.Arcade.StaticBody).enable = false
    const view = this.scene.cameras.main.worldView
    if (view.right > p.x0 * TILE && view.left < p.x1 * TILE) play('drop') // the models cycle all day; only heard while on screen
    this.scene.tweens.killTweensOf(p.parts)
    const D = TRAPS.deprecated
    this.scene.tweens.add({ targets: [...p.parts, p.label], y: `+=${this.param(D, 'fallPx')}`, alpha: 0, duration: this.param(D, 'fallMs'), ease: 'Quad.easeIn', onComplete: () => this.hide(p) })
  }

  private hide(p: Platform): void {
    p.live = false
    ;(p.zone.body as Phaser.Physics.Arcade.StaticBody).enable = false
    p.parts.forEach((part, k) => part.setPosition((p.x0 + k) * TILE, p.y * TILE).setAlpha(0).clearTint())
    p.label.setPosition(((p.x0 + p.x1) / 2) * TILE, p.y * TILE - 4).setAlpha(0)
  }

  /** Model of the Week: the next version drops in. */
  private release(p: Platform): void {
    const D = TRAPS.deprecated
    this.scene.tweens.killTweensOf([...p.parts, p.label])
    this.hide(p)
    p.live = true
    ;(p.zone.body as Phaser.Physics.Arcade.StaticBody).enable = true
    p.label.setText(`Model ${MODELS[this.released++ % MODELS.length]}`).setColor('#9be3b1')
    for (const o of [...p.parts, p.label]) {
      o.setAlpha(1)
      this.scene.tweens.add({ targets: o, y: { from: o.y - this.param(D, 'dropInPx'), to: o.y }, duration: this.param(D, 'dropInMs'), ease: 'Quad.easeOut' })
    }
    // Keep interruptions off only while you're actually in it (it cycles forever).
    if (this.player.x > (this.def.x - 3) * TILE && this.player.x < (this.end + 1) * TILE) this.ctx.triggered()
    const life = this.param(D, 'lifeMs')
    this.scene.time.delayedCall(life - this.param(D, 'warnMs'), () => p.live && this.sunset(p))
    this.scene.time.delayedCall(life, () => this.retire(p))
  }
}
