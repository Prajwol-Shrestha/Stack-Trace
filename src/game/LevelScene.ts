import Phaser from 'phaser'
import { BEST_GHOST, BLACKOUT, BODY, BURNOUT, CAMERA, CRASH, DISK_FULL, NIGHT, PLAYER, RAIN, TILE, VIEW } from '../config'
import { Player } from '../entities/Player'
import { SOLID_TILES, findTiles, toTileGrid, type LevelData, type Tile } from '../levels/level'
import { firstCrash, getTrail, recordRun, saveTrail } from '../systems/save'
import { createInput, type InputState } from '../systems/input'
import { settings } from '../systems/settings'
import { play } from '../systems/sound'
import { rollLevel } from '../levels/slots'
import { newSeed } from '../systems/random'
import { createTrap } from '../traps'
import type { Trap } from '../traps/Trap'
import { BELLY_STAGES, COWORK_LAYER, LAYERS, OFFICE_LAYER, PALETTE, TREK_LAYER, WEDDING_LAYER, HIGHWAY_LAYER, TIHAR_LAYER, makeArt } from './art'
import { HINTS, stackTrace, triage, type CrashCause } from './crashes'
import { emit } from './events'
import { Interruptions } from './interruptions'
import { Ghosts } from './ghosts'
import { earnCharge, me, room, setSabotageHandler } from '../systems/party'

/** Survives respawns. Everything else in the scene is rebuilt from the level JSON on every respawn. */
export interface Run {
  crashes: number // this day's
  carried: number // crashes from earlier days this week: the belly keeps them
  checkpoint: number // index into level.checkpoints, -1 = spawn
  timeMs: number
  seed: number // picks this run's traps and interruptions; a respawn keeps it, a new run rolls a new one
  interrupts: number // how many interruptions have happened (index of the next one)
  lastInterruptMs: number
  seen?: string[] // traps reached this run ("x,y"): Works on My Machine turns on the second time
  streak?: { cause: string; since: number; count: number } // the same thing killing you again: the crash card triages it
  marks?: [number, number][] // where you crashed this run (px): drawn as ✗ so you can see where the day got you
  trail?: number[] // where you were every BEST_GHOST.sampleMs (x, y pairs): saved if this run is your fastest
}

export const newRun = (carried = 0, seed = newSeed()): Run => ({ crashes: 0, carried, checkpoint: -1, timeMs: 0, seed, interrupts: 0, lastInterruptMs: -Infinity })

export interface LevelSceneData {
  level: LevelData
  run: Run
}

export class LevelScene extends Phaser.Scene {
  private source!: LevelData // the level JSON, with empty slots
  private level!: LevelData // this run's day: slots filled from the seed
  private run!: Run
  private player!: Player
  private input_!: InputState
  private stepClock = 0 // ms of simulated time, advanced per physics step
  private mapHeight = 0
  private frozen = false // crashed or finished: no input, no timer
  /** Burnout: ms moving without a break, and ms of the current break. Public for the playtest bot. */
  burnMs = 0
  private restMs = 0
  /** Step-clock ms until which left and right are swapped. */
  swapUntil = 0
  private traps: Trap[] = []
  private interruptions!: Interruptions
  private ghosts?: Ghosts // party mode only
  private bestTrail: number[] | null = null
  private bestGhost?: Phaser.GameObjects.Image

  constructor() {
    super('level')
  }

  init(data: LevelSceneData): void {
    this.source = data.level
    this.level = rollLevel(data.level, data.run.seed)
    this.run = data.run
    this.frozen = false
    this.burnMs = 0
    this.restMs = 0
    this.swapUntil = 0
    this.ghosts = undefined // scene fields outlive a restart
    this.bestGhost = undefined
  }

  create(): void {
    makeArt(this)
    this.physics.resume() // the world outlives a restart, including its paused state

    const map = this.make.tilemap({ data: toTileGrid(this.level), tileWidth: TILE, tileHeight: TILE })

    // Backdrop, back to front. Each layer is just wide enough for the camera's travel at its scroll factor.
    const look = LOOKS[this.level.look ?? 'dusk']
    const monsoon = this.level.look === 'monsoon'
    this.add.image(0, 0, look.sky).setOrigin(0).setScrollFactor(0)
    const travel = Math.max(0, map.widthInPixels - VIEW.width)
    for (const l of look.near ? [...LAYERS, look.near] : LAYERS) {
      const layer = this.add.tileSprite(0, l.y, VIEW.width + travel * l.factor, l.h, l.key).setOrigin(0).setScrollFactor(l.factor, 0)
      if (look.tint && l !== look.near) layer.setTint(look.tint)
    }
    if (look.haze) this.add.image(0, 0, 'bg-haze').setOrigin(0).setScrollFactor(0) // Kathmandu dust, on a dry evening

    const tileset = map.addTilesetImage('tiles')
    if (!tileset) throw new Error('tileset missing')
    const ground = map.createLayer(0, tileset)
    if (!ground) throw new Error('ground layer missing')
    ground.setCollision(SOLID_TILES)
    this.mapHeight = map.heightInPixels

    // Open at the bottom so pits work.
    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels)
    this.physics.world.setBoundsCollision(true, true, false, false)

