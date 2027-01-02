import type { TrapDef } from '../levels/level'
import { Coffee } from './Coffee'
import { Cow } from './Cow'
import { Deadline } from './Deadline'
import { Approve } from './Approve'
import { Bridge } from './Bridge'
import { Deprecated } from './Deprecated'
import { Dns } from './Dns'
import { Freeze } from './Freeze'
import { FridayDeploy } from './FridayDeploy'
import { Monkey } from './Monkey'
import { Baja } from './Baja'
import { Relative } from './Relative'
import { Landslide } from './Landslide'
import { Khasi } from './Khasi'
import { Ping } from './Ping'
import { Kukur } from './Kukur'
import { Deusi } from './Deusi'
import { Patake } from './Patake'
import { Police } from './Police'
import { Jatra } from './Jatra'
import { Timezone } from './Timezone'
import { CiDoor } from './CiDoor'
import { Dependabot } from './Dependabot'
import { Tempo } from './Tempo'
import { Fuel } from './Fuel'
import { Phishing } from './Phishing'
import { Autocomplete } from './Autocomplete'
import { VibeBridge } from './VibeBridge'
import { NewModel } from './NewModel'
import { DependencyHell } from './DependencyHell'
import { Npc } from './Npc'
import { MigrationBridge } from './MigrationBridge'
import { Rewrite } from './Rewrite'
import { MfaGate } from './MfaGate'
import { GiftCards } from './GiftCards'
import { EyeStrain } from './EyeStrain'
import { Stretch } from './Stretch'
import { Chair } from './Chair'
import { TokenLimit } from './TokenLimit'
import { NoSignal } from './NoSignal'
import { Overlay } from './Overlay'
import { PopRebar } from './PopRebar'
import { Sinkhole } from './Sinkhole'
import { Tank } from './Tank'
import { Wires } from './Wires'
import { Ticket } from './Ticket'
import { Outage } from './Outage'
import { QuickCall } from './QuickCall'
import { Autocorrect } from './Autocorrect'
import { NpmInstall } from './NpmInstall'
import { MergeConflict } from './MergeConflict'
import { OffByOne } from './OffByOne'
import { InfiniteLoop } from './InfiniteLoop'
import { FormatOnSave } from './FormatOnSave'
import { GitRebase } from './GitRebase'
import { Brick } from './Brick'
import { Popup } from './Popup'
import { ProdDown } from './ProdDown'
import { Progress } from './Progress'
import { Womm } from './Womm'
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
import { LiveWire } from './LiveWire'
import { Pole } from './Pole'
import { Ransomware } from './Ransomware'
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
  womm: Womm,
  popup: Popup,
  freeze: Freeze,
  // Weekend
  monkey: Monkey,
  bridge: Bridge,
  noSignal: NoSignal,
  // Saturday
  baja: Baja,
  relative: Relative,
  // Dashain
  landslide: Landslide,
  khasi: Khasi,
  ping: Ping,
  // Tihar
  kukur: Kukur,
  deusi: Deusi,
  patake: Patake,
  // Wednesday, later
  autocomplete: Autocomplete,
  vibeBridge: VibeBridge,
  newModel: NewModel,
  dependencyHell: DependencyHell,
  npc: Npc,
  migration: MigrationBridge,
  rewrite: Rewrite,
  // Thursday, later
  mfaGate: MfaGate,
  giftCards: GiftCards,
  // The developer's body, later
  eyeStrain: EyeStrain,
  stretch: Stretch,
  chair: Chair,
  // Sprint 2
  phishing: Phishing,
  tokenLimit: TokenLimit,
  police: Police,
  jatra: Jatra,
  tz: Timezone,
  ciDoor: CiDoor,
  dependabot: Dependabot,
  tempo: Tempo,
  fuel: Fuel,
  // Ambushes
  sinkhole: Sinkhole,
  popRebar: PopRebar,
  overlay: Overlay,
  tank: Tank,
  wires: Wires,
  ticket: Ticket,
  outage: Outage,
  quickCall: QuickCall,
  autocorrect: Autocorrect,
  npmInstall: NpmInstall,
  mergeConflict: MergeConflict,
  offByOne: OffByOne,
  infiniteLoop: InfiniteLoop,
  formatOnSave: FormatOnSave,
  gitRebase: GitRebase,
  brick: Brick,
  liveWire: LiveWire,
  pole: Pole,
  ransomware: Ransomware,
} satisfies Record<string, new (ctx: TrapContext, def: TrapDef) => Trap>

export function createTrap(ctx: TrapContext, def: TrapDef): Trap {
  const T = TRAP_TYPES[def.type as keyof typeof TRAP_TYPES]
  if (!T) throw new Error(`Unknown trap type "${def.type}". Known: ${Object.keys(TRAP_TYPES).join(', ')}`)
  return new T(ctx, def)
}
