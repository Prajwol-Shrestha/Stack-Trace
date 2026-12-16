import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, dropRoad, fakeRoad, type TrapContext } from './Trap'

/**
 * Fake popup: an update dialog hangs over a pit. Its buttons are the only way across. The big blue
 * "Restart now" drops you; the small grey "Later" holds.
 * JSON: x, y = first tile of the pit, on the road row (cells empty, pit below).
 */
export class Popup extends Trap {
  /** Read by the test bot (docs/testing.md): "Later", the button that holds. */
  readonly platforms: { x0: number; x1: number; y: number; live: boolean; warn: boolean }[] = []

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const P = TRAPS.popup
    const top = def.y * TILE
    const restartW = this.param(P, 'restartW')
    const laterX = def.x + this.param(P, 'laterAt')
    const laterW = this.param(P, 'laterW')
    const x0 = def.x * TILE
    const x1 = (laterX + laterW) * TILE

    // The dialog, drawn behind its own buttons.
    this.scene.add.rectangle(x0 - 6, top - 74, x1 - x0 + 12, 78, 0xeef0f5).setOrigin(0).setStrokeStyle(2, 0x9aa0b4)
    this.scene.add.rectangle(x0 - 6, top - 74, x1 - x0 + 12, 18, 0xd4d8e4).setOrigin(0)
    const text = { fontFamily: 'sans-serif', color: '#1d2233' }
    this.scene.add.text(x0 + 2, top - 72, '🔄 Updates are ready', { ...text, fontSize: '11px', fontStyle: 'bold' })
    this.scene.add.text(x0 + 2, top - 50, 'Restart now to finish installing.\nYour deploy will be closed.', { ...text, fontSize: '10px' })

    let dropping = false
    const restart = fakeRoad(this.scene, this.player, def.x, def.y, restartW, 'road', () => {
      if (dropping) return
      dropping = true
      this.scene.time.delayedCall(this.param(P, 'delayMs'), () => dropRoad(this.scene, restart))
    })
    restart.parts.forEach((p) => (p as Phaser.GameObjects.Image).setVisible(false))
    const blue = this.scene.add.rectangle(x0 + 2, top + 2, restartW * TILE - 4, 18, 0x2f6fe0).setOrigin(0)
    const blueLabel = this.scene.add.text(x0 + (restartW * TILE) / 2, top + 11, 'Restart now', { ...text, fontSize: '11px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5)
    restart.parts.push(blue, blueLabel)

    this.scene.add.rectangle(laterX * TILE + 2, top + 4, laterW * TILE - 4, 14, 0xd4d8e4).setOrigin(0).setStrokeStyle(1, 0x9aa0b4)
    this.scene.add.text((laterX + laterW / 2) * TILE, top + 11, 'Later', { ...text, fontSize: '9px', color: '#5a6072' }).setOrigin(0.5)
    this.solid((laterX + laterW / 2) * TILE, top + 9, laterW * TILE, 18)
    this.platforms.push({ x0: laterX, x1: laterX + laterW, y: def.y, live: true, warn: false })

    const under = this.scene.add.zone((x0 + x1) / 2, top + TILE * 1.5, x1 - x0 + TILE * 2, TILE)
    this.scene.physics.add.existing(under, true)
    this.scene.physics.add.overlap(this.player, under, () => this.ctx.crash('popup'))
  }
}
