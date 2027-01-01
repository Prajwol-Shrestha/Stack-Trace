import { lazy, Suspense, useState } from 'react'
import type { LevelResult } from './game/events'
import { SATURDAY, WEEK, WEEKEND } from './levels/week'
import { finishDay, getWeek, newWeek, type WeekProgress } from './systems/save'
import { Brief } from './ui/Brief'
import { DayChange } from './ui/DayChange'
import { Retro } from './ui/Retro'
import { Title } from './ui/Title'

// Phaser is most of the download: load it only when a day starts, while the day card and the PM's brief play.
const loadGame = () => import('./ui/Game')
const Game = lazy(() => loadGame().then((m) => ({ default: m.Game })))

type Screen =
  | { name: 'title' }
  | { name: 'story'; day: number; walkHome: boolean }
  | { name: 'brief'; day: number }
  | { name: 'play'; day: number }
  | { name: 'retro' }

/** Every playable day by index: the week, then the bonus days (Weekend, then Saturday evening). */
const DAYS = [...WEEK, WEEKEND, SATURDAY]

/** Crashes from the days before this one: the belly remembers the whole week. */
const carriedInto = (day: number, week: WeekProgress) => WEEK.slice(0, day).reduce((n, d) => n + (week.days[d.id]?.crashes ?? 0), 0)

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'title' })
  const [week, setWeek] = useState(getWeek)
  const toTitle = () => setScreen({ name: 'title' })
  const startDay = (day: number) => (void loadGame(), setScreen({ name: 'story', day, walkHome: false }))

  switch (screen.name) {
    case 'title':
      return (
        <Title
          week={week}
          onPlay={startDay}
          onNewWeek={() => (newWeek(), setWeek(getWeek()), startDay(0))}
          onRetro={() => setScreen({ name: 'retro' })}
          onWeekend={() => startDay(WEEK.length)}
        />
      )
    case 'story':
      return <DayChange day={DAYS[screen.day]} index={screen.day} walkHome={screen.walkHome} onDone={() => setScreen({ name: 'brief', day: screen.day })} />
    case 'brief':
      return <Brief level={DAYS[screen.day].level} onGo={() => setScreen({ name: 'play', day: screen.day })} />
    case 'play': {
      const { day } = screen
      const last = day === WEEK.length - 1
      const bonus = day >= WEEK.length
      const more = day < DAYS.length - 1 // the Weekend leads on to Saturday evening
      return (
        <Suspense fallback={null}>
          <Game
            key={day}
            level={DAYS[day].level}
            carried={carriedInto(day, week)}
            onComplete={(r: LevelResult) => setWeek(finishDay(DAYS[day].id, { crashes: r.crashes, timeMs: r.timeMs }))}
            next={
              bonus
                ? more
                  ? { label: DAYS[day + 1].name, go: () => setScreen({ name: 'story', day: day + 1, walkHome: false }) }
                  : { label: 'Back to title', go: toTitle }
                : { label: last ? 'Sprint Retro' : WEEK[day + 1].name, go: () => setScreen(last ? { name: 'retro' } : { name: 'story', day: day + 1, walkHome: true }) }
            }
            onExit={toTitle}
          />
        </Suspense>
      )
    }
    case 'retro':
      return <Retro week={week} onExit={toTitle} onWeekend={() => startDay(WEEK.length)} />
  }
}
