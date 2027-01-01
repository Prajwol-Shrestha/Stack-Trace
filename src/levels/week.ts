import type { LevelData } from './level'
import monday01 from './monday-01.json'
import tuesday01 from './tuesday-01.json'
import wednesday01 from './wednesday-01.json'
import thursday01 from './thursday-01.json'
import friday01 from './friday-01.json'
import weekend01 from './weekend-01.json'
import saturday01 from './saturday-01.json'

/** One level per day, in order. The Sprint Retro comes after the last one. */
export interface Day {
  id: string // also the git branch on the results card: dev/<id>
  name: string // the title card: MONDAY
  level: LevelData
}

// JSON imports are typed from their contents (an empty trap list types as never[]); the scene checks levels at load.
const asLevel = (json: unknown) => json as LevelData

export const WEEK: Day[] = [
  { id: 'monday', name: 'Monday', level: asLevel(monday01) },
  { id: 'tuesday', name: 'Tuesday', level: asLevel(tuesday01) },
  { id: 'wednesday', name: 'Wednesday', level: asLevel(wednesday01) },
  { id: 'thursday', name: 'Thursday', level: asLevel(thursday01) },
  { id: 'friday', name: 'Friday', level: asLevel(friday01) },
]

/** The bonus day: not part of the week (the retro doesn't wait for it). Unlocks after the retro. */
export const WEEKEND: Day = { id: 'weekend', name: 'Weekend', level: asLevel(weekend01) }

/** The second bonus day, that same evening: a hotfix at a wedding. Unlocks after the Weekend. */
export const SATURDAY: Day = { id: 'saturday', name: 'Saturday', level: asLevel(saturday01) }