    // Flags first so the player draws in front of them.
    for (const [x, y] of this.run.marks ?? []) this.add.text(x, y, '✗', { fontFamily: 'monospace', fontSize: '14px', fontStyle: 'bold', color: '#ff6b5e' }).setOrigin(0.5).setAlpha(0.55)
    const flags = this.level.checkpoints.map((t, i) =>
      this.add.image(t[0] * TILE + TILE / 2, (t[1] + 1) * TILE, i <= this.run.checkpoint ? 'flag-on' : 'flag-off').setOrigin(0.5, 1),
    )
    const [fx, fy] = this.level.finish
    this.add.image(fx * TILE + TILE / 2, (fy + 1) * TILE, 'finish').setOrigin(0.5, 1)

    const start = this.level.checkpoints[this.run.checkpoint] ?? this.level.spawn
    this.player = new Player(this, start[0] * TILE + TILE / 2, (start[1] + 1) * TILE - PLAYER.height / 2, bellyStage(this.run.carried + this.run.crashes))
    this.player.setCollideWorldBounds(true)
    this.physics.add.collider(this.player, ground)

    // Rebar: drawn full tile, hurts only in a smaller box.
    for (const [x, y] of findTiles(this.level, '^')) {
      this.add.image(x * TILE, y * TILE, 'rebar').setOrigin(0)
      const w = TILE - CRASH.hazardInsetX * 2
      const h = TILE - CRASH.hazardInsetTop
      this.overlapZone(x * TILE + TILE / 2, y * TILE + CRASH.hazardInsetTop + h / 2, w, h, () => this.crash('rebar'))
    }

