import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'
import { Trap, type TrapContext } from './Trap'

/**
 * Leaked .env: past the trigger you push your keys to a public repo. A glowing 🔑 drops at the trigger
 * and, a moment later, scraper bots pour in from the right to grab it. Pushed keys really do get found
 * that fast. They don't stop for you: jump them. They vanish when they reach the key.
 * JSON: x, y = tile the bots start in (standing on the row below); trigger = where the key drops.
 */
export class EnvLeak extends Trap {
  /** Read by the test bot (docs/testing.md): the bots, while they run. */
  readonly movers: Phaser.GameObjects.Text[] = []

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const E = TRAPS.envLeak
    const ground = (def.y + 1) * TILE
    const keyX = (def.trigger![0] + 0.5) * TILE

    this.onTrigger(() => {
      play('ping')
      const key = this.scene.add.text(keyX, ground, '🔑', { fontSize: '16px' }).setOrigin(0.5, 1)
      this.scene.tweens.add({ targets: key, alpha: 0.5, duration: 200, yoyo: true, repeat: -1 })
      this.say(keyX, ground - 40, 'git push · .env committed 🙃', '#ffcf73')
      this.scene.time.delayedCall(this.param(E, 'warnMs'), () => {
        this.say((def.x + 0.5) * TILE, ground - 44, '🤖 key found in 4 s', '#ff8b80')
        for (let i = 0; i < this.param(E, 'count'); i++) {
          const bot = this.scene.add.text((def.x + 0.5) * TILE + i * this.param(E, 'spacing'), ground, '🤖', { fontSize: '20px' }).setOrigin(0.5, 1)
          this.scene.physics.add.existing(bot)
          const body = bot.body as Phaser.Physics.Arcade.Body
          body.setAllowGravity(false).setSize(18, 18).setVelocityX(-this.param(E, 'speed'))
          this.scene.physics.add.overlap(this.player, bot, () => this.ctx.crash('bots'))
          this.movers.push(bot)
        }
      })
    })
  }

  update(): void {
    // A bot that reaches the key takes it and is gone; nothing is left to get in your way.
    const keyX = (this.def.trigger![0] + 0.5) * TILE
    for (const bot of this.movers) if (bot.active && bot.x <= keyX) bot.destroy()
  }
}
