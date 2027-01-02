import { useEffect } from 'react'
import { WEEK } from '../levels/week'
import type { WeekProgress } from '../systems/save'
import { formatTime } from './format'

// One line per day, by how many crashes it took. Every one of these has been said in a real retro.
const dayReview = (crashes: number) =>
  crashes === 0 ? 'Shipped clean. Suspicious.' : crashes < 4 ? 'A few incidents. Nobody noticed.' : crashes < 10 ? 'Several hotfixes. One of them worked.' : 'Mostly fires. Some code.'

/** After the last day: the sprint retro. Same board as last time. */
export function Retro({ week, onExit, onWeekend }: { week: WeekProgress; onExit: () => void; onWeekend: () => void }) {
  const rows = WEEK.map((d) => ({ day: d, rec: week.days[d.id] }))
  const crashes = rows.reduce((n, r) => n + (r.rec?.crashes ?? 0), 0)
  const timeMs = rows.reduce((n, r) => n + (r.rec?.timeMs ?? 0), 0)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onExit])

  return (
    <main className="retro">
      <section className="retro-card" aria-label="Sprint retro">
        <header>
          <h1>Sprint Retro</h1>
          <p className="muted">
            {crashes} crash{crashes === 1 ? '' : 'es'} · {formatTime(timeMs)} · velocity: yes
          </p>
        </header>

        <table className="retro-days">
          <tbody>
            {rows.map(({ day, rec }) => (
              <tr key={day.id}>
                <th>{day.name}</th>
                <td>{rec ? `✗ ${rec.crashes}` : '—'}</td>
                <td>{rec ? formatTime(rec.timeMs) : '—'}</td>
                <td className="muted">{rec ? dayReview(rec.crashes) : 'skipped (on leave)'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="retro-board">
          <div>
            <h2>What went well</h2>
            <p className="sticky">it compiled</p>
          </div>
          <div>
            <h2>What to improve</h2>
            <p className="sticky">everything</p>
          </div>
          <div>
            <h2>Action items</h2>
            <p className="sticky faded">none, same as last time</p>
          </div>
        </div>

        <footer className="pr-actions">
          <button onClick={onWeekend} autoFocus>
            Saturday (bonus): you're on call ▶
          </button>
          <button onClick={onExit}>
            Back to title <kbd>Esc</kbd>
          </button>
        </footer>
      </section>
    </main>
  )
}
