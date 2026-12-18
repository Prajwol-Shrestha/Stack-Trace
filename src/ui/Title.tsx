import { useEffect } from 'react'
import { WEEK } from '../levels/week'
import { isTouch } from '../systems/input'
import { buildNumber, dailySeed, fixedSeed, playBuild } from '../systems/random'
import { partyAvailable, room } from '../systems/party'
import type { WeekProgress } from '../systems/save'
import { PartyPanel } from './Party'

export function Title({ week, onPlay, onNewWeek, onRetro, onWeekend }: { week: WeekProgress; onPlay: (day: number) => void; onNewWeek: () => void; onRetro: () => void; onWeekend: () => void }) {
  const started = week.reached > 0 || week.done
  const resume = () => onPlay(week.reached)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !['BUTTON', 'INPUT'].includes(document.activeElement?.tagName ?? '')) resume() // a focused button or field handles its own Enter
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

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

          {partyAvailable && <PartyPanel />}
          {!room && <p className="title-build">
            {fixedSeed === null ? (
              <button onClick={() => playBuild(dailySeed())}>
                📅 Today's build #{buildNumber(dailySeed())}
              </button>
            ) : (
              <>
                <span>
                  Playing build <code>#{buildNumber(fixedSeed)}</code>
                  {fixedSeed === dailySeed() ? ' (today’s)' : ''}
                </span>
                <button onClick={() => playBuild(null)}>🎲 Random builds</button>
              </>
            )}
          </p>}

          <button className="start" onClick={resume} autoFocus>
            <span>{started ? `▶ Continue · ${WEEK[week.reached].name}` : `▶ Start ${WEEK[0].name}`}</span>
            {!isTouch && <kbd>Enter</kbd>}
          </button>

          {started && (
            <nav className="days" aria-label="Replay a day">
              {WEEK.slice(0, week.reached + 1).map((d, i) => (
                <button key={d.id} onClick={() => onPlay(i)} title={`Replay ${d.name}`}>
                  {week.days[d.id] ? '✓ ' : ''}
                  {d.name.slice(0, 3)}
                </button>
              ))}
              {week.done && <button onClick={onRetro}>Retro</button>}
              {week.done && <button onClick={onWeekend} title="Bonus: on call on a mountain trail">{week.days.weekend ? '✓ ' : ''}Wkd</button>}
              <button className="days-new" onClick={onNewWeek} title="Start over from Monday; carried crashes are cleared">
                New week
              </button>
            </nav>
          )}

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
