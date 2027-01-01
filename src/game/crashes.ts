// Death messages, written as stack traces. Each cause has a few so repeat crashes stay funny.

export type CrashCause = 'pit' | 'rebar' | 'knees' | 'microbus' | 'cow' | 'puddle' | 'hallucination' | 'deprecated' | 'flaky' | 'bots' | 'legacy' | 'typosquat' | 'lgtm' | 'progress' | 'prodDown' | 'friday' | 'monkey' | 'bridge' | 'womm' | 'popup' | 'freeze' | 'escalated' | 'dns' | 'sinkhole' | 'overlay' | 'tank' | 'wires' | 'brick' | 'wiresDown' | 'tankFixed' | 'brickAimed' | 'offByOne' | 'loop' | 'format' | 'rebase' | 'ticket' | 'burnout' | 'outage' | 'quickCall' | 'npm' | 'merge' | 'restart' | 'splash' | 'puddleSpread' | 'cowStand' | 'cowMoves' | 'cowCalf' | 'wiresCoil' | 'liveWire' | 'pole' | 'ransomware' | 'fridaySpread' | 'baja' | 'relative' | 'landslide' | 'khasi' | 'phishing' | 'tokenLimit'

const MESSAGES: Record<CrashCause, [error: string, message: string][]> = {
  pit: [
    ["NullReferenceError", "road is null. You did not check."],
    ["RoadNotFoundError", "404: road not found. Did you mean: down?"],
    ["FallThroughError", "case ROAD: // no break"],
    ["OffByOneError", "the road ended one tile earlier than expected"],
    ["CoverageGap", "the road had 94% coverage. You found the other 6%."],
    ["SegmentationFault", "fell between two road segments. Core dumped (it was you)."],
    ["TypeError", "Cannot read properties of undefined (reading 'road')"],
    ["RTFM", "the docs mentioned the gap. Nobody reads the docs."],
    ["ClosedAsDuplicate", "this pit already has an answer (2011, accepted, wrong)"],
  ],
  rebar: [
    ['UnfinishedFloorError', "rebar left out for the 'next floor', since 2014"],
    ['RoadmapException', 'floor 4 is on the roadmap. You are on the rebar.'],
    ['TechnicalDebtException', 'someone will finish this roof later. Not today. Not ever.'],
    ["FundingPendingError", "next floor goes up when the son abroad sends money"],
    ['TetanusWarning', 'rusty, uncapped, and older than the codebase'],
    ['WontFixError', 'rebar reported in 2016. Closed: works as intended.'],
    ['ScopeCreepException', 'started as one floor. The rebar is for floors 2 to 6.'],
    ["SkillIssue", "the rebar was visible. It has been visible since 2014."],
    ["ItsTemporary", "temporary since 2014. Nothing is more permanent."],
  ],
  knees: [
    ['KneeError', 'ten years of sitting, one drop too many'],
    ['DeprecatedJointWarning', 'knees reached end of life, no LTS available'],
    ['PostureException', 'landed the way you sit: badly'],
    ['StackOverflowError', 'you, stacked on your own knees'],
    ["PhysioPending", "physio booked for \"after this sprint\". Which sprint? Yes."],
    ["ErgonomicsDebt", "you bought the ergonomic chair. You never adjusted it."],
  ],
  microbus: [
    ['RightOfWayException', 'the microbus has it. It always has it.'],
    ["CapacityError", "conductor said there was space. There is never space."],
    ['UnhandledPromiseRejection', 'the bus promised it would stop'],
    ["MergeConflict", "you and a microbus edited the same lane. It won."],
    ["ConductorException", "\"Khali cha, khali cha!\" It was not khali."],
  ],
  cow: [
    ['CowException', 'lol, a cow headbutted you and you died'],
    ['BlockerEscalation', 'lol, the Blocker escalated. Directly to your face.'],
    ['PermissionDenied', 'this cow has root. You do not. lol'],
    ["ImmutableObjectError", "cows are const. You tried to mutate one."],
    ["RootCauseAnalysis", "root cause: cow. Action items: none. Cow: still there."],
    ["NationalAnimalException", "the cow is the national animal. You are a contractor."],
  ],
  puddle: [
    ['DeepWaterException', 'that puddle was a pothole. It is always a pothole.'],
    ['MonsoonError', 'assumed puddle depth: 2 cm. Actual: yes.'],
    ['FloodedRoadWarning', 'the road is under there. Somewhere.'],
    ["SchrodingersPuddle", "puddle depth is undefined until observed. You observed it."],
  ],
  hallucination: [
    ["HallucinationError", "road described with total confidence. Does not exist."],
    ['VerifiedBadgeException', '✓ verified by: itself'],
    ['CitationNeededError', 'source: "trust me". The model was very sure.'],
    ['ConfidentlyWrongError', '"Great question! Yes, the road continues." It did not.'],
    ["ContextWindowExceeded", "the road went on, but the model ran out of tokens"],
    ["ApologyLoop", "\"You're absolutely right! Here is the corrected road:\""],
    ["SuggestedByAI", "\"the AI suggested it.\" Nobody read it. Including the AI."],
    ["CopiedTheQuestion", "copied the code from the question, not the answer"],
  ],
  deprecated: [
    ['DeprecationWarning', 'this platform is no longer supported. Neither are you.'],
    ["EndOfLifeError", "LTS ended 4 s ago. Migrate to v5 (also deprecated)."],
    ['BreakingChangeError', 'the new version removed the floor. See migration guide (404).'],
    ['SunsetException', 'retired in 30 days. Today was day 30.'],
    ["MigrationGuideError", "the migration guide is a TODO. So was this floor."],
    ["OutdatedAnswer", "top answer, 2,400 votes, uses an API removed in 2016"],
  ],
  flaky: [
    ['FlakyTestError', 'passed locally. Passed in CI. Failed under you.'],
    ['RetryExhausted', 're-ran it 3 times. It failed the 4th, while you stood on it.'],
    ['QuarantinedTest', 'marked @flaky in 2021. Still in the critical path.'],
    ["Heisenbug", "it only breaks when someone stands on it. Someone did."],
    ["RetryUntilGreen", "team policy: re-run until green. The floor went red."],
  ],
  bots: [
    ['CredentialLeakError', 'your key was public for 4 seconds. The bots needed 3.'],
    ['SecretScanningAlert', 'a scraper found the key before you did. And then you.'],
    ['RateLimitedByBots', 'the free-tier crypto miners send their thanks'],
    ["GitNeverForgets", "committed .env \"for a sec\". git remembers. So do bots."],
  ],
  legacy: [
    ['LegacyCodeException', 'it said do not touch. It worked. Now it doesn\'t.'],
    ['ChestertonsFenceError', 'nobody knew why it was there. Now everybody does.'],
    ['UndocumentedBehavior', 'that door was holding up the billing system'],
    ["YouHadOneJob", "the one rule in this codebase: not that one"],
    ["GitBlameError", "git blame says you wrote it. In 2019. You don't remember."],
    ["DontReinventTheWheel", "used a wheel from 2009 instead. It came off."],
  ],
  typosquat: [
    ["TyposquatError", "installed left-padd. It installed a crypto miner."],
    ['SupplyChainAttack', 'one extra letter, 40 million weekly downloads'],
    ['MalwareDetected', 'the README said "totally legit". It was not.'],
    ['PostinstallScript', 'postinstall: curl | sh. You ran it. It ran you.'],
  ],
  lgtm: [
    ['LGTMException', 'approved 4,012 lines without reading. So did the trapdoor.'],
    ['RubberStampError', '"looks good to me" — it did not look'],
    ['ProductionIncident', 'merged on approval. Reverted on fire.'],
    ["ReviewedAt2AM", "reviewed at 2 AM. Approved at 2 AM. Fell at 2 AM."],
    ["NitpickReview", "14 comments on variable names. 0 on the trapdoor."],
  ],
  progress: [
    ['ProgressStuckError', '99% for 40 minutes. The last 1% was a cliff.'],
    ['TimeoutError', 'estimated time remaining: about 2 minutes (for the last hour)'],
    ['DeployHangError', 'stuck at 99%. You were not.'],
    ["ProgressBarLie", "progress bars are a UX pattern, not a measurement"],
  ],
  prodDown: [
    ['ProductionOutage', 'P1. Everything is on fire, including the floor.'],
    ['IncidentEscalation', 'you stopped to read the alert. The floor did not.'],
    ['CascadingFailure', 'one service fell over, then the next, then you'],
    ["StatusPageGreen", "status page: all systems operational. Also you: in the pit."],
    ["AlertFatigue", "312 alerts this week. This one was real."],
  ],
  friday: [
    ['FridayDeployError', 'deployed at 4:55 PM on a Friday. Weekend: cancelled.'],
    ['YOLODeployException', 'skipped CI "just this once". It was not just this once.'],
    ['HotfixRequired', 'the shortcut was a shortcut to the incident channel'],
    ["ReadOnlyFriday", "it was read-only Friday. You wrote to prod. Prod wrote back."],
  ],
  monkey: [
    ["PhoneStolenError", "a monkey has your phone. The monkey is now on call."],
    ['OnCallHandoffException', 'incident reassigned to: 🐒'],
    ['TempleTaxError', 'the monkey wanted your phone more than you did'],
    ["UnauthorizedAccess", "the monkey has your phone and your 2FA codes"],
  ],
  bridge: [
    ['UnhandledPageError', 'you stopped to read the page. The bridge did not wait.'],
    ['RopeBridgeTimeout', 'acked the alert, lost the plank'],
    ['ServiceDegraded', 'single plank of failure'],
  ],
  womm: [
    ['WorksOnMyMachineError', 'it worked on localhost. This is not localhost.'],
    ["EnvironmentMismatch", "prod: different Node, different OS, different floor"],
    ['ItWorkedYesterday', 'same code as last time. Different result. Welcome to prod.'],
    ["ShipYourMachine", "\"then we'll ship your machine.\" They did not."],
    ["CacheInvalidation", "cleared the cache. Hard refresh. Still a pit."],
    ["WhatHaveYouTried", "\"What have you tried?\" Jumping. −2 votes, closed."],
  ],
  popup: [
    ["ForcedUpdateError", "installing update 1 of 47. Do not turn off your computer."],
    ["UnsavedChangesLost", "you clicked the big blue button. Everyone does."],
    ['DarkPatternException', '"Later" was the small grey one'],
    ["TabsClosed", "your 47 tabs have been closed for your convenience"],
  ],
  freeze: [
    ['CodeFreezeException', 'the freeze started 5 minutes ago. You were mid-deploy.'],
    ['ChangeFreezeViolation', 'no changes after Thursday. It is Friday. You are a change.'],
    ['DeployBlockedError', 'paused by: release manager. Reason: vibes.'],
    ["FrozenSolid", "the freeze was on deploys. It landed on developers."],
  ],
  dns: [
    ['NXDOMAIN', 'it was DNS. It is always DNS.'],
    ['DNSResolutionError', '"it can\u2019t be DNS" (it was DNS)'],
    ['SERVFAIL', 'hit by a DNS error. Propagation: up to 48 hours.'],
    ["TTLExpired", "the old record had a TTL of a day. You had a TTL of 0."],
    ["NvmFixedIt", "same error, a thread from 2014. Last reply: \"nvm fixed it\""],
  ],
  sinkhole: [
    ["PipelineError", "dug up for a water pipe in 2019. Refill: next fiscal year."],
    ['RoadNotFound', 'it looked like road. So did the last PR.'],
    ['UndefinedBehavior', 'the road was there. Then it was a hole. Both are valid.'],
    ["MarkIgnored", "it said PIPE. You read it as a suggestion."],
  ],
  outage: [
    ['LoadSheddingException', 'the schedule said 4 PM. The schedule is a suggestion.'],
    ['PowerFailure', 'you jumped from memory. Your memory had a gap too.'],
    ['InverterDied', 'UPS: 0%. You: 0%.'],
    ['NoBackupPlan', 'the generator is "on order" since 2019'],
  ],
  quickCall: [
    ['QuickCallException', '"just 5 minutes" (it was a pit)'],
    ["ContextSwitchError", "mid-jump → mid-call → mid-air → not mid-air"],
    ['InterruptedJump', 'it could have been a message. It could have been a road.'],
    ['DoNotDisturbIgnored', 'your status was busy. Status is a suggestion.'],
    ["MeetingOverrun", "the 5-minute call is now the 2 PM call"],
  ],
  npm: [
    ['ERESOLVE', 'unable to resolve dependency tree. Or road.'],
    ['NpmAuditFixForce', 'audit fix --force removed 8 vulnerabilities and 1 bridge'],
    ['PeerDependencyError', 'bridge@2 requires road@^1. You were on road@0.'],
    ["NodeModulesBlackHole", "fell into node_modules. Nobody has reached the bottom."],
    ["NpmAudit", "68 vulnerabilities (12 critical). You were the 69th."],
    ["WorksForMe", "only answer: \"works for me\". Accepted."],
  ],
  merge: [
    ["MergeConflict", "\"Accept Current Change\". It should have been Incoming."],
    ['ConflictResolutionError', 'accepted both changes. Neither had a floor.'],
    ['ForcePushRequired', 'should have rebased. You fell through the history instead.'],
  ],
  ticket: [
    ['ScopeCreepException', '"done" was a state of mind. Here is a follow-up ticket.'],
    ['DefinitionOfDoneError', 'done means done-done. This was only done.'],
    ['TicketReopened', 'PM: "great work! one tiny thing" (it was not tiny)'],
    ['MovedGoalpost', 'the finish line moved in sprint review. Nobody told you.'],
    ["SubtaskExplosion", "the ticket said \"small\". It had 14 subtasks."],
    ["OneLinerEstimate", "\"it's just a one-liner.\" It was 400 lines and a migration."],
    ["BugReport", "bug report: \"it doesn't work\". Priority: urgent. Steps: none."],
  ],
  burnout: [
    ["BurnoutException", "47 days without leave. Your body applied for you."],
    ["OverworkError", "you never stopped. Neither did the sprint."],
    ['HustleCultureException', '"rest is for the weak" (you, 9 seconds ago)'],
    ['ChaiBreakSkipped', 'the office chai came round at 4. You did not stop for it.'],
    ['OutOfMemoryError', 'brain heap exhausted. Have you tried sleeping?'],
    ["LaptopStillOpen", "slept with the laptop open again. Fans on all night."],
  ],
  wires: [
    ['LiveWireException', 'nobody knows whose cable that is. Now it knows you.'],
    ['UnownedResourceError', '40 cables, 3 ISPs, 0 owners. 1 developer.'],
    ['ShortCircuit', 'you jumped. The wires were already there. They always are.'],
    ["OneMoreCable", "someone fixed the internet with one more cable. And you."],
    ["NoLabelsException", "three ISPs, one pole, zero labels. You were connection #41."],
  ],
  brick: [
    ['ConstructionInProgress', 'he shouted. You kept running. He has done this before.'],
    ['DroppedPacket', 'one brick, delivered from the 4th floor. Latency: 0.4 s.'],
    ['UncaughtBrickException', 'the scaffolding is bamboo. The brick is not.'],
    ["IncomingPayload", "\"OI!\" is not a greeting. It is a 4th-floor API response."],
    ["HardHatRequired", "hard hats are for employees. You are a contractor."],
  ],
  tank: [
    ["WaterTankException", "1000 litres, tied on with wire in 2011. Today was the day."],
    ["BufferOverflow", "1000 L buffer, no bounds check. You were downstream."],
    ["SpeedrunDetected", "you outran the tank. You did not outrun 1000 litres of water."],
    ["WaterSupplyRestored", "first water this street has had all week. All of it, on you."],
    ["StreamProcessingError", "the water was streaming. You were the consumer."],
  ],
  wiresDown: [
    ["BreakingChange", "walked under it yesterday. Today: on the road. No changelog."],
    ['HotfixDeployed', 'the ISP "fixed" the sag. With gravity.'],
    ['CableManagement', 'the other cable tie was also load-bearing.'],
    ['ContractViolated', 'the wires were always overhead. Were.'],
  ],
  tankFixed: [
    ['RegressionError', 'they fixed the tank. They also fixed the slope. Towards you.'],
    ["IdleTimeout", "idle for 0.35 s. The tank took it as an invitation."],
    ['WorksAsIntended', 'marked FIXED ✓. Nobody said what it was fixed to do.'],
    ['FlakyFix', 'the fix passed QA. QA was running at the time.'],
  ],
  brickAimed: [
    ["TargetAcquired", "he said \"stay there\". You followed instructions. Mistake."],
    ["ApiChanged", "Wednesday's worker aimed ahead. Today's aims at you."],
    ['StaticTarget', 'moving targets are hard. You fixed that for him.'],
    ['PolicyUpdated', 'new site policy: aim at whoever stops. You stopped.'],
  ],
  offByOne: [
    ['IndexOutOfBoundsException', 'index 1 out of bounds for length 1. It looked like road.'],
    ["OffByOneError", "two hard problems: naming, caching, and off-by-one errors"],
    ['FencepostError', 'one gap, two posts. You landed on the second.'],
    ['ArrayIndexOutOfBounds', 'i <= length. Code review approved it. So did you.'],
  ],
  loop: [
    ["PageUnresponsive", "\"Page unresponsive.\" Wait or Kill? You chose Wait. Twice."],
    ["WatchdogTimeout", "three laps. CPU 100%. Fans audible from the next desk."],
    ["InfiniteLoopError", "while (true) { commute() }. The break; was overhead."],
    ['HeisenLoop', 'it only loops when you\'re looking. You were looking.'],
  ],
  format: [
    ["FormatterConflict", "format on save moved it 1 tile. You landed on the old one."],
    ['DiffNoise', '+2 −2 lines, all whitespace. One of them was the floor.'],
    ['TabsVsSpaces', 'the platform was indented with tabs. You landed on spaces.'],
    ['LintFixedYou', '"fixed 2 problems automatically". You were problem 3.'],
  ],
  rebase: [
    ['RebaseInProgress', 'you stood on a commit mid-rebase. It got squashed. So did you.'],
    ['DetachedHead', 'HEAD detached at a1b2c3. So were your feet.'],
    ["HistoryRewritten", "the commit you stood on no longer exists. Neither do you."],
    ['ForcePushRequired', 'rebased onto main. You were not in main.'],
  ],
  overlay: [
    ['ClickInterceptedError', 'element <div class="overlay"> would receive the click'],
    ['ZIndexWar', 'z-index: 9999 vs your head. z-index won.'],
    ['InvisibleElementException', 'opacity: 0 is not display: none'],
    ["PointerEventsAll", "should have been pointer-events: none. It was your face."],
  ],
  escalated: [
    ['IncidentEscalated', 'no signal for 6 s. The VP of Engineering has joined the call.'],
    ['PagerTimeout', 'page not acknowledged. Escalation policy: everyone.'],
    ['SLABreach', 'one bar of signal was all it needed'],
  ],
  restart: [
    ['ManualRestartError', 'turned it off and on again'],
    ['SIGINT', 'developer pressed Ctrl+C on themselves'],
    ["TurnYourselfOffAndOn", "tried turning yourself off and on again"],
    ["GitResetHard", "git reset --hard. Since the last checkpoint: nothing."],
  ],
  splash: [
    ["SplashException", "a bike hit the puddle at full speed. You were the shore."],
    ["RaceCondition", "you and a bike reached the puddle at once. Bike won."],
    ["SideEffect", "the bike was fine. The bike is always fine."],
  ],
  puddleSpread: [
    ["ScopeCreep", "the puddle grew a tile while you planned the jump"],
    ["RequirementsChanged", "the ticket said 2 tiles. It shipped as 3."],
    ["EstimateMissed", "you estimated the jump for the old puddle"],
  ],
  cowStand: [
    ["BlockerEscalated", "the blocker stood up. Now it is a taller blocker."],
    ["WokeTheCow", "you woke the cow. Nobody wakes the cow."],
    ["UnexpectedUpgrade", "it went from lying blocker to standing blocker"],
  ],
  cowMoves: [
    ["BlockerResolved", "the cow finally moved. Into you. Reopened."],
    ["UnprecedentedEvent", "first cow in Kathmandu history to move. Witnessed."],
    ["NonDeterministicCow", "it never moves. It moved. Works on my machine."],
  ],
  cowCalf: [
    ["ProtectedBranch", "you touched the calf. The mother has merge rights."],
    ["ParentalControls", "the calf was off limits. She enforced it."],
    ["DoNotDisturb", "the 💕 meant \"do not touch\". She explained."],
  ],
  wiresCoil: [
    ["LooseEnd", "one cable came loose and found the road. And you."],
    ["DanglingPointer", "the loose end pointed at the road. Then at you."],
    ["PartialFailure", "one tie snapped. The other one was fine. You weren’t."],
  ],
  liveWire: [
    ["PendulumError", "the live end swung back. It always swings back."],
    ["TimingAttack", "you ran on the wrong beat of the swing."],
    ["RetryWithBackoff", "you retried right as it swung back. No backoff."],
  ],
  pole: [
    ["InfrastructureDebt", "leaning since 2015. Today it finished leaning."],
    ["SinglePointOfFailure", "one pole held every ISP’s cables. And then you."],
    ["KnownIssue", "the crack was there. Everyone saw the crack."],
  ],
  fridaySpread: [
    ["BlastRadius", "you took the safe road. The incident took it too."],
    ["CascadingFailure", "prod went down, then the road under prod went down"],
    ["NotMyIncident", "you didn't deploy it. You still got paged."],
  ],
  baja: [
    ["RightOfWayError", "the band had the road. The band always has the road."],
    ["ProcessionBlocking", "traffic stopped for the baja. You were traffic."],
    ["UnhandledDanceError", "the band doesn't stop. It has never stopped."],
  ],
  relative: [
    ["PersonalInfoLeak", "'salary kati ho?' You told her. Now the whole wedding knows."],
    ["BihaKahileException", "'biha kahile?' 45 minutes. No answer was accepted."],
    ["UnpaidConsultation", "her nephew's laptop is slow. You are fixing it now."],
    ["ComparisonError", "'the neighbour's son is in Australia now.' You are in Koteshwor."],
  ],
  landslide: [
    ["LandslideError", "पहिरो. The road was here this morning."],
    ["MonsoonDebt", "the hill had been loose since the monsoon. Nobody filed a ticket."],
    ["ETAExceeded", "home in 5 hours, said the conductor. It has been 11."],
  ],
  khasi: [
    ["KarmaError", "the Dashain khasi got you first."],
    ["UnboundedGoat", "tied up \"properly\". It was not tied up properly."],
    ["HeadbuttException", "the khasi also has plans for Dashain. You were not in them."],
  ],
  phishing: [
    ["CredentialHarvestError", "verify-l0gin.co. That was a zero."],
    ["SessionHijacked", "the link was urgent. So was the fall."],
    ["SecurityTrainingOverdue", "you did the phishing training. You clicked \"Next\" 14 times."],
  ],
  tokenLimit: [
    ["MaxTokensExceeded", "the answer stopped mid-sentence. So did the road."],
    ["TruncatedResponse", "first, we… (the rest of the bridge was never generated)"],
    ["ContextWindowError", "you stopped to read it. It stopped being there."],
  ],
  ransomware: [
    ["RansomwareError", "road encrypted. Pay 0.5 BTC to see it again."],
    ["SupplyChainAttack", "auto-updated to latest. latest had a new maintainer."],
    ["CompromisedPackage", "v4.2.1: published 2 min ago, 1M downloads a week"],
    ["ZeroDayError", "you stopped for one second. That was the window."],
  ],
}

