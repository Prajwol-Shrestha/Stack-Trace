// Death messages, written as stack traces. Each cause has a few so repeat crashes stay funny.

export type CrashCause = 'pit' | 'rebar' | 'knees' | 'microbus' | 'cow' | 'restart'

const MESSAGES: Record<CrashCause, [error: string, message: string][]> = {
  pit: [
    ['NullReferenceError', 'road is null'],
    ['RoadNotFoundError', '404: road not found'],
    ['SegmentationFault', 'fell between two road segments'],
    ['OffByOneError', 'the road ended one tile earlier than expected'],
  ],
  rebar: [
    ['UnfinishedFloorError', "rebar left for the 'next floor', since 2014"],
    ['TechnicalDebtException', 'someone will finish this roof later. Not today.'],
    ['RebarError', 'scope: next floor. Status: you.'],
  ],
  knees: [
    ['KneeError', 'ten years of sitting, one drop too many'],
    ['DeprecatedJointWarning', 'knees reached end of life, no LTS available'],
    ['PostureException', 'landed the way you sit: badly'],
    ['StackOverflowError', 'you, stacked on your own knees'],
  ],
  microbus: [
    ['RightOfWayException', 'the microbus has it. It always has it.'],
    ['CapacityError', "conductor said there was space"],
    ['UnhandledPromiseRejection', 'the bus promised it would stop'],
  ],
  cow: [
    ['CowException', 'lol, a cow headbutted you and you died'],
    ['BlockerEscalation', 'lol, the Blocker escalated. Directly to your face.'],
    ['PermissionDenied', 'this cow has root. You do not. lol'],
  ],
  restart: [
    ['ManualRestartError', 'turned it off and on again'],
    ['SIGINT', 'developer pressed Ctrl+C on themselves'],
  ],
}

export function stackTrace(cause: CrashCause, crashes: number, levelId: string, tile: [number, number], checkpoint: number): string {
  const pool = MESSAGES[cause]
  const [error, message] = pool[crashes % pool.length]
  return [
    `${error}: ${message}`,
    `    at ${levelId} (tile ${tile[0]}, ${tile[1]})`,
    `    at ${checkpoint < 0 ? 'spawn' : `checkpoint ${checkpoint + 1}`}`,
    `    at Developer.ship (monday.ts:8:47)`,
  ].join('\n')
}
