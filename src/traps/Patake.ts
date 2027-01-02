import type Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Patake: a ladi (a string of firecrackers) laid across the lane for Tihar, and some kid lights the far end
 * as you come. The bangs run along the string at you. Wait short of it until it's all gone off. Halfway it
 * stops and just smoulders; it always goes again (that's when the kids walk up to check it, too).
 * Tell: the fuse lit at the far end, "tsss…", then the ember while it waits. Beat it: stop, wait it out.
 * JSON: x, y = the first tile of the string (the row you stand in); `width` tiles long. No trigger.
 */
export class Patake extends Trap {
  /** Read by the test bot (docs/testing.md): wait at holdX while hold is set. */
  hold = true
  readonly holdX: number
  private armed = false // only for someone coming from the left, not landing on it from the last trap
  private lit = false
  private done = false
  private elapsed = 0
  private readonly start: number
  private readonly end: number
  private readonly ground: number
  private readonly crackers: Phaser.GameObjects.Rectangle[] = []
  private readonly ember: Phaser.GameObjects.Arc

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const P = TRAPS.patake
    this.start = def.x * TILE
    this.end = (def.x + this.param(P, 'width')) * TILE
    this.ground = (def.y + 1) * TILE
    this.holdX = this.start - this.param(P, 'waitPx')
    for (let x = this.start + 4; x < this.end - 4; x += 7) this.crackers.push(this.scene.add.rectangle(x, this.ground - 3, 5, 6, (x / 7) % 2 < 1 ? 0xd92b2b : 0xb3263a).setStrokeStyle(1, 0xffe066))
    this.scene.add.rectangle(this.start, this.ground - 2, this.end - this.start, 1, 0xe0c080).setOrigin(0, 0.5) // the thread
    this.ember = this.scene.add.circle(this.end, this.ground - 4, 3, 0xffb020).setVisible(false)
    this.scene.tweens.add({ targets: this.ember, alpha: 0.35, duration: 180, yoyo: true, repeat: -1 })
  }

  /** Where the bangs are now (px), running from the far end back to the start. */
  private burnX(): number {
    const P = TRAPS.patake
    const speed = this.param(P, 'tilesPerSec') * TILE
    const half = (this.end - this.start) / 2
    const pause = this.param(P, 'pauseMs')
    const t = this.elapsed / 1000
    const firstHalf = half / speed
    if (t < firstHalf) return this.end - t * speed
    if (t < firstHalf + pause / 1000) return this.end - half // smouldering
    return this.end - half - (t - firstHalf - pause / 1000) * speed
  }

  update(deltaMs: number): void {
    const P = TRAPS.patake
    const body = this.player.body as Phaser.Physics.Arcade.Body
    const dx = this.start - body.right
    if (dx > this.param(P, 'minPx') && body.blocked.down) this.armed = true // short of the string, on the road (a respawn at the checkpoint before it counts)
    if (this.done || !this.armed) return
    if (!this.lit) {
      if (dx > this.param(P, 'lightRangePx') || dx < this.param(P, 'minPx') || !body.blocked.down) return
      this.lit = true
      this.ctx.triggered()
      play('ping')
      this.ember.setVisible(true)
      this.say(this.end, this.ground - 30, 'tsss… 🧨', '#ffcf73')
      return
    }
    const before = this.burnX()
    this.elapsed += deltaMs
    const x = this.burnX()
    this.ember.setPosition(x, this.ground - 4)
    for (const c of this.crackers) {
      if (!c.visible || c.x < x) continue
      c.setVisible(false)
      const bang = this.scene.add.text(c.x, this.ground - 6, '💥', { fontSize: '14px' }).setOrigin(0.5, 1)
      this.scene.tweens.add({ targets: bang, y: '-=10', alpha: 0, scale: 1.4, duration: 260, onComplete: () => bang.destroy() })
    }
    if (x !== before && Math.floor(before / TILE) !== Math.floor(x / TILE)) play('drop')
    if (x <= this.start) {
      this.done = true
      this.hold = false
      this.ember.setVisible(false)
      this.say(this.start, this.ground - 30, '…smoke. Shubha Tihar 🪔', '#ffe9a8')
      return
    }
    const reach = this.param(P, 'blastPx')
    if (body.right > x - reach && body.left < x + reach && body.bottom > this.ground - this.param(P, 'blastHeightPx')) this.ctx.crash('patake')
  }
}