    // Traps: built fresh from JSON on every (re)spawn, so they never need resetting.
    const ctx = { scene: this, player: this.player, run: this.run, crash: (cause: CrashCause) => this.crash(cause), triggered: () => this.interruptions.hush(), swapKeys: (ms: number) => (this.swapUntil = this.stepClock + ms) }
    this.interruptions = new Interruptions(this, this.player, this.run, this.level, ctx.swapKeys)
    this.traps = (this.level.traps ?? []).map((def) => createTrap(ctx, def))
    if (room) {
      this.ghosts = new Ghosts(this, this.player, this.level.id)
      setSabotageHandler((from) => this.interruptions.sabotage(from))
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => setSabotageHandler(null))
    } else {
      this.bestTrail = getTrail(this.level.id)
      if (this.bestTrail) this.bestGhost = this.add.image(0, 0, 'dev-0').setOrigin(0.5, 1).setAlpha(BEST_GHOST.alpha).setVisible(false)
    }

    this.level.checkpoints.forEach((t, i) => {
      let tried = false
      this.overlapZone(...tileColumn(t), () => {
        if (i <= this.run.checkpoint || tried) return
        flags[i].setTexture('flag-on')
        play('checkpoint')
        emit(this.game, 'checkpoint', { index: i })
        if (i !== this.level.diskFullAt) return void ((this.run.checkpoint = i), earnCharge())
        // Looks saved. Isn't: a beat later the flag drops and the HUD says why. Every time you pass it.
        tried = true
        this.time.delayedCall(DISK_FULL.failMs, () => {
          flags[i].setTexture('flag-off')
          play('drop')
          emit(this.game, 'checkpoint', { index: i, failed: true })
        })
      })
    })
    this.overlapZone(...tileColumn(this.level.finish), () => this.complete())

    const cam = this.cameras.main
    cam.setBounds(0, 0, map.widthInPixels, map.heightInPixels)
    cam.startFollow(this.player, true, CAMERA.lerp, CAMERA.lerp)
    cam.setDeadzone(CAMERA.deadzoneWidth, CAMERA.deadzoneHeight)
    cam.setFollowOffset(-CAMERA.lookAheadX, 0)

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
      const swapped = this.stepClock < this.swapUntil // the keyboard-layout ambush
      this.player.update(swapped ? { ...this.input_, left: this.input_.right, right: this.input_.left } : this.input_, this.stepClock)
      if (this.player.lastFall > BODY.kneeSafeFallTiles * TILE) this.crash('knees')
      // Burnout: moving (actually moving, not pushing a wall) adds up; standing still for a moment (a micro-break) clears it.
      const body = this.player.body
      if (body.deltaX() !== 0) {
        this.burnMs += delta * 1000
        this.restMs = 0
      } else if ((this.restMs += delta * 1000) >= BURNOUT.restMs) this.burnMs = 0 // (blocked.down isn't set yet at WORLD_STEP)
      if (this.burnMs >= BURNOUT.limitMs) this.crash('burnout')
      const heat = Math.max(0, (this.burnMs / BURNOUT.limitMs - BURNOUT.warnAt) / (1 - BURNOUT.warnAt))
      if (heat > 0) this.player.visual.setTint(Phaser.Display.Color.GetColor(255, Math.round(255 - 150 * heat), Math.round(255 - 170 * heat)))
      else this.player.visual.clearTint()
    })

    // Power cut all day: dark except the laptop's glow around you. Under the speech bubbles (depth 10), so tells still read.
    if (this.level.look === 'blackout') {
      const dark = this.add.image(0, 0, 'darkness').setDepth(5).setAlpha(BLACKOUT.alpha).setScale(BLACKOUT.scale)
      const glow = this.add.image(0, 0, 'glow').setDisplaySize(BLACKOUT.glowRadius * 2, BLACKOUT.glowRadius * 2).setAlpha(BLACKOUT.glowAlpha).setDepth(5).setBlendMode(Phaser.BlendModes.ADD)
      const follow = () => {
        dark.setPosition(this.player.x, this.player.y - 10)
        glow.setPosition(this.player.x, this.player.y - 10)
      }
      follow()
      this.events.on(Phaser.Scenes.Events.UPDATE, follow)
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.UPDATE, follow))
    }

    // Rain over everything, scrolled per frame (a scene listener: removed on shutdown, rule 6).
    if (monsoon) {
      const rain = this.add.tileSprite(0, 0, VIEW.width, VIEW.height, 'rain').setOrigin(0).setScrollFactor(0).setDepth(19).setAlpha(RAIN.alpha)
      const fall = (_t: number, delta: number) => {
        rain.tilePositionX -= (RAIN.speedX * delta) / 1000
        rain.tilePositionY -= (RAIN.speedY * delta) / 1000
      }
      this.events.on(Phaser.Scenes.Events.UPDATE, fall)
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.UPDATE, fall))
    }

    this.time.addEvent({ delay: 100, loop: true, callback: () => emit(this.game, 'time', { ms: this.run.timeMs, crashes: this.run.crashes, burnout: this.burnMs / BURNOUT.limitMs }) })
  }

  update(_time: number, delta: number): void {
    this.ghosts?.update(this.run.crashes) // the others keep running while you're down
    if (this.frozen) return
    this.run.timeMs += delta
    this.trail()
    if (this.input_.restart) return this.crash('restart')
    if (this.player.y > this.mapHeight + TILE) return this.crash('pit')
    for (const trap of this.traps) trap.update(delta)
    this.interruptions.update()
    this.player.syncVisual()
  }

  /** Record where you are (for your best-run ghost) and move the ghost of the best run to where it was at this time. */
  private trail(): void {
    const v = this.player.visual
    const trail = (this.run.trail ??= [])
    const i = this.run.timeMs / BEST_GHOST.sampleMs
    while (trail.length / 2 <= i) trail.push(Math.round(v.x), Math.round(v.y))
    const best = this.bestTrail
    if (!best || !this.bestGhost) return
    const a = Math.floor(i) * 2
    if (a + 3 >= best.length) return void this.bestGhost.setVisible(false) // it finished
    const f = Math.abs(best[a + 2] - best[a]) > BEST_GHOST.snapPx ? 0 : i % 1
    this.bestGhost.setVisible(true).setPosition(best[a] + (best[a + 2] - best[a]) * f, best[a + 1] + (best[a + 3] - best[a + 1]) * f).setFlipX(best[a + 2] < best[a])
  }

  /** Called from React: start the level over with a fresh run. */
  restartRun(): void {
    this.scene.restart({ level: this.source, run: newRun(this.run.carried) } satisfies LevelSceneData)
  }

  /** Called from React when the huddle popup is answered: the scene was paused while it rang. */
  answerHuddle(accept: boolean): void {
    this.interruptions.answer(accept)
    this.scene.resume()
  }

  private crash(cause: CrashCause): void {
    if (this.frozen) return
    this.frozen = true
    this.run.crashes++
    this.physics.pause()
    this.player.syncVisual()
    this.burst(this.player.visual.x, this.player.visual.y - PLAYER.height / 2)
    this.player.hide()
    play('crash')
    if (settings().shake) this.cameras.main.shake(CRASH.shakeMs, CRASH.shakeIntensity)

    const tile: Tile = [Math.floor(this.player.x / TILE), Math.floor(this.player.y / TILE)]
    ;(this.run.marks ??= []).push([Math.round(this.player.x), Math.round(Math.min(this.player.y, this.physics.world.bounds.bottom - TILE))])
    const s = this.run.streak
    this.run.streak = s?.cause === cause ? { ...s, count: s.count + 1 } : { cause, since: this.run.crashes, count: 1 }
    emit(this.game, 'crash', {
      trace: stackTrace(cause, this.run.crashes, this.level.id, tile, this.run.checkpoint),
      crashes: this.run.crashes,
      triage: triage(this.run.streak.count, this.run.streak.since),
      hint: HINTS[cause] && firstCrash(cause) ? HINTS[cause] : undefined,
    })
    const belly = bellyStage(this.run.carried + this.run.crashes)
    if (belly > bellyStage(this.run.carried + this.run.crashes - 1)) emit(this.game, 'belly', { stage: belly })
    // Respawn = rebuild the whole level from JSON, so nothing can stay half-triggered.
    this.time.delayedCall(CRASH.freezeMs, () => this.scene.restart({ level: this.source, run: this.run } satisfies LevelSceneData))
  }

  private complete(): void {
    if (this.frozen) return
    this.frozen = true
    this.physics.pause()
    this.player.syncVisual()
    const { crashes, timeMs } = this.run
    const best = recordRun(this.level.id, { crashes, timeMs })
    me.done = this.ghosts !== undefined
    play('complete')
    emit(this.game, 'complete', { levelId: this.level.id, seed: this.run.seed, crashes, timeMs, best, marks: this.run.marks ?? [], size: [this.physics.world.bounds.width, this.mapHeight] })
    if (!this.ghosts && (!best || timeMs < best.timeMs)) saveTrail(this.level.id, this.run.trail ?? [])
  }

  private overlapZone(x: number, y: number, w: number, h: number, onHit: () => void): void {
    const zone = this.add.zone(x, y, w, h)
    this.physics.add.existing(zone, true)
    this.physics.add.overlap(this.player, zone, onHit)
  }

  private burst(x: number, y: number): void {
    const colors = [Phaser.Display.Color.HexStringToColor(PALETTE.hoodie).color, Phaser.Display.Color.HexStringToColor(PALETTE.skin).color]
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2
      const bit = this.add.rectangle(x, y, 5, 5, colors[i % 2])
      this.tweens.add({ targets: bit, x: x + Math.cos(a) * 46, y: y + Math.sin(a) * 46, alpha: 0, angle: 180, duration: CRASH.freezeMs, ease: 'Quad.easeOut' })
    }
  }
}

