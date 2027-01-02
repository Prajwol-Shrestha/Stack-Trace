import { useEffect, useRef, useState } from 'react'
import { PLAYER, TILE, VIEW } from '../config'
import { city, cow, DEV_TEXTURE_WIDTH, developer, haze, hills, LAYERS, peaks, sky, tiles } from '../game/art'
import { BONUS, WEEK } from '../levels/week'
import { isTouch } from '../systems/settings'
import { buildNumber, dailySeed, fixedSeed, playBuild } from '../systems/random'
import { invite, partyAvailable, partyOnline, room } from '../systems/party'
import type { WeekProgress } from '../systems/save'
import { Help } from './Help'
import { PartyPanel } from './Party'
import { usePoll } from './usePoll'

/** Kathmandu runs on UTC+5:45. The deadline is always 17:00, and Saturday is the day off. */
const NPT_OFFSET_MIN = 345
function deadline(): { text: string; tone: string } {
  const npt = new Date(Date.now() + NPT_OFFSET_MIN * 60_000) // read with getUTC*
  if (npt.getUTCDay() === 6) return { text: 'none, it’s Saturday', tone: 'muted' }
  const left = 17 * 60 - (npt.getUTCHours() * 60 + npt.getUTCMinutes())
  if (left <= 0) return { text: 'missed (17:00 NPT)', tone: 'err' }
  return { text: `17:00 NPT, in ${Math.floor(left / 60)}h ${left % 60}m`, tone: 'warn' }
}

/** Monday's road at dusk behind the terminal, drawn with the game's own art (no Phaser needed). */
function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current?.getContext('2d')
    if (!c) return
    const { width: W, height: H } = VIEW
    const layer = (w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) => {
      const o = document.createElement('canvas') // own canvas: some layers composite over themselves
      o.width = w
      o.height = h
      const oc = o.getContext('2d')
      if (oc) draw(oc, w, h)
      return o
    }
    sky(c, W, H)
    const far = [peaks, hills, city]
    LAYERS.forEach((l, i) => c.drawImage(layer(W, l.h, far[i]), 0, l.y))
    const road = H - TILE * 2
    const t = layer(TILE * 2, TILE, tiles)
    for (let x = 0; x < W; x += TILE) {
      c.drawImage(t, 0, 0, TILE, TILE, x, road, TILE, TILE)
      c.drawImage(t, TILE, 0, TILE, TILE, x, road + TILE, TILE, TILE)
    }
    c.drawImage(layer(64, 40, cow), 190, road - 40)
    c.drawImage(layer(DEV_TEXTURE_WIDTH, PLAYER.height, developer(0)), 740, road - PLAYER.height)
    haze(c, W, H)
  }, [])
  return <canvas ref={ref} className="title-scene" width={VIEW.width} height={VIEW.height} aria-hidden="true" />
}

export function Title({ week, onPlay, onNewWeek, onRetro }: { week: WeekProgress; onPlay: (day: number) => void; onNewWeek: () => void; onRetro: () => void }) {
  const started = week.reached > 0 || week.done
  const due = usePoll(deadline, 30_000)
  const [party, setParty] = useState(!!invite)
  const [help, setHelp] = useState(false)

  // The big button. Once the week is done, the daily challenge is the reason to come back, not replaying Friday.
  const daily = fixedSeed === dailySeed()
  const primary =
    week.done && fixedSeed === null && !room
      ? { label: '📅 Play today’s challenge', run: () => playBuild(dailySeed()) }
      : week.done && fixedSeed !== null
        ? { label: `▶ ${daily ? 'Today’s challenge' : 'Shared level'} · Monday`, run: () => onPlay(0) }
        : { label: week.done ? '▶ Play Friday again' : started ? `▶ Continue · ${WEEK[week.reached].name}` : '▶ Start Monday', run: () => onPlay(week.reached) }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !help && !e.repeat && !e.isComposing && !['BUTTON', 'INPUT', 'SUMMARY'].includes(document.activeElement?.tagName ?? '')) primary.run() // a focused control handles its own Enter
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const startOver = () => {
    if (confirm('Clear your week and start again from Monday? Your crash count resets.')) onNewWeek()
  }

  return (
    <main className="title">
      <Backdrop />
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
              checking deadline <span className="leader" /> <span className={due.tone}>{due.text}</span>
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
          <p className="pitch">
            Get to the office and ship your work, Monday to Friday. The road lies: anything can be a trap. Every crash teaches you one.
          </p>

          <button className="start" onClick={primary.run} autoFocus>
            <span>{primary.label}</span>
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
              {week.done &&
                BONUS.map(
                  (d, i) =>
                    (i === 0 || week.days[BONUS[i - 1].id] || week.days[d.id]) && (
                      <button key={d.id} onClick={() => onPlay(WEEK.length + i)} title={d.blurb}>
                        {week.days[d.id] ? '✓ ' : '★ '}
                        {d.name}
                      </button>
                    ),
                )}
            </nav>
          )}

          {!room && (fixedSeed !== null || !week.done || partyAvailable) && (
            <p className="title-build">
              {fixedSeed === null ? (
                !week.done && (
                  <button onClick={() => playBuild(dailySeed())} title="Everyone gets the same traps today. Compare crashes with friends.">
                    📅 Daily challenge
                  </button>
                )
              ) : (
                <>
                  <span>{daily ? '📅 Playing today’s challenge' : `Playing a shared level (#${buildNumber(fixedSeed)})`}</span>
                  {!daily && <button onClick={() => playBuild(dailySeed())}>📅 Today’s challenge</button>}
                  <button onClick={() => playBuild(null)}>🎲 Back to random traps</button>
                </>
              )}
              {partyAvailable && (
                <button onClick={() => setParty(!party)} aria-expanded={party} aria-controls="party-panel">
                  🎉 Play with friends{partyOnline ? '' : ' (same Wi-Fi)'}
                </button>
              )}
            </p>
          )}

          {partyAvailable && (room || party) && (
            <div className="party-box" id="party-panel">
              <PartyPanel />
            </div>
          )}

          {isTouch ? (
            <p className="controls controls-touch">◀ ▶ bottom left to move · ⤒ bottom right to jump (hold for higher) · ↺ restart · turn your phone sideways</p>
          ) : (
            <p className="controls">
              <span><kbd>←</kbd><kbd>→</kbd> or <kbd>A</kbd><kbd>D</kbd> move</span>
              <span><kbd>Space</kbd> or <kbd>W</kbd> jump (hold to go higher)</span>
              <span><kbd>R</kbd> restart</span>
              <span><kbd>M</kbd> mute</span>
              <span><kbd>Esc</kbd> back here</span>
            </p>
          )}

          <p className="title-links">
            <button onClick={() => setHelp(true)}>How to play</button>
            {week.done && <button onClick={onRetro}>Week review</button>}
            {started && <button onClick={startOver} title="Back to Monday; your crash count is cleared">Start over</button>}
          </p>
        </div>
      </section>
      <Help open={help} onClose={() => setHelp(false)} />
      <footer className="title-foot">v0.1.0 · works on my machine</footer>
    </main>
  )
}
