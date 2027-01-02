import Phaser from 'phaser'
import { TILE, TRAPS } from '../config'
import type { TrapDef } from '../levels/level'
import { Trap, type TrapContext } from './Trap'

/**
 * Linge ping: the bamboo swing every village puts up for Dashain, four poles lashed at the top, and this
 * one hangs over a gap nobody could jump. The seat swings edge to edge. Walk on when it touches your edge,
 * stand still while it carries you (keep walking and you walk off the front), walk off when it touches the
 * far side. Tell: the swing itself; its seat comes level with the road at each end.
 * JSON: x, y = the first tile of the pit, on the road row (`width` tiles empty, pit below in the tiles).
 */
export class Ping extends Trap {
  /** Read by the test bot: the pit's edges (px), the seat at each edge, the player standing on it. */
  readonly seat: Phaser.GameObjects.Zone
  readonly edgeL: number
  readonly edgeR: number
  readyL = true
  readyR = false
  riding = false
  private readonly pivot: { x: number; y: number }
  private readonly len: number
  private readonly amp: number
  private readonly seatW: number
  private readonly ropes: Phaser.GameObjects.Graphics
  private readonly plank: Phaser.GameObjects.Rectangle
  private elapsed = 0 // its own clock, on physics steps: stops while the scene is paused, same swing at any refresh rate

  constructor(ctx: TrapContext, def: TrapDef) {
    super(ctx, def)
    const P = TRAPS.ping
    const width = this.param(P, 'width')
    const road = def.y * TILE
    this.edgeL = def.x * TILE
    this.edgeR = (def.x + width) * TILE
    this.seatW = this.param(P, 'seatPx')
    this.amp = Phaser.Math.DegToRad(this.param(P, 'amplitudeDeg'))
    // Out at each end the seat sits level with the road, right against the edge.
    this.len = ((this.edgeR - this.edgeL) / 2 - this.seatW / 2) / Math.sin(this.amp)
    this.pivot = { x: (this.edgeL + this.edgeR) / 2, y: road - this.len * Math.cos(this.amp) }
    // Four bamboo poles, two from each side, lashed where they cross. A marigold garland on top.
    const g = this.scene.add.graphics()
    for (const [fx, d] of [[this.edgeL - 20, -6], [this.edgeL - 8, 6], [this.edgeR + 8, -6], [this.edgeR + 20, 6]]) {
      g.lineStyle(6, 0x9c8a4a).lineBetween(fx, road, this.pivot.x + d, this.pivot.y - 14)
      g.lineStyle(1, 0x6b5a2a).lineBetween(fx, road, this.pivot.x + d, this.pivot.y - 14)
    }
    for (let k = -4; k <= 4; k++) g.fillStyle(k % 2 ? 0xf2a516 : 0xf26b16).fillCircle(this.pivot.x + k * 6, this.pivot.y - 8 + Math.abs(k), 3.5)
    this.scene.add.text(this.pivot.x, this.pivot.y - 20, 'पिङ · one at a time 🙏', { fontSize: '10px', fontStyle: 'bold', color: '#ffe9a8', backgroundColor: '#3a2a1acc', padding: { x: 4, y: 2 } }).setOrigin(0.5, 1)
    this.ropes = this.scene.add.graphics()
    this.plank = this.scene.add.rectangle(0, 0, this.seatW, 8, 0x8a5a2e).setOrigin(0.5, 0).setStrokeStyle(1, 0x4a2e14)
    // The seat: moved by velocity (so it carries whoever stands on it), pushed by nothing.
    this.seat = this.scene.add.zone(0, 0, this.seatW, 8)
    this.scene.physics.add.existing(this.seat)
    const body = this.seat.body as Phaser.Physics.Arcade.Body
    body.setAllowGravity(false).setImmovable(true)
    body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false // stand on it; it never shoves you sideways
    this.scene.physics.add.collider(this.player, this.seat)
    // The pit's own crash: a tile-tall band below the lowest the seat (and a rider on it) ever goes.
    const low = road + this.len * (1 - Math.cos(this.amp)) + this.param(P, 'pitMarginPx')
    const pit = this.scene.add.zone((this.edgeL + this.edgeR) / 2, low + TILE / 2, this.edgeR - this.edgeL, TILE)
    this.scene.physics.add.existing(pit, true)
    this.scene.physics.add.overlap(this.player, pit, () => this.ctx.crash('ping'))
    const at = this.seatAt(0)
    body.reset(at.x, at.y)
    const onStep = (delta: number) => this.step(delta)
    const world = this.scene.physics.world
    world.on(Phaser.Physics.Arcade.Events.WORLD_STEP, onStep)
    this.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => world.off(Phaser.Physics.Arcade.Events.WORLD_STEP, onStep)) // the world outlives a restart
    this.update()
  }

  /** The seat's centre at `ms` on its own clock. It starts out at your end. */
  private seatAt(ms: number): { x: number; y: number } {
    const phase = (ms / this.param(TRAPS.ping, 'periodMs')) * Math.PI * 2 - Math.PI / 2
    const th = this.amp * Math.sin(phase)
    return { x: this.pivot.x + this.len * Math.sin(th), y: this.pivot.y + this.len * Math.cos(th) + 4 }
  }

  /** After each physics step: aim the seat at where it should be after the next one. */
  private step(delta: number): void {
    this.elapsed += delta * 1000
    const body = this.seat.body as Phaser.Physics.Arcade.Body
    const to = this.seatAt(this.elapsed + delta * 1000)
    body.setVelocity((to.x - body.center.x) / delta, (to.y - body.center.y) / delta)
    const p = this.player.body
    const ready = this.param(TRAPS.ping, 'readyPx')
    this.readyL = body.left - this.edgeL < ready
    this.readyR = this.edgeR - body.right < ready
    this.riding = p.touching.down && Math.abs(p.bottom - body.top) < 6 && p.right > body.left && p.left < body.right
  }

  update(): void {
    const b = this.seat.body as Phaser.Physics.Arcade.Body
    const x = b.center.x, y = b.top
    this.plank.setPosition(x, y)
    this.ropes.clear().lineStyle(2, 0xd9c79a)
    this.ropes.lineBetween(this.pivot.x - 3, this.pivot.y, x - this.seatW / 2 + 4, y)
    this.ropes.lineBetween(this.pivot.x + 3, this.pivot.y, x + this.seatW / 2 - 4, y)
  }
}
