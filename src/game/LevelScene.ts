import Phaser from 'phaser'
import { CAMERA, COLORS, PLAYER, TILE } from '../config'
import { Player } from '../entities/Player'
import { SOLID_TILES, toTileGrid, type LevelData } from '../levels/level'
import { createInput, type InputState } from '../systems/input'

export class LevelScene extends Phaser.Scene {
  private level!: LevelData
  private player!: Player
  private input_!: InputState
  private stepClock = 0 // ms of simulated time, advanced per physics step
  private mapHeight = 0

  constructor() {
    super('level')
  }

  init(level: LevelData): void {
    this.level = level
  }

  create(): void {
    makeTextures(this)

    const map = this.make.tilemap({ data: toTileGrid(this.level), tileWidth: TILE, tileHeight: TILE })
    const tileset = map.addTilesetImage('tiles')
    if (!tileset) throw new Error('tileset missing')
    const ground = map.createLayer(0, tileset)
    if (!ground) throw new Error('ground layer missing')
    ground.setCollision(SOLID_TILES)
    this.mapHeight = map.heightInPixels

    // Open at the bottom so pits work.
    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels)
    this.physics.world.setBoundsCollision(true, true, false, false)

    const [sx, sy] = this.level.spawn
    this.player = new Player(this, sx * TILE + TILE / 2, (sy + 1) * TILE - PLAYER.height / 2)
    this.player.setCollideWorldBounds(true)
    this.physics.add.collider(this.player, ground)

    const cam = this.cameras.main
    cam.setBounds(0, 0, map.widthInPixels, map.heightInPixels)
    cam.startFollow(this.player, true, CAMERA.lerp, CAMERA.lerp)
    cam.setDeadzone(CAMERA.deadzoneWidth, CAMERA.deadzoneHeight)

    // Read input before physics steps this frame (physics runs on UPDATE), so presses aren't a frame late.
    const readInput = createInput(this)
    this.input_ = readInput()
    const onPreUpdate = () => (this.input_ = readInput())
    this.events.on(Phaser.Scenes.Events.PRE_UPDATE, onPreUpdate)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.PRE_UPDATE, onPreUpdate))

    // Player logic runs once per fixed physics step, not per frame,
    // so jumps are identical on 60 Hz, 120 Hz and 144 Hz screens.
    this.physics.world.on(Phaser.Physics.Arcade.Events.WORLD_STEP, (delta: number) => {
      this.stepClock += delta * 1000
      this.player.update(this.input_, this.stepClock)
    })
  }

  update(): void {
    // ponytail: fell off the map = restart; real crashes + checkpoints come in Milestone 2.
    if (this.input_.restart || this.player.y > this.mapHeight + TILE * 2) {
      this.scene.restart(this.level)
    }
  }
}

// Placeholder art: coloured shapes baked into textures once.
function makeTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists('tiles')) return
  const g = scene.add.graphics()
  g.fillStyle(COLORS.ground).fillRect(0, 0, TILE, TILE)
  g.fillStyle(COLORS.groundTop).fillRect(0, 0, TILE, 4)
  g.generateTexture('tiles', TILE, TILE)
  g.clear()
  g.fillStyle(PLAYER.color).fillRect(0, 0, PLAYER.width, PLAYER.height)
  g.fillStyle(0x1b1d2a).fillRect(PLAYER.width - 8, 8, 4, 4) // eye, shows facing
  g.generateTexture('player', PLAYER.width, PLAYER.height)
  g.destroy()
}
