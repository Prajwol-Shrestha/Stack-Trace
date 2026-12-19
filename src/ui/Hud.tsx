import { useEffect, useState } from 'react'
import type Phaser from 'phaser'
import { BURNOUT, INTERRUPTIONS } from '../config'
import { on, type CrashInfo, type GameEventMap } from '../game/events'
import type { LevelData } from '../levels/level'
import type { LevelScene } from '../game/LevelScene'
import { isTouch, touch } from '../systems/input'
import { ring } from '../systems/sound'
import { setSetting, settings, type Settings } from '../systems/settings'
import { formatTime } from './format'
import { PartyHud } from './Party'

/** The disk-full checkpoint's excuses (Math.random is fine: which line shows doesn't change play). */
const DISK_FULL_LINES = [
  'commit failed: ENOSPC: no space left on device. Checkpoint not saved.',
  'save failed: disk full (node_modules is 41 GB). Checkpoint not saved.',
  'commit failed: disk full. Have you tried deleting node_modules? Checkpoint not saved.',
  'save failed: 4,000 Docker images. Checkpoint not saved.',
]

export function Hud({ game, level, onExit }: { game: Phaser.Game; level: LevelData; onExit: () => void }) {
  const [prefs, setPrefs] = useState<Settings>(settings)
  const toggle = (key: keyof Settings) => setPrefs(setSetting(key, !prefs[key]))

  const [time, setTime] = useState({ ms: 0, crashes: 0, burnout: 0 })
  const [crash, setCrash] = useState<CrashInfo | null>(null)
  const [commit, setCommit] = useState<(GameEventMap['checkpoint'] & { line: string }) | null>(null)
  const [belly, setBelly] = useState<number | null>(null)
  const [note, setNote] = useState<(GameEventMap['interrupt'] & { id: number }) | null>(null)
  const [huddle, setHuddle] = useState<{ text: string; video: boolean } | null>(null)
  const [quickCall, setQuickCall] = useState<{ text: string; ms: number; id: number } | null>(null)
  const [standup, setStandup] = useState<{ text: string; ms: number } | null>(null)

  useEffect(() => {
    const offs = [
      on(game, 'time', setTime),
      on(game, 'crash', (c) => {
        setCrash(c)
        setTime((t) => ({ ...t, crashes: c.crashes }))
      }),
      on(game, 'checkpoint', (c) => setCommit({ ...c, line: DISK_FULL_LINES[Math.floor(Math.random() * DISK_FULL_LINES.length)] })),
      on(game, 'belly', ({ stage }) => setBelly(stage)),
      on(game, 'interrupt', (n) => {
        if (n.kind === 'huddle' || n.kind === 'call') setHuddle({ text: n.text, video: n.kind === 'call' })
        else if (n.kind === 'quickCall') setQuickCall({ text: n.text, ms: n.costMs ?? 1400, id: Date.now() })
        else if (n.kind === 'standup') setStandup({ text: n.text, ms: n.costMs ?? 15000 })
        else setNote({ ...n, id: Date.now() })
      }),
    ]
    return () => offs.forEach((off) => off())
  }, [game])

  // Hide toasts after a moment. Keyed on the payload so each new one restarts the timer.
  useEffect(() => {
    if (!crash) return
    const t = setTimeout(() => setCrash(null), crash.hint ? CRASH_HINT_MS : CRASH_TOAST_MS)
    return () => clearTimeout(t)
  }, [crash])
  useEffect(() => {
    if (commit === null) return
    const t = setTimeout(() => setCommit(null), commit.failed ? 4000 : 1800) // the bad news stays long enough to read
    return () => clearTimeout(t)
  }, [commit])

  useEffect(() => {
    if (!note) return
    const t = setTimeout(() => setNote(null), INTERRUPTIONS.notifyMs)
    return () => clearTimeout(t)
  }, [note])

  // The quick call covers the middle for a moment; the game runs on underneath.
  useEffect(() => {
    if (!quickCall) return
    const stop = ring(INTERRUPTIONS.ringGapMs, true)
    const t = setTimeout(() => setQuickCall(null), quickCall.ms)
    return () => (clearTimeout(t), stop())
  }, [quickCall])

  // Standup: the scene is paused; count down, then hand it back.
  const [standupLeft, setStandupLeft] = useState(0)
  useEffect(() => {
    if (!standup) return
    const end = Date.now() + standup.ms
    const tick = setInterval(() => {
      const left = end - Date.now()
      setStandupLeft(Math.max(0, left))
      if (left > 0) return
      setStandup(null)
      ;(game.scene.getScene('level') as LevelScene).endStandup()
    }, 100)
    return () => clearInterval(tick)
  }, [standup, game])

  // The huddle rings (and the scene stays paused) until it's answered: click, or Y / N.
  const answer = (accept: boolean) => {
    setHuddle(null)
    ;(game.scene.getScene('level') as LevelScene).answerHuddle(accept)
  }
  useEffect(() => {
    if (huddle === null) return
    const stop = ring(INTERRUPTIONS.ringGapMs, huddle.video)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'y' || e.key === 'Y') answer(true)
      if (e.key === 'n' || e.key === 'N') answer(false)
    }
    window.addEventListener('keydown', onKey)
    return () => (stop(), window.removeEventListener('keydown', onKey))
  }, [huddle]) // eslint-disable-line react-hooks/exhaustive-deps

  // M mutes, from anywhere in the level.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'm' || e.key === 'M') setPrefs(setSetting('muted', !settings().muted))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (belly === null) return
    const t = setTimeout(() => setBelly(null), 3200)
    return () => clearTimeout(t)
  }, [belly])

  return (
    <div className={prefs.shake ? 'hud' : 'hud calm'} aria-live="polite">
      <div className="hud-tab">
        <span className="hud-dot" />
        {level.id}.json
        <span className="hud-sub">{level.name}</span>
      </div>

      <div className="hud-stats">
        <span className={time.crashes ? 'hud-crashes bad' : 'hud-crashes'}>✗ {time.crashes} crash{time.crashes === 1 ? '' : 'es'}</span>
        <span className="hud-time">
          ⏱ {formatTime(time.ms)}
          {note?.costMs && (
            <span className="hud-cost" key={note.id}>
              +{note.costMs / 1000}s
            </span>
          )}
        </span>
        {/* Blur after click so Space (jump) can never press a focused button. */}
        <button className="hud-btn" onClick={(e) => (toggle('muted'), e.currentTarget.blur())} aria-pressed={!prefs.muted} title="Sound (M)">
          {prefs.muted ? '🔇' : '🔊'}
        </button>
        <button className="hud-btn" onClick={(e) => (toggle('shake'), e.currentTarget.blur())} aria-pressed={prefs.shake} title="Screen shake and flashes">
          {prefs.shake ? '〰' : '—'}
          <span className="sr-only">Screen shake and flashes {prefs.shake ? 'on' : 'off'}</span>
        </button>
        {isTouch && (
          <>
            <button className="hud-btn" onClick={() => (touch.restart = true)} title="Restart from checkpoint">
              ↺
            </button>
            <button className="hud-btn" onClick={onExit} title="Back to title">
              ⏏
            </button>
          </>
        )}
      </div>

      <PartyHud />

      {crash && <div className="hud-flash" key={`f${crash.crashes}`} />}

      <div className="hud-stack left">
        {commit && (
          <div className={commit.failed ? 'hud-commit failed' : 'hud-commit'} key={`c${commit.index}${commit.failed ? 'x' : ''}`}>
            {commit.failed ? `✗ ${commit.line}` : `✓ committed: checkpoint ${commit.index + 1}`}
          </div>
        )}
        {time.burnout >= BURNOUT.warnAt && (
          <div className="hud-burnout">
            🔥 burnout <span className="hud-burnout-bar"><span style={{ width: `${Math.min(100, time.burnout * 100)}%` }} /></span>
            <small>stand still to take a break</small>
          </div>
        )}

      </div>

      {crash && <CrashCard key={`x${crash.crashes}`} crash={crash} />}

      <div className="hud-stack right">
        {note && (
          <div className={`hud-note ${note.kind}`} key={note.id} style={{ animationDelay: `0s, ${INTERRUPTIONS.notifyMs - 400}ms` }}>
            <b>{note.title ?? (note.kind === 'breach' ? '✉ security@' : '💬 PM')}</b>
            <span>{note.text}</span>
          </div>
        )}
        {belly !== null && (
          <div className="hud-belly" key={`b${belly}`}>
            {BELLY_NOTES[belly]}
          </div>
        )}
      </div>

      {quickCall && (
        <div className="quick-call" key={quickCall.id} aria-live="assertive">
          <div className="huddle-ring">📞</div>
          <b>PM is calling…</b>
          <q>{quickCall.text}</q>
          <small>missed call · "call me when free"</small>
        </div>
      )}
      {standup && (
        <div className="standup" role="alertdialog" aria-label="Daily standup">
          <b>🧍 Daily standup · {Math.ceil(standupLeft / 1000)} s</b>
          <q>{standup.text}</q>
          <small>the game is paused. Your clock is not.</small>
        </div>
      )}
      {huddle !== null && <div className="huddle-flash" key={huddle.text} />}
      {huddle !== null && (
        <div className={huddle.video ? 'huddle video' : 'huddle'} role="alertdialog" aria-label={huddle.video ? 'Incoming video call' : 'Incoming huddle'}>
          <div className="huddle-ring">{huddle.video ? '📹' : '🎧'}</div>
          <b>{huddle.video ? 'PM is calling you' : 'PM started a huddle'}</b>
          <span className="huddle-chan">{huddle.video ? 'Video call · 14 participants' : '# login-button'}</span>
          <q>{huddle.text}</q>
          <div className="huddle-btns">
            <button className="huddle-no" onClick={() => answer(false)}>Decline <kbd>N</kbd></button>
            <button className="huddle-yes" onClick={() => answer(true)}>{huddle.video ? 'Join' : 'Accept'} <kbd>Y</kbd></button>
          </div>
        </div>
      )}

      {!isTouch && (
        <div className="hud-hint">
          <kbd>←</kbd><kbd>→</kbd> move · <kbd>Space</kbd> jump · <kbd>R</kbd> restart · <kbd>M</kbd> mute · <kbd>Esc</kbd> title
        </div>
      )}
    </div>
  )
}

