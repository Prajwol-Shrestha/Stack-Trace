import Phaser from 'phaser'
import { INTERRUPTIONS as I, TILE } from '../config'
import type { Player } from '../entities/Player'
import type { LevelData } from '../levels/level'
import { seeded } from '../systems/random'
import { settings } from '../systems/settings'
import { play } from '../systems/sound'
import { emit } from './events'
import type { Run } from './LevelScene'

type Kind = 'ping' | 'breach' | 'cookie' | 'powerCut' | 'huddle' | 'standup' | 'rateLimit' | 'twoFactor' | 'prodAlert'
const KINDS: Kind[] = ['ping', 'breach', 'cookie', 'powerCut', 'huddle', 'standup']
const DAY_KINDS: Kind[] = ['rateLimit', 'twoFactor', 'prodAlert'] // only on days whose level lists them

const PINGS = ['hey', 'quick call? 🙏', 'got 2 mins?', 'any update on the button?', 'just checking in 👀', 'per my last message 🙂', 'did my changes go out? 👀', 'client is asking again 👀', 'can you join standup? only 5 mins', 'saw a post about a React CVE. are we affected? 👀']
const BREACHES = [
  'Security notice: your data may have been involved in an incident. We take your security seriously.',
  'Action required: reset your password (again).',
  'A vendor of a vendor was breached. You are fine. Probably.',
  'New sign-in from an unknown device. Was this you?',
  'Critical advisory: CVSS 10.0 in your framework. The patch is out. So is the exploit.',
  'Urgent: patch Next.js today. The patch needs a major upgrade. The major upgrade needs a sprint.',
  'npm audit: 74 vulnerabilities (12 critical). 70 are in a dev dependency of a dev dependency.',
  'A popular npm package was hijacked overnight. You use it. Transitively. 11 times.',
  'Are we affected? Please reply by EOD. (The advisory is still being written.)',
]
const HUDDLES = ['quick sync on the login button, 5 mins', 'can everyone see my screen?', 'hopping on to align 🙌', 'just a quick one before standup', 'pairing? you drive, I\'ll watch 👀']
const CALLS = ['Sprint Sync · camera on please 🙂', 'you\'re presenting next', 'can you hear me? I\'m on my phone', 'Login Button Alignment (recurring)']
// What happens after you answer. {title} is the toast's header, {text} its line.
const ACCEPTED = {
  huddle: [
    'Nothing decided. Follow-up huddle booked.',
    'You were on mute the whole time. Nobody noticed.',
    '"Let\'s take this offline." It was already online.',
    'Screen share was the wrong window. Everyone saw your 41 tabs.',
    'Someone\'s kid joined. Best contribution of the call.',
  ],
  call: [
    '14 people. 2 talked. Action items: "sync again".',
    'Camera on. Shirt: formal. Shorts: no.',
    '"Can you hear me now?" ×9. Then the Wi-Fi dropped.',
    'Recording saved. Nobody will watch it.',
    'Ended 20 mins late. Next call already started.',
  ],
}
const DECLINED = {
  huddle: [
    'ok, I\'ll just type it out then 📝 (6 paragraphs incoming)',
    'np! I\'ll just huddle the whole channel 👋',
    'PM is typing…',
    'cool cool cool. 👍 (the scary 👍)',
  ],
  call: [
    'np! moved it to 6 PM so everyone can join 📅',
    'declined → "can we talk?" in DMs',
    'recording sent. 58 minutes. "the important bit is at the end"',
    'seen. no reply. 😐',
  ],
}
const STANDUP = [
  'Yesterday: the login button. Today: the login button. Blockers: this meeting.',
  '"Let\'s keep it to 15 mins." (it is minute 31)',
  'PM: "quick round, one line each." Backend lead: 9 paragraphs.',
  'Someone is sharing the board. The board is from last sprint.',
  'Update: "same as yesterday". Yesterday\'s was "same as Monday".',
  '"Sorry, I was on mute" (8 minutes of talking to nobody)',
]
const STANDUP_ENDS = ['Action item: another meeting.', '"Let\'s take the rest offline."', 'Ended on time. Nobody believes it.', 'Blocker noted. Blocker unchanged.']
const CALL_LENGTHS = ['47:12', '1:02:33', '38:05', '58:41', '1:21:09']
const RATE_LIMITS = [
  'You have used 80% of your requests. Upgrade to Pro?',
  'Usage limit approaching. Resets in 4h 59m.',
  'Heavy demand right now. Have you tried the Enterprise plan?',
]
const TWO_FACTOR = [
  'Your code is 482913. It expires in 30 s. (Sent to your old phone.)',
  'Approve sign-in? Tap the number 47 on your other device. You have no other device.',
  'Code: 116204. Do not share this code. (The PM just asked for it.)',
  'Too many attempts. Try again in 15 minutes. You made zero attempts.',
]
const PROD_ALERTS = [
  'P1: checkout-service 500s. Assigned to: you. On call: you.',
  'CPU 100% on prod-db-1. It was 100% yesterday too.',
  'Disk full on the log server. The logs are about the disk being full.',
  'Health check failing. The health check is also down.',
  'Alert: "something is wrong". Runbook: "investigate".',
  'Cert expires in 0 days. It sent 30 reminders to someone who left.',
  'Auth lived in the middleware. One request header skipped the middleware.',
  'Proof-of-concept exploit published for yesterday\'s CVE. Your patch PR: "waiting for review".',
]
const LOADSHEDDING = ['Inverter beeping. Laptop at 12%.', 'Power back at 6 PM. Maybe.', 'Router died first. Of course.', 'Neighbour\'s generator just started.', 'Hotspot on. 2 bars. 300 MB left.']

