import type Phaser from 'phaser'

// Everything the Phaser game tells React. Sent on game.events.

export interface CrashInfo {
  /** Multi-line stack trace shown as the death message. */
  trace: string
  crashes: number
  /** The tell, the first time this cause ever gets you (see HINTS). */
  hint?: string
  /** The same thing got you again: an issue-tracker status (see triage in crashes.ts). */
  triage?: string
}

export interface LevelResult {
  levelId: string
  seed: number // shown as the build number
  crashes: number
  timeMs: number
  best: { crashes: number; timeMs: number } | null // before this run
  marks: [number, number][] // where you crashed (px), for the post-mortem
  size: [number, number] // the level (px)
}

export interface GameEventMap {
  crash: CrashInfo
  /** failed: the save didn't take (disk full); the checkpoint is not set. */
  checkpoint: { index: number; failed?: boolean }
  /** burnout: 0..1, how close to burning out (see BURNOUT). */
  time: { ms: number; crashes: number; burnout: number }
  complete: LevelResult
  belly: { stage: number }
  /** A notification interruption for React to show (the in-world ones are drawn by Phaser). */
  interrupt: { kind: 'ping' | 'breach' | 'rateLimit' | 'twoFactor' | 'prodAlert' | 'huddle' | 'call' | 'callEnded' | 'callDeclined' | 'quickCall'; text: string; title?: string; costMs?: number }
}

export function emit<K extends keyof GameEventMap>(game: Phaser.Game, name: K, payload: GameEventMap[K]): void {
  game.events.emit(name, payload)
}

/** Subscribe; returns the unsubscribe function (handy as a React effect cleanup). */
export function on<K extends keyof GameEventMap>(game: Phaser.Game, name: K, fn: (payload: GameEventMap[K]) => void): () => void {
  game.events.on(name, fn)
  return () => void game.events.off(name, fn)
}
