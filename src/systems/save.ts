// Best results per level in localStorage. Storage can be full, disabled or blocked
// (private mode, embedded frames), so every access is wrapped: the game must never break over a save.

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
  done: boolean // finished the last day (the retro has been seen)
  days: Record<string, DayRecord>
}

const WEEK_KEY = 'stack-trace:week:v1'

export function getWeek(): WeekProgress {
  try {
    const data = JSON.parse(localStorage.getItem(WEEK_KEY) ?? 'null') as Partial<WeekProgress> | null
    if (data && Number.isInteger(data.reached) && data.days && typeof data.days === 'object') {
      return { reached: data.reached!, done: !!data.done, days: data.days }
    }
  } catch {
    // fall through: a fresh week
  }
  return { reached: 0, done: false, days: {} }
}

/** Records a finished day and unlocks the next one. Returns the updated progress. */
export function finishDay(index: number, dayId: string, record: DayRecord, days: number): WeekProgress {
  const week = getWeek()
  const next: WeekProgress = {
    reached: Math.min(days - 1, Math.max(week.reached, index + 1)),
    done: week.done || index === days - 1,
    days: { ...week.days, [dayId]: record },
  }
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