/** Each day's backdrop: sky, an optional layer in front of the city, and a tint for the shared layers. */
const LOOKS: Record<NonNullable<LevelData['look']>, { sky: string; tint?: number; haze?: boolean; near?: { key: string; y: number; h: number; factor: number } }> = {
  dusk: { sky: 'bg-sky', haze: true },
  monsoon: { sky: 'bg-sky-monsoon', tint: RAIN.tint },
  cowork: { sky: 'bg-sky-cowork', near: COWORK_LAYER },
  night: { sky: 'bg-sky-night', tint: NIGHT.tint, near: OFFICE_LAYER },
  blackout: { sky: 'bg-sky-night', tint: BLACKOUT.tint },
  trek: { sky: 'bg-sky-trek', near: TREK_LAYER },
  wedding: { sky: 'bg-sky-night', tint: NIGHT.tint, near: WEDDING_LAYER },
  highway: { sky: 'bg-sky-trek', near: HIGHWAY_LAYER },
  tihar: { sky: 'bg-sky-night', tint: NIGHT.tint, near: TIHAR_LAYER },
}

/** Crashes stand in for years at a desk: the developer's belly grows with them. */
function bellyStage(crashes: number): number {
  return Math.min(BELLY_STAGES - 1, Math.floor(crashes / BODY.crashesPerBellyStage))
}

/** A trigger one tile wide and 3 tiles tall, standing on the given tile. */
function tileColumn([x, y]: Tile): [number, number, number, number] {
  return [x * TILE + TILE / 2, (y + 1) * TILE - TILE * 1.5, TILE, TILE * 3]
}