/**
 * What you'd have seen, shown on the crash card the first time a cause gets you (ever, per browser).
 * Never before: the troll is finding out. After one death, it's learnable.
 */
export const HINTS: Partial<Record<CrashCause, string>> = {
  knees: 'Drops past ~5 tiles show a "!" over your head. Take the stairs.',
  microbus: 'It shakes and the conductor shouts before it pulls out. Jump it as it comes.',
  cow: 'The 💢 cow headbutts on any touch. Jump clear over it.',
  puddle: 'Rain rings mean water, not road. Jump the whole puddle.',
  hallucination: '"✓ verified" by the model. The road it verified isn\'t there. Jump.',
  deprecated: 'Each platform goes once you land on it. Keep moving.',
  flaky: 'Watch the badge: jump on ✓ PASS, never on ⚠ flaky?.',
  bots: 'The bots run for the leaked key. Jump them late, as they reach you.',
  legacy: 'DO NOT TOUCH means it. Jump the door.',
  typosquat: 'left-padd is fake. The real left-pad is the bridge up top.',
  progress: 'The bar stops at 99%. Jump the last gap from the end of it.',
  popup: '"Restart now" drops you. "Later" holds.',
  freeze: 'Its shadow is on the road the whole time. Jump it as it lands.',
  monkey: 'They chatter, then charge. Jump the first and land clear of the second.',
  baja: '"dhum dhum" and the band marches at you. It won\'t stop: jump it.',
  relative: 'She waved. Stop anywhere near her and she asks about your salary. Keep moving past.',
  landslide: 'Past the पहिरो sign the rocks roll at you on an uneven beat. Jump each one, not the rhythm.',
  khasi: 'The goat beside the road bleats, then hops in front of you. Jump it once it lands.',
  phishing: 'The link on the road says l0gin, with a zero. Don’t click it: jump it.',
  tokenLimit: 'The counter is the answer running out. Cross without stopping; at max_tokens it drops.',
  dns: 'It\'s always DNS. Watch the fire rate, not the first shot.',
  sinkhole: 'The faint "PIPE" mark means a pipe was dug there. Jump it.',
  overlay: 'There\'s a 5% outline 2 tiles up. Walk to the edge and tap jump.',
  tank: 'It wobbles and goes "kreeek". Stop, let it land and drain, then jump it.',
  wires: '"bzzt" and they sag to head height. Walk under, don\'t jump.',
  brick: 'Look up for the scaffolding. When he shouts "OI!", stop.',
  wiresDown: 'Already sagging and sparking? It drops to the road. Let it land, then jump it.',
  tankFixed: '"FIXED ✓" and it doesn\'t wobble: it goes when you stand still. Run under it.',
  brickAimed: 'The hard hat waits for you to stop. Keep moving past the scaffolding.',
  offByOne: 'The faint number on the next tile: it\'s part of the gap. Full jump from the edge.',
  loop: 'Reach the } and you\'re back at the start. Jump into the break; block over the middle.',
  format: 'Every jump is a save: the platforms shift a tile while you\'re in the air. Steer to where they went.',
  rebase: 'The commits move every step of the rebase. Wait at the edge for "Successfully rebased".',
  ticket: 'The asterisk on DEPLOYED*. Jump the finish.',
  burnout: 'The HUD warns you first. Stop for half a second now and then.',
  outage: 'The load-shedding schedule is on the pole. Remember where the gap is.',
  quickCall: '"PM is typing…" means a call on your next jump. Know where you\'ll land.',
  npm: 'The last plank fails, then audit fix removes the rest. Jump the gap early.',
  merge: 'One door has no floor, and it changes per build. Hop over its floor.',
  splash: "A horn and a bike coming? Wait for the splash, then jump.",
  puddleSpread: "Heavy rain, and the puddle grows a tile. Jump from the very edge.",
  cowStand: "A sleeping cow (zzz) stands up as you come. Full jump: hold Space.",
  cowMoves: "Tail swishing fast? This one walks at you. Jump it.",
  cowCalf: "💕 means a calf behind her. Jump right at her, or hop on her back.",
  wiresCoil: "SNAP, and one loose end lands on the road. Jump the end, walk under the rest.",
  liveWire: "The live end is low in the middle of its swing. Go as it swings toward you.",
  pole: "A cracked, leaning pole falls as you come. Wait for it to land, then jump it.",
  fridaySpread: "The Friday fire drops onto the road below as you come. Wait for the rollback.",
  ransomware: "After the auto-update, a red wave chases you. Don’t stop till the patch.",
}

