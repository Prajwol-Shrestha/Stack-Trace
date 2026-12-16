// Death messages, written as stack traces. Each cause has a few so repeat crashes stay funny.

export type CrashCause = 'pit' | 'rebar' | 'knees' | 'microbus' | 'cow' | 'puddle' | 'hallucination' | 'deprecated' | 'flaky' | 'bots' | 'legacy' | 'typosquat' | 'lgtm' | 'progress' | 'prodDown' | 'friday' | 'monkey' | 'bridge' | 'womm' | 'popup' | 'freeze' | 'escalated' | 'dns' | 'sinkhole' | 'overlay' | 'tank' | 'wires' | 'brick' | 'restart'

const MESSAGES: Record<CrashCause, [error: string, message: string][]> = {
  pit: [
    ['NullReferenceError', 'road is null'],
    ['RoadNotFoundError', '404: road not found'],
    ['SegmentationFault', 'fell between two road segments'],
    ['OffByOneError', 'the road ended one tile earlier than expected'],
  ],
  rebar: [
    ['UnfinishedFloorError', "rebar left out for the 'next floor', since 2014"],
    ['RoadmapException', 'floor 4 is on the roadmap. You are on the rebar.'],
    ['TechnicalDebtException', 'someone will finish this roof later. Not today. Not ever.'],
    ['FundingPendingError', 'the next floor goes up when the son abroad sends money. You went up first.'],
    ['TetanusWarning', 'rusty, uncapped, and older than the codebase'],
    ['WontFixError', 'rebar reported in 2016. Closed: works as intended.'],
    ['ScopeCreepException', 'started as one floor. The rebar is for floors 2 to 6.'],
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
  puddle: [
    ['DeepWaterException', 'that puddle was a pothole. It is always a pothole.'],
    ['MonsoonError', 'assumed puddle depth: 2 cm. Actual: yes.'],
    ['FloodedRoadWarning', 'the road is under there. Somewhere.'],
  ],
  hallucination: [
    ['HallucinationError', 'the road was described with total confidence. It does not exist.'],
    ['VerifiedBadgeException', '✓ verified by: itself'],
    ['CitationNeededError', 'source: "trust me". The model was very sure.'],
    ['ConfidentlyWrongError', '"Great question! Yes, the road continues." It did not.'],
  ],
  deprecated: [
    ['DeprecationWarning', 'this platform is no longer supported. Neither are you.'],
    ['EndOfLifeError', 'LTS ended 4 seconds ago. Please migrate to v5 (also deprecated).'],
    ['BreakingChangeError', 'the new version removed the floor. See migration guide (404).'],
    ['SunsetException', 'retired in 30 days. Today was day 30.'],
  ],
  flaky: [
    ['FlakyTestError', 'passed locally. Passed in CI. Failed under you.'],
    ['RetryExhausted', 're-ran it 3 times. It failed the 4th, while you stood on it.'],
    ['QuarantinedTest', 'marked @flaky in 2021. Still in the critical path.'],
  ],
  bots: [
    ['CredentialLeakError', 'your key was public for 4 seconds. The bots needed 3.'],
    ['SecretScanningAlert', 'a scraper found the key before you did. And then you.'],
    ['RateLimitedByBots', 'the free-tier crypto miners send their thanks'],
  ],
  legacy: [
    ['LegacyCodeException', 'it said do not touch. It worked. Now it doesn\'t.'],
    ['ChestertonsFenceError', 'nobody knew why it was there. Now everybody does.'],
    ['UndocumentedBehavior', 'that door was holding up the billing system'],
  ],
  typosquat: [
    ['TyposquatError', 'installed left-padd. It installed a miner. And you, into the pit.'],
    ['SupplyChainAttack', 'one extra letter, 40 million weekly downloads'],
    ['MalwareDetected', 'the README said "totally legit". It was not.'],
  ],
  lgtm: [
    ['LGTMException', 'approved 4,012 lines without reading. So did the trapdoor.'],
    ['RubberStampError', '"looks good to me" — it did not look'],
    ['ProductionIncident', 'merged on approval. Reverted on fire.'],
  ],
  progress: [
    ['ProgressStuckError', '99% for 40 minutes. The last 1% was a cliff.'],
    ['TimeoutError', 'estimated time remaining: about 2 minutes (for the last hour)'],
    ['DeployHangError', 'stuck at 99%. You were not.'],
  ],
  prodDown: [
    ['ProductionOutage', 'P1. Everything is on fire, including the floor.'],
    ['IncidentEscalation', 'you stopped to read the alert. The floor did not.'],
    ['CascadingFailure', 'one service fell over, then the next, then you'],
  ],
  friday: [
    ['FridayDeployError', 'deployed at 4:55 PM on a Friday. Weekend: cancelled.'],
    ['YOLODeployException', 'skipped CI "just this once". It was not just this once.'],
    ['HotfixRequired', 'the shortcut was a shortcut to the incident channel'],
  ],
  monkey: [
    ['PhoneStolenError', 'a monkey took your phone. The pager is still going off, in its hand.'],
    ['OnCallHandoffException', 'incident reassigned to: 🐒'],
    ['TempleTaxError', 'the monkey wanted your phone more than you did'],
  ],
  bridge: [
    ['UnhandledPageError', 'you stopped to read the page. The bridge did not wait.'],
    ['RopeBridgeTimeout', 'acked the alert, lost the plank'],
    ['ServiceDegraded', 'single plank of failure'],
  ],
  womm: [
    ['WorksOnMyMachineError', 'it worked on localhost. This is not localhost.'],
    ['EnvironmentMismatch', 'prod has a different Node version, a different OS, and a different floor'],
    ['ItWorkedYesterday', 'same code as last time. Different result. Welcome to prod.'],
  ],
  popup: [
    ['ForcedUpdateError', 'restarting to install update 1 of 47. Do not turn off your computer.'],
    ['UnsavedChangesLost', 'you clicked the big blue button. Everyone clicks the big blue button.'],
    ['DarkPatternException', '"Later" was the small grey one'],
  ],
  freeze: [
    ['CodeFreezeException', 'the freeze started 5 minutes ago. You were mid-deploy.'],
    ['ChangeFreezeViolation', 'no changes after Thursday. It is Friday. You are a change.'],
    ['DeployBlockedError', 'paused by: release manager. Reason: vibes.'],
  ],
  dns: [
    ['NXDOMAIN', 'it was DNS. It is always DNS.'],
    ['DNSResolutionError', '"it can\u2019t be DNS" (it was DNS)'],
    ['SERVFAIL', 'hit by a DNS error. Propagation: up to 48 hours.'],
  ],
  sinkhole: [
    ['PipelineError', 'the pipeline crew dug here in 2019. They\u2019ll fill it in next fiscal year.'],
    ['RoadNotFound', 'it looked like road. So did the last PR.'],
    ['UndefinedBehavior', 'the road was there. Then it was a hole. Both are valid.'],
  ],
  wires: [
    ['LiveWireException', 'nobody knows whose cable that is. Now it knows you.'],
    ['UnownedResourceError', '40 cables, 3 ISPs, 0 owners. 1 developer.'],
    ['ShortCircuit', 'you jumped. The wires were already there. They always are.'],
  ],
  brick: [
    ['ConstructionInProgress', 'he shouted. You kept running. He has done this before.'],
    ['DroppedPacket', 'one brick, delivered from the 4th floor. Latency: 0.4 s.'],
    ['UncaughtBrickException', 'the scaffolding is bamboo. The brick is not.'],
  ],
  tank: [
    ['WaterTankException', '1000 litres, tied on with wire in 2011. Today was the day.'],
    ['DependencyFell', 'it held for 14 years. It was waiting for you.'],
    ['GravityError', 'the tank was load-bearing. Your head was not.'],
  ],
  overlay: [
    ['ClickInterceptedError', 'element <div class="overlay"> would receive the click'],
    ['ZIndexWar', 'z-index: 9999 vs your head. z-index won.'],
    ['InvisibleElementException', 'opacity: 0 is not display: none'],
  ],
  escalated: [
    ['IncidentEscalated', 'no signal for 6 s. The VP of Engineering has joined the call.'],
    ['PagerTimeout', 'page not acknowledged. Escalation policy: everyone.'],
    ['SLABreach', 'one bar of signal was all it needed'],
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
    `    at Developer.ship (${levelId.split('-')[0]}.ts:8:47)`,
  ].join('\n')
}