/** When and what. Pure: the run's seed gives the same day every respawn. */
function schedule(seed: number, kinds: Kind[]): { at: number; kind: Kind }[] {
  const rnd = seeded(seed ^ 0x5eed)
  const between = ([lo, hi]: readonly [number, number]) => lo + rnd() * (hi - lo)
  const out: { at: number; kind: Kind }[] = []
  let at = between(I.firstMs)
  for (let i = 0; i < 40; i++) {
    // Never the same one twice in a row, and one call a day: it stops the game, so a second one is a chore, not a joke.
    const options = kinds.filter((k) => k !== out[i - 1]?.kind && !((k === 'huddle' || k === 'standup') && out.some((o) => o.kind === k)))
    out.push({ at, kind: options[Math.floor(rnd() * options.length)] })
    at += between(I.gapMs)
  }
  return out
}

// The cookie banner covers tiles [player + COOKIE_FROM, + COOKIE_TILES), chosen when it's scheduled.
const COOKIE_FROM = 4
const COOKIE_TILES = 7 // the texture is 224 px

// Party mode: what lands on you when someone spends a sabotage. Cycles (received this session), no dice.
const SABOTAGES = ['huddle', 'powerCut', 'rateLimit', 'swap', 'docker', 'cookie'] as const
type Sabotage = (typeof SABOTAGES)[number]
let sabotages = 0

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]

/**
 * Random interruptions, like a real day. Built fresh on every (re)spawn like everything else;
 * which one is next is kept in Run, so a respawn neither repeats nor skips one.
 */
export class Interruptions {
  private readonly plan: { at: number; kind: Kind }[]
  private readonly startedAt: number
  private quietUntil = 0
  private callKind: 'huddle' | 'call' = 'huddle'

  private readonly scene: Phaser.Scene
  private readonly player: Player
  private readonly run: Run
  private readonly level: LevelData

  private readonly swapKeys: (ms: number) => void

  constructor(scene: Phaser.Scene, player: Player, run: Run, level: LevelData, swapKeys: (ms: number) => void) {
    this.swapKeys = swapKeys
    this.scene = scene
    this.player = player
    this.run = run
    this.level = level
    this.plan = schedule(run.seed, [...KINDS.filter((k) => !level.noInterruptions?.includes(k)), ...DAY_KINDS.filter((k) => level.interruptions?.includes(k))])
    this.startedAt = run.timeMs
  }

  /** A trap just went off: hold interruptions for a moment so they never stack with it. */
  hush(): void {
    this.quietUntil = this.run.timeMs + I.trapQuietMs
  }

  /** Party mode: someone spent a sabotage on you. It lands at the next fair moment (on the ground, not right after a trap). */
  private sabotageNext: { from: string; kind: Sabotage; at: number } | null = null
  sabotage(from: string): void {
    this.sabotageNext = { from, kind: SABOTAGES[sabotages++ % SABOTAGES.length], at: this.run.timeMs }
  }

