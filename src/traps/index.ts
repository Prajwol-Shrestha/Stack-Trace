import type { TrapDef } from '../levels/level'
import { Cow } from './Cow'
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
} satisfies Record<string, new (ctx: TrapContext, def: TrapDef) => Trap>

export function createTrap(ctx: TrapContext, def: TrapDef): Trap {
  const T = TRAP_TYPES[def.type as keyof typeof TRAP_TYPES]
  if (!T) throw new Error(`Unknown trap type "${def.type}". Known: ${Object.keys(TRAP_TYPES).join(', ')}`)
  return new T(ctx, def)
}
