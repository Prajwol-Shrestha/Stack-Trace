import type { TrapDef } from '../levels/level'
import { Coffee } from './Coffee'
import { Cow } from './Cow'
import { Deadline } from './Deadline'
import { Approve } from './Approve'
import { Bridge } from './Bridge'
import { Deprecated } from './Deprecated'
import { Dns } from './Dns'
import { FridayDeploy } from './FridayDeploy'
import { Monkey } from './Monkey'
import { ProdDown } from './ProdDown'
import { Progress } from './Progress'
import { EnvLeak } from './EnvLeak'
import { Flaky } from './Flaky'
import { Legacy } from './Legacy'
import { Typosquat } from './Typosquat'
import { Hallucination } from './Hallucination'
import { Estimate } from './Estimate'
import { Meeting } from './Meeting'
import { Puddle } from './Puddle'
import { SmallChange } from './SmallChange'
import { DoneFlag } from './DoneFlag'
import { Microbus } from './Microbus'
import { TechDebt } from './TechDebt'
import type { Trap, TrapContext } from './Trap'

/** Every trap type a level's JSON can name. Add new traps here. */
const TRAP_TYPES = {
  techDebt: TechDebt,
  cow: Cow,
  microbus: Microbus,
  doneFlag: DoneFlag,
  // Tuesday
  puddle: Puddle,
  coffee: Coffee,
  meeting: Meeting,
  estimate: Estimate,
  deadline: Deadline,
  smallChange: SmallChange,
  // Wednesday
  hallucination: Hallucination,
  deprecated: Deprecated,
  // Thursday
  flaky: Flaky,
  envLeak: EnvLeak,
  legacy: Legacy,
  typosquat: Typosquat,
  approve: Approve,
  // Friday
  progress: Progress,
  prodDown: ProdDown,
  fridayDeploy: FridayDeploy,
  dns: Dns,
  // Weekend
  monkey: Monkey,
  bridge: Bridge,
} satisfies Record<string, new (ctx: TrapContext, def: TrapDef) => Trap>

export function createTrap(ctx: TrapContext, def: TrapDef): Trap {
  const T = TRAP_TYPES[def.type as keyof typeof TRAP_TYPES]
  if (!T) throw new Error(`Unknown trap type "${def.type}". Known: ${Object.keys(TRAP_TYPES).join(', ')}`)
  return new T(ctx, def)
}