  /** On the ground and not taking off: on the frame you jump, the body still reads as grounded, and a pause then would cut the jump. */
  private standing(): boolean {
    const body = this.player.body!
    return body.blocked.down && body.velocity.y >= 0
  }

  update(): void {
    const s = this.sabotageNext
    if (s && this.standing() && this.run.timeMs >= this.quietUntil) {
      // Busy days rarely have clear road: after a wait, a huddle (it pauses the game, so it's always fair).
      const kind = this.sabotageFair(s.kind) ? s.kind : this.run.timeMs - s.at > I.sabotageWaitMs ? 'huddle' : null
      if (kind) {
        this.sabotageNext = null
        return this.landSabotage(s.from, kind)
      }
    }
    const next = this.plan[this.run.interrupts]
    const t = this.run.timeMs
    if (!next || t < next.at) return
    if (t - this.startedAt < I.respawnQuietMs || t < this.quietUntil || t - this.run.lastInterruptMs < I.minGapMs) return
    if (next.kind === 'cookie' && !this.calmRoadAhead()) return // waits for a stretch where a bonk can't drop you on anything
    if (next.kind === 'rateLimit' && !this.calmRoadAhead(I.rateLimitCalmTiles)) return // room to stop before any gap
    if ((next.kind === 'huddle' || next.kind === 'standup') && !this.standing()) return // the pause drops held keys: mid-jump, that cuts your jump short
    this.run.interrupts++
    this.run.lastInterruptMs = t
    switch (next.kind) {
      case 'ping': return this.ping()
      case 'breach': return this.breach()
      case 'cookie': return this.cookie()
      case 'powerCut': return this.powerCut()
      case 'huddle': return this.huddle()
      case 'standup': return this.standup()
      case 'rateLimit': return this.rateLimit()
      case 'twoFactor': return this.twoFactor()
      case 'prodAlert': return this.prodAlert()
    }
  }

  /** Party mode: each kind waits for a moment where its tell gives you time (the same checks as the day's own). */
  private sabotageFair(kind: Sabotage): boolean {
    if (kind === 'cookie') return this.calmRoadAhead()
    if (kind === 'rateLimit' || kind === 'swap' || kind === 'docker') return this.calmRoadAhead(I.sabotageCalmTiles) // room to stop
    return true
  }

  private landSabotage(from: string, kind: Sabotage): void {
    const title = `😈 ${from}`
    const toast = (text: string) => emit(this.scene.game, 'interrupt', { kind: 'ping', title, text })
    switch (kind) {
      case 'huddle': return this.huddle(`😈 ${from} added you. Nothing personal, it's a race.`)
      case 'powerCut':
        toast('had a word with the electricity office. Your area is next on the schedule.')
        return this.powerCut()
      case 'rateLimit': return this.rateLimit(title, 'pasted your API key in the team chat. Everyone is using it now.')
      case 'swap':
        play('ping')
        toast('changed your keyboard layout while you were making tea. ← and → may feel different.')
        return void this.scene.time.delayedCall(I.tellMs, () => this.swapKeys(I.sabotageSwapMs))
      case 'docker': {
        play('ping')
        toast('started a Docker build on your laptop. The fans are louder than the traffic.')
        const label = this.overHead('🐳 docker build · CPU 100%', '#ff8b80')
        this.scene.time.delayedCall(I.tellMs, () => {
          this.player.speedScale = I.sabotageSlow
          this.scene.time.delayedCall(I.sabotageSlowMs, () => {
            this.player.speedScale = 1
            label.destroy()
          })
        })
        return
      }
      case 'cookie':
        toast('added 47 analytics scripts to your page. Accept all?')
        return this.cookie()
    }
  }

  /** A label that follows the player's head until it's destroyed. */
  private overHead(text: string, color: string): Phaser.GameObjects.Text {
    const label = this.scene.add
      .text(0, 0, text, { fontFamily: 'monospace', fontSize: '12px', fontStyle: 'bold', color, backgroundColor: '#0d0c1acc', padding: { x: 5, y: 2 } })
      .setOrigin(0.5, 1)
      .setDepth(10)
    const follow = () => label.setPosition(this.player.x, this.player.body!.top - 10)
    follow()
    this.scene.events.on(Phaser.Scenes.Events.UPDATE, follow)
    label.once(Phaser.GameObjects.Events.DESTROY, () => this.scene.events.off(Phaser.Scenes.Events.UPDATE, follow)) // scene events outlive a restart
    return label
  }

