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