/**
 * The same thing killing you again, triaged like the bug it is. A different cause starts over.
 * `since` is the crash number of the first one in the streak.
 */
const TRIAGE = [
  (since: number) => `Marked as duplicate of #${since}`,
  () => 'Reopened. Again.',
  () => '"What have you tried?" · −2 votes',
  () => 'Labels: good first issue',
  () => '"Can\'t reproduce" · QA',
  () => 'Closed: needs more focus',
  () => 'Moved to next sprint',
  () => 'Closed: won\'t fix · works as intended',
  () => 'Locked: too many duplicates',
]
export function triage(count: number, since: number): string | undefined {
  if (count < 2) return undefined
  return TRIAGE[Math.min(count - 2, TRIAGE.length - 1)](since)
}

/** One joke frame in every trace: the week's real call stack. */
const FRAMES = [
  'Standup.couldHaveBeenAMessage (calendar.ts:9:15)',
  'PM.justOneMoreThing (chat.ts:∞)',
  'async Promise.all (yourWeekend.ts:0:0)',
  'Chiya.notYet (canteen.ts:16:00)',
  'Client.changedTheirMind (email.ts:23:59)',
  'Sprint.estimate (board.ts:2:days)',
  'LoadShedding.schedule (inverter.ts:18:00)',
  'Meeting.alignOnAlignment (huddle.ts:1:1)',
  'Laptop.fansAudible (node_modules.ts:9:99)',
]

export function stackTrace(cause: CrashCause, crashes: number, levelId: string, tile: [number, number], checkpoint: number): string {
  const pool = MESSAGES[cause]
  const [error, message] = pool[crashes % pool.length]
  // Which joke frame and how many hidden ones: Math.random is fine, it changes nothing in play.
  const frame = FRAMES[Math.floor(Math.random() * FRAMES.length)]
  const hidden = 40 + Math.floor(Math.random() * 400)
  return [
    `${error}: ${message}`,
    `    at ${levelId} (tile ${tile[0]}, ${tile[1]})`,
    `    at ${checkpoint < 0 ? 'spawn' : `checkpoint ${checkpoint + 1}`}`,
    `    at ${frame}`,
    `    at Developer.ship (${levelId.split('-')[0]}.ts:8:47)`,
    `    ... ${hidden} more (node_modules)`,
  ].join('\n')
}
