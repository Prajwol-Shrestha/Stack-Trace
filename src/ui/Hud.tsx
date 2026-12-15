import { useEffect, useState } from 'react'
import type Phaser from 'phaser'
import { on, type CrashInfo } from '../game/events'
import type { LevelData } from '../levels/level'
import { formatTime } from './format'

export function Hud({ game, level }: { game: Phaser.Game; level: LevelData }) {
  const [time, setTime] = useState({ ms: 0, crashes: 0 })
  const [crash, setCrash] = useState<CrashInfo | null>(null)
  const [commit, setCommit] = useState<number | null>(null)
  const [belly, setBelly] = useState<number | null>(null)

  useEffect(() => {
    const offs = [
      on(game, 'time', setTime),
      on(game, 'crash', (c) => {
        setCrash(c)
        setTime((t) => ({ ...t, crashes: c.crashes }))
      }),
      on(game, 'checkpoint', ({ index }) => setCommit(index)),
      on(game, 'belly', ({ stage }) => setBelly(stage)),
    ]
    return () => offs.forEach((off) => off())
  }, [game])

  // Hide toasts after a moment. Keyed on the payload so each new one restarts the timer.
  useEffect(() => {
    if (!crash) return
    const t = setTimeout(() => setCrash(null), CRASH_TOAST_MS)
    return () => clearTimeout(t)
  }, [crash])
  useEffect(() => {
    if (commit === null) return
    const t = setTimeout(() => setCommit(null), 1800)
    return () => clearTimeout(t)
  }, [commit])

  useEffect(() => {
    if (belly === null) return
    const t = setTimeout(() => setBelly(null), 3200)
    return () => clearTimeout(t)
  }, [belly])

  return (
    <div className="hud" aria-live="polite">
      <div className="hud-tab">
        <span className="hud-dot" />
        {level.id}.json
        <span className="hud-sub">{level.name}</span>
      </div>

      <div className="hud-stats">
        <span className={time.crashes ? 'hud-crashes bad' : 'hud-crashes'}>✗ {time.crashes} crash{time.crashes === 1 ? '' : 'es'}</span>
        <span className="hud-time">⏱ {formatTime(time.ms)}</span>
      </div>

      {commit !== null && (
        <div className="hud-commit" key={`c${commit}`}>
          ✓ committed: checkpoint {commit + 1}
        </div>
      )}

      {belly !== null && (
        <div className="hud-belly" key={`b${belly}`}>
          {BELLY_NOTES[belly]}
        </div>
      )}

      {crash && <div className="hud-flash" key={`f${crash.crashes}`} />}
      {crash && (
        <div className="hud-trace" key={`x${crash.crashes}`} role="alert" style={{ animationDelay: `0s, 0s, ${CRASH_TOAST_MS - 500}ms` }}>
          <div className="hud-trace-head">✗ BUILD CRASHED · #{crash.crashes}</div>
          <pre>{crash.trace}</pre>
        </div>
      )}

      <div className="hud-hint">
        <kbd>←</kbd><kbd>→</kbd> move · <kbd>Space</kbd> jump · <kbd>R</kbd> restart · <kbd>Esc</kbd> title
      </div>
    </div>
  )
}

// Long enough to read a 4-line stack trace. Fades out over its last 0.5 s.
const CRASH_TOAST_MS = 5000

// Crashes count as years at a desk. Shown when the developer's body changes.
const BELLY_NOTES: Record<number, string> = {
  1: '+1 belly · 5 crashes ≈ 5 years of sitting',
  2: '+1 belly · chair now shaped like you',
  3: 'Back pain unlocked · standing desk ordered, never used',
}
