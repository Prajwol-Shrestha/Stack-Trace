import { useState } from 'react'
import type { LevelResult } from './game/events'
import { WEEK } from './levels/week'
import { finishDay, getWeek, newWeek, type WeekProgress } from './systems/save'
import { Brief } from './ui/Brief'
import { DayChange } from './ui/DayChange'
import { Game } from './ui/Game'
import { Retro } from './ui/Retro'
import { Title } from './ui/Title'

type Screen =
  | { name: 'title' }
  | { name: 'story'; day: number; walkHome: boolean }
  | { name: 'brief'; day: number }
  | { name: 'play'; day: number }
  | { name: 'retro' }

/** Crashes from the days before this one: the belly remembers the whole week. */
const carriedInto = (day: number, week: WeekProgress) => WEEK.slice(0, day).reduce((n, d) => n + (week.days[d.id]?.crashes ?? 0), 0)

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'title' })
  const [week, setWeek] = useState(getWeek)
  const toTitle = () => setScreen({ name: 'title' })
  const startDay = (day: number) => setScreen({ name: 'story', day, walkHome: false })

  switch (screen.name) {
    case 'title':
      return (
        <Title
          week={week}
          onPlay={startDay}
          onNewWeek={() => (newWeek(), setWeek(getWeek()), startDay(0))}
          onRetro={() => setScreen({ name: 'retro' })}
        />
      )
    case 'story':
      return <DayChange day={WEEK[screen.day]} index={screen.day} walkHome={screen.walkHome} onDone={() => setScreen({ name: 'brief', day: screen.day })} />
    case 'brief':
      return <Brief level={WEEK[screen.day].level} onGo={() => setScreen({ name: 'play', day: screen.day })} />
    case 'play': {
      const { day } = screen
      const last = day === WEEK.length - 1
      return (
        <Game
          key={day}
          level={WEEK[day].level}
          carried={carriedInto(day, week)}
          onComplete={(r: LevelResult) => setWeek(finishDay(day, WEEK[day].id, { crashes: r.crashes, timeMs: r.timeMs }, WEEK.length))}
          next={{
            label: last ? 'Sprint Retro' : WEEK[day + 1].name,
            go: () => setScreen(last ? { name: 'retro' } : { name: 'story', day: day + 1, walkHome: true }),
          }}
          onExit={toTitle}
        />
      )
    }
    case 'retro':
      return <Retro week={week} onExit={toTitle} />
  }
}
