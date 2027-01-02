import { useEffect, useState } from 'react'
import type { LevelResult } from '../game/events'
import { buildNumber } from '../systems/random'
import { formatTime } from './format'
import type { NextStep } from './Game'

// The review is always approved. That's the joke, and it's accurate.
const REVIEWS = ['LGTM 👍', 'LGTM, ship it 🚀', 'lgtm', 'Approved. Looks fine on my machine.', 'LGTM (skimmed)', 'Approved ✅ (reviewed on mobile)', 'LGTM. nit: trailing whitespace', 'Approved while CI was still running 🟡']

export function Results({ result, onRetry, next, onExit }: { result: LevelResult; onRetry: () => void; next: NextStep; onExit: () => void }) {
  const { crashes, timeMs, best, levelId, seed } = result
  const newBestCrashes = !best || crashes < best.crashes
  const newBestTime = !best || timeMs < best.timeMs
  const review = crashes === 0 ? 'LGTM 👍 (didn’t read it)' : REVIEWS[crashes % REVIEWS.length]
  const prNumber = 100 + (Math.round(timeMs) % 900)
  const [shared, setShared] = useState('')

  // Share: the result and a link that plays this exact build. The native sheet on phones, the clipboard elsewhere.
  const share = async (button: HTMLButtonElement) => {
    button.blur()
    const url = new URL(location.href)
    url.search = `?build=${buildNumber(seed)}`
    const text = `Stack Trace · ${levelId} · build #${buildNumber(seed)}\n✗ ${crashes} crash${crashes === 1 ? '' : 'es'} · ⏱ ${formatTime(timeMs)}\nSame build, beat it: ${url}`
    try {
      if (navigator.share) await navigator.share({ text })
      else {
        await navigator.clipboard.writeText(text)
        setShared('Copied ✓')
      }
    } catch {
      setShared('') // cancelled, or no clipboard: nothing to do
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') onRetry() // Enter hits the focused Next button
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onRetry])

  return (
    <div className="results-backdrop">
      <section className="pr" role="dialog" aria-label="Level complete">
        <header className="pr-head">
          <span className="pr-badge">⮂ Merged</span>
          <h2>
            Ship {levelId} <span className="pr-num">#{prNumber}</span>
          </h2>
          <p className="pr-branch">
            <code>dev/{levelId.split('-')[0]}</code> → <code>main</code> · <span className="add">+1 developer</span>{' '}
            <span className="del">−{crashes} {crashes === 1 ? 'life' : 'lives'}</span>
          </p>
          <p className="pr-build" title="Every run is a different day. This number is the day you got.">
            build <code>#{buildNumber(seed)}</code>
          </p>
        </header>

        <ul className="pr-checks">
          <li>
            <span className={crashes ? 'x' : 'ok'}>{crashes ? '✗' : '✓'}</span>
            <span>Crashes</span>
            <strong>{crashes}</strong>
            <span className="pr-best">{newBestCrashes ? <em>new best</em> : `best ${best!.crashes}`}</span>
          </li>
          <li>
            <span className="ok">✓</span>
            <span>Time</span>
            <strong>{formatTime(timeMs)}</strong>
            <span className="pr-best">{newBestTime ? <em>new best</em> : `best ${formatTime(best!.timeMs)}`}</span>
          </li>
        </ul>

        <div className="pr-review">
          <span className="pr-avatar" aria-hidden="true">SD</span>
          <div>
            <p className="pr-reviewer">senior-dev approved these changes</p>
            <p className="pr-comment">{review}</p>
          </div>
        </div>

        {result.marks.length > 0 && (
          <figure className="pr-heat" title="Where the day got you">
            <figcaption>post-mortem: where it crashed</figcaption>
            <svg viewBox={`0 0 ${result.size[0]} ${result.size[0] / 10}`} role="img" aria-label={`${crashes} crashes along the road`}>
              <rect width={result.size[0]} height={result.size[0] / 10} />
              <line x1="0" x2={result.size[0]} y1={result.size[0] / 20} y2={result.size[0] / 20} />
              {result.marks.map(([x], i) => (
                <circle key={i} cx={x} cy={result.size[0] / 20} r={result.size[0] / 40} />
              ))}
            </svg>
          </figure>
        )}

        <footer className="pr-actions">
          <button onClick={next.go} autoFocus>
            {next.label} ▶ <kbd>Enter</kbd>
          </button>
          <button className="ghost" onClick={onRetry}>
            Retry <kbd>R</kbd>
          </button>
          <button className="ghost" onClick={(e) => void share(e.currentTarget)}>
            {shared || 'Share ↗'}
          </button>
          <button className="ghost" onClick={onExit}>
            Title <kbd>Esc</kbd>
          </button>
        </footer>
      </section>
    </div>
  )
}