// Long enough to read the error and a glance at the frames. Fades out over its last 0.5 s.
const CRASH_TOAST_MS = 5000
const CRASH_HINT_MS = 8000 // a first crash also carries the tell: time to read both

// Crashes count as years at a desk. Shown when the developer's body changes.
const BELLY_NOTES: Record<number, string> = {
  1: '+1 belly · 5 crashes ≈ 5 years of sitting',
  2: '+1 belly · chair now shaped like you',
  3: 'Back pain unlocked · standing desk ordered, never used',
}

/**
 * The crash, centre top, big: the joke is the error message, so it's the first thing you read.
 * "Name: message" is split so the message is the headline; the stack frames stay small.
 */
function CrashCard({ crash }: { crash: CrashInfo }) {
  const [first, ...frames] = crash.trace.split('\n')
  const at = first.indexOf(': ')
  return (
    <div className="hud-trace" role="alert" style={{ animationDelay: `0s, 0s, ${(crash.hint ? CRASH_HINT_MS : CRASH_TOAST_MS) - 500}ms` }}>
      <div className="hud-trace-head">✗ BUILD CRASHED · #{crash.crashes}</div>
      {crash.triage && <div className="hud-trace-triage">{crash.triage}</div>}
      <div className="hud-trace-error">{first.slice(0, at)}</div>
      <div className="hud-trace-message">{first.slice(at + 2)}</div>
      <pre>{frames.join('\n')}</pre>
      {crash.hint && <div className="hud-trace-hint">💡 {crash.hint}</div>}
    </div>
  )
}
