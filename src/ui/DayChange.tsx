import { useEffect, useState } from 'react'
import { STORY } from '../config'
import { WEEK, type Day } from '../levels/week'
import { isTouch } from '../systems/settings'

/**
 * Between days: walk home at night, the late commit, the clock flips to 09:00, then the day's title card.
 * Starting a day from the title screen shows only the card. Any key or tap skips.
 */
export function DayChange({ day, index, walkHome, onDone }: { day: Day; index: number; walkHome: boolean; onDone: () => void }) {
  const [phase, setPhase] = useState<'home' | 'clock' | 'card'>(walkHome ? 'home' : 'card')

  useEffect(() => {
    const steps = walkHome
      ? [setTimeout(() => setPhase('clock'), STORY.walkHomeMs), setTimeout(() => setPhase('card'), STORY.walkHomeMs + STORY.clockFlipMs)]
      : []
    const end = setTimeout(onDone, (walkHome ? STORY.walkHomeMs + STORY.clockFlipMs : 0) + STORY.cardMs)
    // Skip on the next key or tap, not the one still held from the results card.
    const skip = () => onDone()
    const arm = setTimeout(() => {
      window.addEventListener('keydown', skip)
      window.addEventListener('pointerdown', skip)
    }, 250)
    return () => {
      ;[...steps, end, arm].forEach(clearTimeout)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', skip)
    }
  }, [walkHome, onDone])

  return (
    <main className={`story ${phase}`} style={{ ['--walk' as string]: `${STORY.walkHomeMs}ms` }} aria-live="polite">
      {phase === 'home' && (
        <>
          <div className="story-sky" />
          <div className="story-city" aria-hidden>
            {[52, 70, 44, 86, 60, 38, 74, 56].map((h, i) => (
              <span key={i} style={{ height: `${h}%` }}>
                {i === 3 && <i className="story-window" />}
              </span>
            ))}
          </div>
          <div className="story-walker" aria-hidden>
            🚶
          </div>
          <p className="story-commit">
            <span className="prompt">~/office $</span> git commit -m "fix" <span className="muted">· 23:47</span>
          </p>
        </>
      )}
      {phase !== 'home' && (
        <div className="story-card">
          <p className="story-clock" key={phase}>
            {phase === 'clock' ? '23:47' : '09:00'}
          </p>
          {phase === 'card' && (
            <>
              <h1>{day.name.toUpperCase()}</h1>
              <p className="story-sub">
                {index < WEEK.length ? `Day ${index + 1}` : 'Bonus'} · {day.level.name}
              </p>
              {day.patch && (
                <ul className="story-patch" aria-label="Patch notes">
                  {day.patch.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      )}
      <p className="story-skip">{isTouch ? 'tap' : 'any key'} to skip</p>
    </main>
  )
}
