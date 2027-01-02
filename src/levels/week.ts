import type { LevelData } from './level'
import monday01 from './monday-01.json'
import tuesday01 from './tuesday-01.json'
import wednesday01 from './wednesday-01.json'
import thursday01 from './thursday-01.json'
import friday01 from './friday-01.json'
import weekend01 from './weekend-01.json'
import saturday01 from './saturday-01.json'
import dashain01 from './dashain-01.json'
import tihar01 from './tihar-01.json'
import sprint201 from './sprint2-01.json'

/** One level per day, in order. The Sprint Retro comes after the last one. */
export interface Day {
  id: string // also the git branch on the results card: dev/<id>
  name: string // the title card: MONDAY
  blurb?: string // bonus days: the title button's tooltip
  patch?: string[] // the day card's fake patch notes
  level: LevelData
}

// JSON imports are typed from their contents (an empty trap list types as never[]); the scene checks levels at load.
const asLevel = (json: unknown) => json as LevelData

export const WEEK: Day[] = [
  { id: 'monday', name: 'Monday', level: asLevel(monday01), patch: ['Added: road to the office.', 'Known issue: cow. Cow will not be fixed.'] },
  { id: 'tuesday', name: 'Tuesday', level: asLevel(tuesday01), patch: ['Added: estimates. All estimates are now 2 days.', 'Fixed: yesterday\'s pothole. Moved it 3 m.'] },
  { id: 'wednesday', name: 'Wednesday', level: asLevel(wednesday01), patch: ['Updated: model to v7.3-turbo-preview. Benchmarks: up.', 'Deprecated: yesterday\'s model. Also today\'s, by lunch.'] },
  { id: 'thursday', name: 'Thursday', level: asLevel(thursday01), patch: ['Security: rotated all keys. Keys are in the README.', 'Added: 2FA. Codes expire before you read them.'] },
  { id: 'friday', name: 'Friday', level: asLevel(friday01), patch: ['Deploy freeze lifted for \'one small change\'.', 'Rollback plan: hope.'] },
]

/** The bonus day, Saturday: not part of the week (the retro doesn't wait for it). Unlocks after the retro. */
export const WEEKEND: Day = { id: 'weekend', name: 'Saturday', blurb: 'Bonus day: on call on a mountain trail', level: asLevel(weekend01), patch: ['Added: on-call rotation. You are the rotation.', 'Signal: 1 bar, on the ridge, if you hold the phone up.'] }

/** The second bonus day, Sunday: a hotfix at a wedding. Unlocks after the trek. */
export const SATURDAY: Day = { id: 'saturday', name: 'Sunday', blurb: 'Bonus day: a hotfix at a wedding', level: asLevel(saturday01), patch: ['Hotfix: login. Tested on: the wedding wifi.', 'Added: relatives. Cannot be muted.'] }

/** The third: Dashain leave, the bus home, still on call. Unlocks after Saturday. */
export const DASHAIN: Day = { id: 'dashain', name: 'Dashain', blurb: 'Bonus day: the bus home for the festival', level: asLevel(dashain01), patch: ['Leave approved. Laptop also approved.', 'Highway: repaved last year. Landslide: this year.'] }

/** The fourth: Tihar, three weeks on. Laxmi Puja night, and the release still isn't out. Unlocks after Dashain. */
export const TIHAR: Day = { id: 'tihar', name: 'Tihar', blurb: 'Bonus day: Laxmi Puja night, lights on every house', level: asLevel(tihar01), patch: ['Added: lights on every house. Grid: not consulted.', 'Kukur Tihar: every dog garlanded. Still chases bikes.'] }

/** The fifth: back at work the Monday after the release, with the traps the week didn't get to. */
export const SPRINT2: Day = { id: 'sprint2', name: 'Sprint 2', blurb: 'Bonus day: next Monday, the login button is live', level: asLevel(sprint201), patch: ['Released: the login button, 2px left.', 'New: users verifying their login on verify-l0gin.co.'] }

/** The bonus days, in order: each unlocks when the one before it is done (the first, after the week). */
export const BONUS: Day[] = [WEEKEND, SATURDAY, DASHAIN, TIHAR, SPRINT2]