  /** Wednesday: 429. A warning over your head first, then jump does nothing for a bit. Stop and wait it out. */
  private rateLimit(title = '⚠ api.model', text = pick(RATE_LIMITS)): void {
    play('ping')
    emit(this.scene.game, 'interrupt', { kind: 'rateLimit', title, text })
    const label = this.overHead('⚠ rate limit: 80% used', '#ffcf73')
    this.scene.time.delayedCall(I.tellMs, () => {
      this.player.jumpLocked = true
      play('drop')
      label.setText('429 Too Many Requests · Retry-After: 3').setColor('#ff8b80')
      this.scene.time.delayedCall(I.rateLimitMs, () => {
        this.player.jumpLocked = false
        label.setText('200 OK').setColor('#9be3b1')
        this.scene.time.delayedCall(I.rateLimitOkMs, () => label.destroy())
      })
    })
  }

  /** A huddle or a video meeting call: the game pauses until React's popup is answered (LevelScene.answerHuddle). */
  private huddle(text?: string): void {
    this.callKind = Math.random() < 0.5 ? 'call' : 'huddle' // which app rings doesn't change play
    emit(this.scene.game, 'interrupt', { kind: this.callKind, text: text ?? pick(this.callKind === 'call' ? CALLS : HUDDLES) })
    this.scene.scene.pause()
  }

  /** Daily standup: everything stops for standupMs, except the clock. React counts down, then calls endStandup. */
  private standingUp = false
  private standup(): void {
    this.standingUp = true
    play('ping')
    emit(this.scene.game, 'interrupt', { kind: 'standup', text: pick(STANDUP), costMs: I.standupMs })
    this.scene.scene.pause()
  }

  /** False if there was no standup on (a second call from React, or the bot). */
  endStandup(): boolean {
    if (!this.standingUp) return false
    this.standingUp = false
    this.run.timeMs += I.standupMs
    this.run.lastInterruptMs = this.run.timeMs
    emit(this.scene.game, 'interrupt', { kind: 'callEnded', title: '🧍 Standup ended · 15:00', text: pick(STANDUP_ENDS), costMs: I.standupMs })
    return true
  }

  answer(accept: boolean): void {
    if (accept) this.run.timeMs += I.huddleCostMs
    this.run.lastInterruptMs = this.run.timeMs // the call's cost moves the clock; the next one still waits its gap
    play('ping')
    const k = this.callKind
    const name = k === 'call' ? 'Call' : 'Huddle'
    emit(
      this.scene.game,
      'interrupt',
      accept
        ? { kind: 'callEnded', title: `📞 ${name} ended · ${pick(CALL_LENGTHS)}`, text: pick(ACCEPTED[k]), costMs: I.huddleCostMs }
        : { kind: 'callDeclined', title: `📵 ${name} declined · PM`, text: pick(DECLINED[k]) },
    )
  }

  private twoFactor(): void {
    play('ping')
    emit(this.scene.game, 'interrupt', { kind: 'twoFactor', title: '🔐 Verify it’s you', text: pick(TWO_FACTOR) })
  }

  /** Friday: the pager. A red flash and a toast; nothing in your way. */
  private prodAlert(): void {
    play('siren')
    if (settings().shake) this.scene.cameras.main.flash(I.alertFlashMs, 200, 30, 30) // calm mode: no flash
    emit(this.scene.game, 'interrupt', { kind: 'prodAlert', title: '🚨 prod · P1', text: pick(PROD_ALERTS) })
  }

  private ping(): void {
    play('ping')
    emit(this.scene.game, 'interrupt', { kind: 'ping', text: pick(PINGS) })
  }

  private breach(): void {
    play('ping')
    emit(this.scene.game, 'interrupt', { kind: 'breach', text: pick(BREACHES) })
  }

