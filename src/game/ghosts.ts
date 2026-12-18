import Phaser from 'phaser'
import { PARTY } from '../config'
import type { Player } from '../entities/Player'
import { me, peers } from '../systems/party'

const LABEL = { fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', backgroundColor: '#0d0c1aaa', padding: { x: 4, y: 1 } }

/**
 * Party mode: your name over your head, and everyone else in the room on this day as a see-through
 * ghost with theirs (and their crash count). Ghosts don't collide: it's a race, not a shove.
 * Built with the scene, so a respawn rebuilds it like everything else.
 */
export class Ghosts {
  private readonly scene: Phaser.Scene
  private readonly player: Player
  private readonly levelId: string
  private readonly mine: Phaser.GameObjects.Text
  private readonly shown = new Map<string, { img: Phaser.GameObjects.Image; label: Phaser.GameObjects.Text }>()

  constructor(scene: Phaser.Scene, player: Player, levelId: string) {
    this.scene = scene
    this.player = player
    this.levelId = levelId
    me.level = levelId
    me.done = false
    this.mine = scene.add.text(0, 0, me.name, { ...LABEL, color: '#ffcf73' }).setOrigin(0.5, 1).setDepth(10)
  }

  update(crashes: number): void {
    const v = this.player.visual
    Object.assign(me, { x: Math.round(v.x), y: Math.round(v.y), flip: v.flipX, crashes })
    this.mine.setPosition(v.x, v.y - v.displayHeight - 4).setVisible(v.visible)

    for (const [id, g] of this.shown) {
      if (peers.get(id)?.level === this.levelId) continue
      g.img.destroy()
      g.label.destroy()
      this.shown.delete(id)
    }
    for (const p of peers.values()) {
      if (p.level !== this.levelId) continue
      let g = this.shown.get(p.id)
      if (!g) {
        g = { img: this.scene.add.image(p.x, p.y, 'dev-0').setOrigin(0.5, 1).setAlpha(PARTY.ghostAlpha), label: this.scene.add.text(0, 0, '', { ...LABEL, color: '#c9c3e0' }).setOrigin(0.5, 1).setDepth(10).setAlpha(0.8) }
        this.shown.set(p.id, g)
      }
      // Glide to where they were last heard; a respawn (a big jump back) snaps.
      const far = Math.abs(p.x - g.img.x) > 200 || Math.abs(p.y - g.img.y) > 200
      g.img.setPosition(far ? p.x : Phaser.Math.Linear(g.img.x, p.x, PARTY.ghostLerp), far ? p.y : Phaser.Math.Linear(g.img.y, p.y, PARTY.ghostLerp)).setFlipX(p.flip)
      g.label.setText(`${p.name} ${p.done ? '✓' : `✗${p.crashes}`}`).setPosition(g.img.x, g.img.y - g.img.height - 4)
    }
  }
}

