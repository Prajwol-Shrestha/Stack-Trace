import { useEffect } from 'react'
import { isTouch } from '../systems/input'

export function Title({ onStart }: { onStart: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') onStart()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onStart])

  return (
    <main className="title">
      <section className="term" aria-label="Stack Trace title screen">
        <header className="term-bar">
          <span className="dot red" />
          <span className="dot amber" />
          <span className="dot green" />
          <span className="term-name">zsh — ~/kathmandu/office</span>
        </header>

        <div className="term-body">
          <p className="cmd">
            <span className="prompt">~/office $</span> ./ship.sh --prod
          </p>
          <ul className="checks">
            <li>
              checking deadline <span className="leader" /> <span className="warn">today, 17:00 NPT</span>
            </li>
            <li>
              checking tests <span className="leader" /> <span className="muted">skipped</span>
            </li>
            <li>
              checking road to office <span className="leader" /> <span className="err">???</span>
            </li>
          </ul>

          <h1 className="logo">STACK TRACE</h1>
          <p className="tagline">Ship it or crash trying.</p>

          <button className="start" onClick={onStart} autoFocus>
            <span>▶ Start Monday</span>
            {!isTouch && <kbd>Enter</kbd>}
          </button>

          {isTouch ? (
            <p className="controls">◀ ▶ bottom left to move · ⤒ bottom right to jump (hold for higher) · ↺ restart · turn your phone sideways</p>
          ) : (
          <dl className="controls">
            <div><dt><kbd>←</kbd><kbd>→</kbd> / <kbd>A</kbd><kbd>D</kbd></dt><dd>move</dd></div>
            <div><dt><kbd>Space</kbd> / <kbd>W</kbd> / <kbd>↑</kbd></dt><dd>jump (hold for higher)</dd></div>
            <div><dt><kbd>R</kbd></dt><dd>restart</dd></div>
            <div><dt><kbd>M</kbd></dt><dd>mute</dd></div>
            <div><dt><kbd>Esc</kbd></dt><dd>back to title</dd></div>
          </dl>
          )}
        </div>
      </section>
      <footer className="title-foot">v0.1.0 · works on my machine</footer>
    </main>
  )
}
