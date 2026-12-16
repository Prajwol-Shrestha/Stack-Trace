import { TILE, TRAPS } from '../config'
import { emit } from '../game/events'
import { play } from '../systems/sound'
import { Trap } from './Trap'

/**
 * Autocorrect: an update you didn't ask for switches your keyboard layout. For a couple of seconds, left
 * is right and right is left. Holding right? You're walking back the way you came. Tell: the popup, a
 * beat before it takes effect. Let go, or press the other way.
 * JSON: x, y = where it triggers (the row you stand in).
 */
export class Autocorrect extends Trap {
  private fired = false
  private armed = false // only for someone coming from the left: never on a respawn past it

  update(): void {
    if (this.player.body.right < this.def.x * TILE) return void (this.armed = true)
    if (this.fired || !this.armed) return
    this.fired = true
    this.ctx.triggered()
    const A = TRAPS.autocorrect
    play('ping')
    this.say(this.player.x, this.player.body.top - 10, '⌨ Input: नेपाली (Romanized)', '#ffcf73', this.player)
    emit(this.scene.game, 'interrupt', { kind: 'ping', title: '⌨ Keyboard', text: 'Your keyboard layout was changed by an update. ← and → may feel different.' })
    this.scene.time.delayedCall(this.param(A, 'tellMs'), () => this.ctx.swapKeys(this.param(A, 'swapMs')))
  }
}