  /**
   * A cookie banner slides in over the road just ahead. Walk under it; jump and you bonk. Tell: a cookie peeks in first.
   * Its spot is fixed when calmRoadAhead() approves it, so nothing under or around it ever needs a jump.
   */
  private cookie(): void {
    const cam = this.scene.cameras.main
    const y = this.player.body!.bottom - I.cookieHeadroom - 10 // banner centre; it's 20 px tall
    const x = (Math.floor(this.player.x / TILE) + COOKIE_FROM + COOKIE_TILES / 2) * TILE
    const peek = this.scene.add.text(cam.width - 4, y - cam.worldView.y, '🍪', { fontSize: '22px' }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(15)
    this.scene.tweens.add({ targets: peek, x: cam.width - 14, duration: 200, yoyo: true, repeat: 2 })
    this.scene.time.delayedCall(I.tellMs, () => {
      peek.destroy()
      // The picture slides in; the solid part is a static zone at the checked spot (rule 12: hitboxes are zones).
      const banner = this.scene.add.image(cam.worldView.right + 130, y, 'cookie-banner').setDepth(15)
      this.scene.tweens.add({ targets: banner, x, duration: I.cookieSlideMs, ease: 'Quad.easeOut' })
      // The solid part arrives on the scene clock (tweens run on their own), so play doesn't depend on frame timing.
      this.scene.time.delayedCall(I.cookieSlideMs, () => {
        this.scene.tweens.killTweensOf(banner)
        banner.x = x
        const zone = this.scene.add.zone(x, y, banner.width, banner.height)
        this.scene.physics.add.existing(zone, true)
        this.scene.physics.add.collider(this.player, zone)
        this.scene.time.delayedCall(I.cookieMs, () => {
          zone.destroy()
          this.scene.tweens.add({ targets: banner, alpha: 0, duration: 250, onComplete: () => banner.destroy() })
        })
      })
    })
  }

  /** Load-shedding: the lights flicker twice, then it's dark except your laptop's glow. */
  private powerCut(): void {
    play('powerCut')
    const dark = this.scene.add.image(this.player.x, this.player.y, 'darkness').setDepth(20).setAlpha(0)
    const cam = this.scene.cameras.main
    const caption = this.scene.add
      .text(cam.width / 2, cam.height * 0.38, `⚡ LOAD-SHEDDING ⚡\n${pick(LOADSHEDDING)}`, { fontSize: '18px', fontStyle: 'bold', color: '#ffcf73', align: 'center', stroke: '#000000', strokeThickness: 4 })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(21)
      .setAlpha(0)
    this.scene.tweens.add({ targets: caption, alpha: 1, delay: I.tellMs / 2, duration: 200 })
    dark.once(Phaser.GameObjects.Events.DESTROY, () => caption.destroy())
    const follow = () => dark.setPosition(this.player.x, this.player.y - 10)
    this.scene.events.on(Phaser.Scenes.Events.UPDATE, follow)
    dark.once(Phaser.GameObjects.Events.DESTROY, () => this.scene.events.off(Phaser.Scenes.Events.UPDATE, follow)) // scene events outlive a restart
    this.scene.tweens.chain({
      targets: dark,
      tweens: [
        { alpha: 0.6, duration: I.tellMs / 4, yoyo: true, repeat: 1 }, // flicker, flicker
        { alpha: 1, duration: 120 },
        { alpha: 1, duration: I.powerCutMs },
        { alpha: 0, duration: 400, onStart: () => this.scene.tweens.add({ targets: caption, alpha: 0, duration: 400 }) },
      ],
      onComplete: () => dark.destroy(),
    })
  }

  /** Flat road, no rebar and no trap from just behind you to `ahead` tiles on (cookie: its spot and a full jump either side, so a bonk can't hurt). */
  private calmRoadAhead(ahead = COOKIE_FROM + COOKIE_TILES + 5): boolean {
    const body = this.player.body!
    if (!body.blocked.down) return false
    const feet = Math.round(body.bottom / TILE)
    const here = Math.floor(this.player.x / TILE)
    const from = here - 2
    const to = here + ahead // cookie: past the banner plus a jump (~4.4 tiles)
    for (let x = from; x <= to; x++) {
      if (this.level.tiles[feet]?.[x] !== '#' || this.level.tiles[feet - 1]?.[x] !== '.') return false
    }
    return !this.level.traps.some((t) => (t.x >= from - 4 && t.x <= to + 4) || (t.trigger && t.trigger[0] >= from && t.trigger[0] <= to))
  }
}
