// Best results per level in localStorage. Storage can be full, disabled or blocked
// (private mode, embedded frames), so every access is wrapped: the game must never break over a save.

import { WEEK } from '../levels/week'

export interface Best {
  crashes: number // fewest crashes in a finished run
  timeMs: number // fastest finished run
}

const KEY = 'stack-trace:best:v1'

function readAll(): Record<string, Best> {
  try {
    const raw = localStorage.getItem(KEY)
    const data: unknown = raw ? JSON.parse(raw) : {}
    return data && typeof data === 'object' ? (data as Record<string, Best>) : {}
  } catch {
    return {}
  }
}

export function getBest(levelId: string): Best | null {
  const b = readAll()[levelId]
  return b && Number.isFinite(b.crashes) && Number.isFinite(b.timeMs) ? b : null
}

/** Records a finished run; keeps the best of each stat. Returns the previous best. */
export function recordRun(levelId: string, run: Best): Best | null {
  const prev = getBest(levelId)
  const next: Best = prev ? { crashes: Math.min(prev.crashes, run.crashes), timeMs: Math.min(prev.timeMs, run.timeMs) } : run
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [levelId]: next }))
  } catch {
    // Not saved. The run still counts on screen.
  }
  return prev
}

// The week: how far you've got, and each finished day's last crashes and time (they carry over).
export interface DayRecord {
  crashes: number
  timeMs: number
}
export interface WeekProgress {
  reached: number // index of the furthest day unlocked
  done: boolean // every day of the week finished (the retro is open)
  days: Record<string, DayRecord>
}

const WEEK_KEY = 'stack-trace:week:v1'

/**
 * Saved progress, checked against today's day list: days get added (an old save that "finished" a
 * shorter week unlocks the new day), and a bad or newer save never points past the last day.
 */
export function getWeek(): WeekProgress {
  let days: Record<string, DayRecord> = {}
  let reached = 0
  try {
    const data = JSON.parse(localStorage.getItem(WEEK_KEY) ?? 'null') as Partial<WeekProgress> | null
    if (data && Number.isInteger(data.reached) && data.days && typeof data.days === 'object') ({ days, reached } = data as WeekProgress)
  } catch {
    // fall through: a fresh week
  }
  return checked(reached, days)
}

function checked(reached: number, days: Record<string, DayRecord>): WeekProgress {
  let finished = 0
  while (finished < WEEK.length && days[WEEK[finished].id]) finished++
  return { reached: Math.max(0, Math.min(WEEK.length - 1, Math.max(reached, finished))), done: finished === WEEK.length, days }
}

/** Records a finished day (keeping the better of a replay and the old record) and unlocks the next. */
export function finishDay(dayId: string, record: DayRecord): WeekProgress {
  const week = getWeek()
  const old = week.days[dayId]
  const better = old && (old.crashes < record.crashes || (old.crashes === record.crashes && old.timeMs <= record.timeMs)) ? old : record
  const next = checked(week.reached, { ...week.days, [dayId]: better })
  try {
    localStorage.setItem(WEEK_KEY, JSON.stringify(next))
  } catch {
    // Not saved. This session still goes on to the next day.
  }
  return next
}

/** Starting the week over clears the carried crashes (best times per level are kept). */
export function newWeek(): void {
  try {
    localStorage.removeItem(WEEK_KEY)
  } catch {
    // nothing to clear
  }
}

// Causes that have crashed you before, ever: the crash card shows a cause's hint once.
const SEEN_KEY = 'stack-trace:crashed:v1'

/** True the first time a cause gets you (and remembers it). If storage is blocked, every time. */
export function firstCrash(cause: string): boolean {
  try {
    const seen: unknown = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]')
    const list = Array.isArray(seen) ? (seen as string[]) : []
    if (list.includes(cause)) return false
    localStorage.setItem(SEEN_KEY, JSON.stringify([...list, cause]))
  } catch {
    // Not saved: you get the hint again. Harmless.
  }
  return true
}

// Your fastest run's path per level, for the best-run ghost. Same rules: a failed save or a bad read is no ghost.
const TRAIL_KEY = 'stack-trace:trail:v1:'

export function getTrail(levelId: string): number[] | null {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(TRAIL_KEY + levelId) ?? 'null')
    return Array.isArray(data) && data.length >= 4 && data.every(Number.isFinite) ? (data as number[]) : null
  } catch {
    return null
  }
}

export function saveTrail(levelId: string, trail: number[]): void {
  try {
    localStorage.setItem(TRAIL_KEY + levelId, JSON.stringify(trail))
  } catch {
    // No ghost next time. Fine.
  }
}
