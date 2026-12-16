// Sound effects, synthesized with Web Audio: no files to load, and they sound like an old PC, which fits.
// Phaser's own sound system is switched off (audio.noAudio in ui/Game.tsx).
import { settings } from './settings'

export type Sfx = 'jump' | 'crash' | 'checkpoint' | 'complete' | 'horn' | 'drop' | 'ping' | 'powerCut' | 'siren'

let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    return ctx
  } catch {
    return null // no Web Audio: play silently
  }
}

// Browsers (iOS especially) only start audio inside a user gesture, so wake it on the first ones.
for (const type of ['pointerdown', 'keydown', 'touchend'] as const) {
  window.addEventListener(type, () => void audio(), { capture: true, passive: true })
}

function tone(a: AudioContext, wave: OscillatorType, from: number, to: number, ms: number, volume: number, delayMs = 0): void {
  const t = a.currentTime + delayMs / 1000
  const end = t + ms / 1000
  const osc = a.createOscillator()
  const gain = a.createGain()
  osc.type = wave
  osc.frequency.setValueAtTime(from, t)
  osc.frequency.exponentialRampToValueAtTime(to, end)
  gain.gain.setValueAtTime(volume, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, end)
  osc.connect(gain).connect(a.destination)
  osc.start(t)
  osc.stop(end)
}

/** A phone vibrating on a desk: a flat low rattle, no fade (tone() decays; this doesn't). */
function buzz(a: AudioContext, ms: number, delayMs: number): void {
  const t = a.currentTime + delayMs / 1000
  const osc = a.createOscillator()
  const gain = a.createGain()
  osc.type = 'square'
  osc.frequency.setValueAtTime(82, t)
  gain.gain.setValueAtTime(0.16, t)
  gain.gain.setValueAtTime(0.0001, t + ms / 1000)
  osc.connect(gain).connect(a.destination)
  osc.start(t)
  osc.stop(t + ms / 1000 + 0.02)
}

/**
 * An incoming call (our own tunes, shaped like a call, not copied from any app), looping until the
 * returned stop() is called. Meant to startle: full volume from the first note, the phone buzzes first.
 */
export function ring(gapMs: number, video = false): () => void {
  const once = () => {
    if (settings().muted) return
    const a = audio()
    if (!a || a.state !== 'running') return
    for (const d of [0, 200, 400]) buzz(a, 140, d)
    const at = 620
    if (video) {
      // rising triad, then again a step higher
      ;[523, 659, 784].forEach((f, i) => tone(a, 'triangle', f, f, 150, 0.22, at + i * 110))
      ;[587, 740, 880].forEach((f, i) => tone(a, 'triangle', f, f, 150, 0.22, at + 400 + i * 110))
    } else {
      // two-tone up-step, twice
      ;[784, 1047, 784, 1047].forEach((f, i) => tone(a, 'sine', f, f, 160, 0.24, at + i * 140 + (i > 1 ? 120 : 0)))
    }
  }
  once()
  const id = setInterval(once, gapMs)
  return () => clearInterval(id)
}

export function play(sfx: Sfx): void {
  if (settings().muted) return
  const a = audio()
  if (!a || a.state !== 'running') return
  switch (sfx) {
    case 'jump':
      return tone(a, 'square', 280, 560, 90, 0.05)
    case 'crash': // the error "bonk"
      tone(a, 'sawtooth', 420, 55, 320, 0.09)
      return tone(a, 'square', 110, 80, 180, 0.06)
    case 'checkpoint': // commit chime
      tone(a, 'triangle', 660, 660, 90, 0.12)
      return tone(a, 'triangle', 990, 990, 160, 0.12, 90)
    case 'complete':
      ;[523, 659, 784, 1047].forEach((f, i) => tone(a, 'triangle', f, f, 180, 0.12, i * 110))
      return
    case 'horn': // two-tone "pom pom"
      for (const d of [0, 230]) {
        tone(a, 'square', 330, 320, 170, 0.05, d)
        tone(a, 'square', 415, 405, 170, 0.04, d)
      }
      return
    case 'drop':
      return tone(a, 'triangle', 220, 45, 380, 0.14)
    case 'ping': // chat notification
      tone(a, 'sine', 880, 880, 70, 0.1)
      return tone(a, 'sine', 1320, 1320, 110, 0.1, 80)
    case 'powerCut': // everything winds down
      return tone(a, 'sawtooth', 160, 30, 700, 0.06)
    case 'siren': // up, down, up, down
      for (const d of [0, 300]) {
        tone(a, 'sawtooth', 600, 950, 150, 0.06, d)
        tone(a, 'sawtooth', 950, 600, 150, 0.06, d + 150)
      }
      return
  }
}
