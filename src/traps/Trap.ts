import Phaser from 'phaser'
import { SPEECH, TILE } from '../config'
import type { Player } from '../entities/Player'
import type { CrashCause } from '../game/crashes'
import type { Run } from '../game/LevelScene'
import type { TrapDef } from '../levels/level'
import { play } from '../systems/sound'

/** What the level scene hands every trap. */
export interface TrapContext {
  scene: Phaser.Scene
  player: Player
  /** This run (survives respawns). Read-only for traps, except `seen`. */
  run: Run
  crash: (cause: CrashCause) => void
  /** Tell the scene a trap just went off (so interruptions hold off for a moment). */
  triggered: () => void
  /** Swap left and right for `ms` (the keyboard-layout ambush). */
  swapKeys: (ms: number) => void
}

/**
 * Base for every trap. A trap is built from its JSON definition when the level is (re)built,
 * and thrown away with the scene on respawn, so it never needs reset code: the constructor
 * IS the reset. Keep all state in fields set up there.
 */
export abstract class Trap {
  protected readonly ctx: TrapContext
  protected readonly def: TrapDef
  protected readonly scene: Phaser.Scene
  protected readonly player: Player

  constructor(ctx: TrapContext, def: TrapDef) {
    this.ctx = ctx
    this.def = def
    this.scene = ctx.scene
    this.player = ctx.player
  }

  /** Called every frame while the level is live (not during a crash or the results screen). */
  update(_deltaMs: number): void {}

  /** A number from this placement's params, else the trap type's default from config. */
  protected param<D extends Record<string, number>>(defaults: D, name: keyof D & string): number {
    return this.def.params?.[name] ?? defaults[name]
  }

  /** Falling into the pit under tiles [tx, tx + width) on road row ty crashes with `cause` (not the generic pit). */
  protected pitCause(tx: number, ty: number, width: number, cause: CrashCause): void {
    const zone = this.scene.add.zone((tx + width / 2) * TILE, ty * TILE + TILE * 1.5, width * TILE, TILE)
    this.scene.physics.add.existing(zone, true)
    this.scene.physics.add.overlap(this.player, zone, () => this.ctx.crash(cause))
  }

  /** Pixel x of the left edge / centre of a tile column, and y of the top of a tile row. */
  protected px(tx: number): number {
    return tx * TILE
  }

  /** Runs `fn` once, the first time the player enters this trap's trigger zone. */
  protected onTrigger(fn: () => void): void {
    if (!this.def.trigger) throw new Error(`${this.def.type} at ${this.def.x},${this.def.y} needs a "trigger"`)
    const [x, y, w, h] = this.def.trigger
    const zone = this.scene.add.zone((x + w / 2) * TILE, (y + h / 2) * TILE, w * TILE, h * TILE)
    this.scene.physics.add.existing(zone, true)
    const overlap = this.scene.physics.add.overlap(this.player, zone, () => {
      overlap.destroy()
      this.ctx.triggered()
      fn()
    })
  }

  /** An invisible static box the player collides with. Returns it so the trap can disable it. */
  protected solid(cx: number, cy: number, w: number, h: number, onTouch?: () => void): Phaser.GameObjects.Zone {
    const zone = this.scene.add.zone(cx, cy, w, h)
    this.scene.physics.add.existing(zone, true)
    this.scene.physics.add.collider(this.player, zone, onTouch)
    return zone
  }

  /** A speech bubble, for tells: horns, shouts, QA comments. */
  /**
   * A speech bubble, shown long enough to read (SPEECH in config) and kept on screen.
   * With `follow`, it rides along with that object (e.g. a moving bus), offset by (x, y).
   */
  protected say(x: number, y: number, text: string, color = '#ffffff', follow?: { x: number; y: number }): Phaser.GameObjects.Text {
    const t = this.scene.add
      .text(0, 0, text, {
        fontFamily: 'monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color,
        backgroundColor: '#0d0c1acc',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(10)
    // Keep it on screen: a tell you can't read isn't a tell.
    const place = () => {
      const view = this.scene.cameras.main.worldView
      const half = t.width / 2 + 8
      t.setPosition(Phaser.Math.Clamp((follow?.x ?? 0) + x, view.left + half, view.right - half), (follow?.y ?? 0) + y)
    }
    place()
    this.scene.events.on(Phaser.Scenes.Events.UPDATE, place)
    t.once(Phaser.GameObjects.Events.DESTROY, () => this.scene.events.off(Phaser.Scenes.Events.UPDATE, place)) // scene events outlive a restart
    this.scene.time.delayedCall(SPEECH.baseMs + text.length * SPEECH.msPerChar, () => t.destroy())
    return t
  }
}

/** A stretch of road that is really a trap: looks like road, can drop away. */
export interface FakeRoad {
  parts: Phaser.GameObjects.GameObject[]
  floor: Phaser.GameObjects.Zone
}

/**
 * Road tiles at row `ty` from column `tx`, `width` tiles long, with one solid box under them.
 * The level grid must leave these cells empty ('.'), with a pit below.
 */
export function fakeRoad(scene: Phaser.Scene, player: Player, tx: number, ty: number, width: number, texture: 'patch' | 'road', onTouch?: () => void): FakeRoad {
  const parts: Phaser.GameObjects.GameObject[] = brickFill(scene, tx, ty, width)
  for (let i = 0; i < width; i++) {
    const img = scene.add.image((tx + i) * TILE, ty * TILE, texture === 'road' ? 'tiles' : 'patch').setOrigin(0)
    if (texture === 'road') img.setCrop(0, 0, TILE, TILE) // first tile of the tileset: real road
    parts.push(img)
  }
  const floor = scene.add.zone((tx + width / 2) * TILE, (ty + 0.5) * TILE, width * TILE, TILE)
  scene.physics.add.existing(floor, true)
  scene.physics.add.collider(player, floor, onTouch)
  return { parts, floor }
}

/**
 * Brick under fake road, all the way down like the real thing (picture only). A fake floor one tile
 * thick, with darkness under it, gave every trap away at a glance.
 */
export function brickFill(scene: Phaser.Scene, tx: number, ty: number, width: number): Phaser.GameObjects.Image[] {
  const rows = Math.ceil(scene.physics.world.bounds.bottom / TILE) - ty - 1
  const bricks: Phaser.GameObjects.Image[] = []
  // The tileset's second tile is brick: shown one tile right of the image, so place it a tile left.
  for (let i = 0; i < width; i++) for (let d = 1; d <= rows; d++) bricks.push(scene.add.image((tx + i - 1) * TILE, (ty + d) * TILE, 'tiles').setOrigin(0).setCrop(TILE, 0, TILE, TILE))
  return bricks
}

/** The road gives way: the player falls through, the tiles tumble down. */
export function dropRoad(scene: Phaser.Scene, road: FakeRoad): void {
  ;(road.floor.body as Phaser.Physics.Arcade.StaticBody).enable = false
  play('drop')
  scene.tweens.add({ targets: road.parts, y: '+=320', angle: { getEnd: () => Phaser.Math.Between(-25, 25) }, duration: 650, ease: 'Quad.easeIn' })
}
