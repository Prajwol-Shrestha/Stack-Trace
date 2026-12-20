import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * The Cow (Blocker): lies in the middle of the road and never moves, like real Kathmandu cows.
 * Solid; you jump over it (or stand on it, it doesn't mind). Harmless. It's in the way.
 *
 * Variants (params; the slot picks one per run):
 * - angry: touch it at all (standing on it included) and it headbutts you. Tell: 💢, a red flush, stomping.
 * - stand: asleep (zzz). Walk up and it gets to its feet, twice as tall, head down at you: its front
 *   headbutts. A short hop goes into it; a full jump clears it. Tell: the zzz stops, "Moo?".
 * - moves: the one cow that moves. Walk up and it walks at you a couple of tiles; touch it while it
 *   moves and you're shoved. Jump it. Tell: its tail swishes fast.
 * - calf: a calf lies right behind her (💕). Touch the calf and she charges. A jump from right at her
 *   clears both, or hop onto her back first.
 *
 * JSON: x, y = left tile it lies in (it takes 2 tiles), resting on the tile below.
 */
export class Cow extends Trap {
  /** Read by the test bot: where to jump from (the cow's left edge, px), for the variants that need timing. */
  jumpAt?: number
  private readonly cow: Phaser.GameObjects.Image
  private readonly ground: number
  private readonly cx: number
  private body?: Phaser.GameObjects.Zone
  private waking: 'stand' | 'moves' | null = null
  private moving = false

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const C = TRAPS.cow
    this.cx = (def.x + 1) * TILE
    this.ground = (def.y + 1) * TILE
    const { cx, ground } = this
    this.cow = this.scene.add.image(cx, ground, 'cow').setOrigin(0.5, 1)

    if (this.param(C, 'angry') === 1) {
      this.cow.setTint(0xffb3a8)
      this.scene.tweens.add({ targets: this.cow, angle: { from: -2, to: 2 }, duration: 90, yoyo: true, repeat: -1, repeatDelay: 700 }) // stomp
      const snort = this.scene.add.text(cx - 20, ground - 44, '💢', { fontSize: '16px' }).setOrigin(0.5, 1)
      this.scene.tweens.add({ targets: snort, y: ground - 50, scale: 1.25, duration: 380, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
      this.solid(cx + 2, ground - 14, 54, 28, () => this.ctx.crash('cow'))
      return
    }

    if (this.param(C, 'moves') === 1) {
      this.waking = 'moves'
      // A body that can move: dynamic, but nothing pushes it and gravity doesn't apply.
      this.body = this.scene.add.zone(cx + 2, ground - 14, 54, 28)
      this.scene.physics.add.existing(this.body)
      const b = this.body.body as Phaser.Physics.Arcade.Body
      b.setAllowGravity(false).setImmovable(true)
      this.scene.physics.add.collider(this.player, this.body, () => this.moving && this.ctx.crash('cowMoves'))
      const tail = this.scene.add.rectangle(cx + 28, ground - 14, 3, 12, 0xc9bfa8).setOrigin(0.5, 0)
      this.scene.tweens.add({ targets: tail, angle: { from: -35, to: 35 }, duration: 120, yoyo: true, repeat: -1 })
      this.cow.setData('tail', tail)
      return
    }

    // Breathing. That's all the movement you'll get.
    this.scene.tweens.add({ targets: this.cow, scaleY: 1.03, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    this.body = this.solid(cx + 2, ground - 14, 54, 28) // the body, not the horns

    if (this.param(C, 'stand') === 1) {
      this.waking = 'stand'
      const zzz = this.scene.add.text(cx - 18, ground - 34, 'z z z', { fontFamily: 'monospace', fontSize: '11px', color: '#cfe6ee' }).setOrigin(0.5, 1)
      this.scene.tweens.add({ targets: zzz, y: ground - 42, alpha: 0.3, duration: 900, yoyo: true, repeat: -1 })
      this.cow.setData('zzz', zzz)
    }

    if (this.param(C, 'calf') === 1) {
      this.jumpAt = cx - 25
      const calfX = cx + 44 // tucked right in against her: one jump clears both
      this.scene.add.image(calfX, ground, 'cow').setOrigin(0.5, 1).setScale(0.55)
      const heart = this.scene.add.text(calfX, ground - 26, '💕', { fontSize: '12px' }).setOrigin(0.5, 1)
      this.scene.tweens.add({ targets: heart, y: ground - 30, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
      this.solid(calfX + 1, ground - 8, 30, 16, () => this.ctx.crash('cowCalf'))
    }
  }

  update(): void {
    if (this.moving) this.cow.x = this.body!.x - 2
    if (!this.waking) return
    const C = TRAPS.cow
    const body = this.player.body
    const dx = this.cx - 30 - body.right
    if (dx > this.param(C, 'wakeRangePx') || !body.blocked.down) return
    const how = this.waking
    this.waking = null
    if (dx < this.param(C, 'wakeMinPx')) return // landed right next to it: it stays put
    this.ctx.triggered()
    if (how === 'stand') this.stand()
    else this.walk()
  }

  private stand(): void {
    const { cx, ground } = this
    ;(this.cow.getData('zzz') as Phaser.GameObjects.Text).destroy()
    this.say(cx - 10, ground - 48, 'Moo?', '#ffffff')
    play('drop')
    this.scene.tweens.killTweensOf(this.cow)
    this.scene.tweens.add({ targets: this.cow, scaleY: 1.2, duration: this.param(TRAPS.cow, 'standMs') / 2, yoyo: true, onComplete: () => this.cow.setTexture('cow-stand').setScale(1) })
    // Rule 17: the taller body arrives on the scene clock, not the tween's.
    this.scene.time.delayedCall(this.param(TRAPS.cow, 'standMs'), () => {
      this.cow.setTexture('cow-stand').setScale(1)
      ;(this.body!.body as Phaser.Physics.Arcade.StaticBody).enable = false
      this.solid(cx + 8, ground - 27, 40, 54) // back and rump: safe to land on
      const head = this.scene.add.zone(cx - 21, ground - 27, 18, 54)
      this.scene.physics.add.existing(head, true)
      this.scene.physics.add.overlap(this.player, head, () => this.ctx.crash('cowStand'))
    })
  }

  private walk(): void {
    const C = TRAPS.cow
    this.say(this.cx - 10, this.ground - 40, 'Moo.', '#ffffff')
    this.moving = true
    const b = this.body!.body as Phaser.Physics.Arcade.Body
    b.setVelocityX(-this.param(C, 'moveSpeed'))
    const tail = this.cow.getData('tail') as Phaser.GameObjects.Rectangle
    this.scene.time.delayedCall((this.param(C, 'moveTiles') * TILE * 1000) / this.param(C, 'moveSpeed'), () => {
      this.moving = false
      b.setVelocityX(0)
      this.cow.x = this.body!.x - 2
      tail.x = this.cow.x + 26
    })
  }

  /** Where the bot should jump from, live: a cow walking at you needs an earlier jump than its left edge. */
  get liveJumpAt(): number | undefined {
    return this.param(TRAPS.cow, 'moves') === 1 ? this.body!.x - 27 - this.param(TRAPS.cow, 'moveLeadPx') : this.jumpAt
  }
}
