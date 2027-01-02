# Stack Trace

*Ship it or crash trying.*

A browser 2D troll platformer where the level lies to the player. You are a developer in Kathmandu trying to ship one release before the deadline, across one sprint week.

## Tone

Comedic and truthful. Every trap must be something a working developer has actually lived through, so a developer laughs because it is accurate. No random jokes.

- **Kathmandu is the setting.** Developer life is the subject.
- **The AI age is the main joke.** Years ago we couldn't keep up with a new JavaScript framework every week. Now it's a new AI model every week, and the same people are just as tired.
- **Everyone gets hacked.** Breach emails, leaked keys and "we take your security seriously" are a daily part of the job now.
- **Generic names only.** "Framework of the Week", "Model v7", "a popular chat app", "your ISP". No real companies, products, logos or real incidents, so the jokes don't age and nothing infringes.

## Core framing

- **The player doesn't die, the build crashes.** Every death shows a short stack trace as the death message:
  ```
  TechDebtException: road was not road
      at monday-01 (tile 42, 7)
      at checkpoint 2
  ```
- The death counter reads **Crashes: 14**.
- The results screen is a pull request: *"Shipped in 74s with 14 crashes. Review: LGTM 👍"*. It always says LGTM, however bad the run was.
- Between levels, a message from the PM: *"small change before release 🙏"*.
- Every trap has a tell and can be beaten once understood. First-time crashes are expected; second-time crashes should feel like the player's fault.

## Surprises (the troll layer)

The level should keep breaking the player's expectations, like a codebase does. Original ideas only; genre tropes (hidden blocks, fake exits) are fine, specific levels or traps from other games are not.

**Rules**
- **Rule of one:** a surprise kills you once *per run*. After that you know it, and the next time it shows up it should be the *same* tell, so learning pays off. (Which trap shows up where is random per run; see "A random day" below.)
- **Double-cross, sparingly:** once per level, reuse a trap the player has learned and change it. They dodge the known pothole and the safe-looking road after it drops.
- **About one surprise every 10 seconds**, with a checkpoint right before each new one.
- **Every surprise is something devs have lived.** If it needs explaining, cut it.
- **Death is instant and so is respawn**, so a cheap shot costs a laugh, not a minute.

**Surprise ideas** (all generic, all original)
- **Popup:** a cookie-consent banner slides in mid-air and you bonk your head on it. Tell: a tiny "🍪" peeks from the screen edge first.
- **Speed bump:** looks harmless, launches you into the ceiling. Kathmandu speed bumps really are that tall.
- **404 sign:** a road sign that says "404: Road not found" falls when you walk under it.
- **Monday:** the very first tile of World 1 drops out from under you after one second. Crash count is 1 before you've done anything.
- **The crash counter crashes:** after your 10th crash, the HUD's crash counter falls off the screen and lands on you.
- **Auto-update:** "Updating… 3%" freezes the world, except the platform you're standing on, which keeps falling.
- **Free Wi-Fi:** a glowing pickup. Taking it gets you "hacked": controls are reversed for 3 seconds. (Security theme.)
- **Restored from backup:** after one crash, you respawn at an *older* checkpoint: "backup is from 3 days ago". Once per level only.
- **Fake checkpoint:** a flag reading "Saved ✓" that didn't save. Tell: the tick is grey, not green.
- **Start button:** on the title screen, the Start button dodges once ("still loading…") before it lets you click.
- **Hidden block:** an invisible block appears exactly where you jump. Tell: a faint "TODO" outline you can just make out.
- **Not Responding:** the real exit greys out with "(Not Responding)" as you reach it. Wait two seconds and it works.

## The developer's body

Years at a desk catch up with you. Built in Milestone 2:
- **Knees:** a drop longer than 7 tiles crashes you (`KneeError: ten years of sitting, one drop too many`). Your own jump never does. Tell: a "!" appears over your head once the drop passes 5 tiles. Take the stairs.
- **Belly:** every 5 crashes count as "5 years of sitting" and the developer's belly grows, up to 3 stages. Purely visual: the hitbox never changes, so it never cheats you.
- **Back pain:** at belly stage 3 the developer hunches forward. HUD: "Back pain unlocked · standing desk ordered, never used".

Built later, as slot traps (Tuesday and Sprint 2 pools):
- **Chair:** an office chair with a broken gas lift left on the road. Walk into it and you sit while it sinks (costs time, harmless). Jump it.
- **Stretch break:** "🧘 time to stretch? (ignored ×2)" before a pothole. Stop a moment and you stretch; ignore it and your back locks at the edge: a short, hunched jump.
- **Eye strain:** past the screen-time sign the view blurs while you keep going, with a pothole in the blur. Stand still a moment (20-20-20) and it clears.

## The week (one level per day)

The game is one sprint week, told as a story. **Each day is one level** (about 90 to 120 seconds clean), with its own traps and its own look. Six levels to make great, not twenty-five to make okay.

| Day | Theme | Look (accurate to Kathmandu) |
|---|---|---|
| **Monday: Commute and Standup** | Kathmandu roads, then a standup that could have been a message | Dusk commute (built) |
| **Tuesday: Estimates** | Scope creep, meetings, the "two day" task | Monsoon: rain, puddles |
| **Wednesday: The Feed** | Hype cycle: frameworks then, AI models now | A co-working space |
| **Thursday: Review and Breach** | Code review, leaked secrets, everyone getting hacked | Night at the office |
| **Friday: Deploy** | 99% progress bars, Friday deploy, production down | Power cut: only your laptop glows |
| **Weekend: The Trek** (bonus) | Paged while on call on a mountain trail, one bar of signal | Mountain trail |

The trap lists under each day below are a **pool**: each day uses its best 5 to 8, and which one shows up where is random per run (next section).

### A random day

A developer never knows what the day will throw at them, so neither does the player. Two kinds of randomness, both fair:

**1. Random trap slots, shuffled per run**
- Each day is a hand-built level with **slots**: stretches of road marked in the level JSON, each with the day's trap pool.
- At the start of a run, a **seed** picks one trap for each slot. Each trap type has a **slot stamp**: the few tiles it needs (a hole under a patch, a pit after a Done flag) plus its placement, pasted into the slot.
- **The seed lives in `Run`, so a respawn keeps the same layout.** You crash, you respawn at your checkpoint, the same trap waits for you. It kills you once per run, like now.
- **A fresh run reshuffles:** Retry from the results card, or replaying a day. Every attempt plays differently.
- Shuffle rules: no trap in two slots in a row; every trap in the pool appears at least once per run; **a checkpoint before every slot.**
- Fixed set pieces stay hand-made where the joke needs a fixed spot: Monday's rooftop knee lesson, the fake Done flag before the real finish.
- The results card shows the build number (the seed), e.g. `build #4f2a`, so a good or terrible run can be talked about.

**2. Random interruptions**
Events that hit at random moments (seeded too, every 12 to 25 s), like a real day:
- **PM ping:** "quick call? 🙏" slides in over a corner of the screen for 2 s. Harmless, just in the way.
- **Breach email:** "We take your security seriously." A toast. Harmless.
- **Cookie banner:** slides in mid-air; bonk your head on it. Tell: a 🍪 peeks in from the screen edge for 1 s first.
- **Load-shedding:** power cut, the screen goes dark for 3 s except your laptop's glow around you, with a "⚡ LOAD-SHEDDING ⚡" caption ("Inverter beeping. Laptop at 12%."). Tell: the lights flicker twice.
- **Huddle or video call** (either one, at random): the game pauses, an incoming-call popup rings (our own synthesized ringtone, not any real app's). Accept: +10 s and "47 mins. Nothing decided." Decline: "ok, I'll just type it out then (6 paragraphs incoming)". Y / N or click.

Interruption rules: each has a tell of at least 1 s before it can hurt you; none fire in the 2 s after a respawn or while a trap is going off; at most one at a time; at most one call (huddle or video) a day, since it stops the game; a call only rings while you're on the ground (the pause drops held keys, which would cut a jump short). Later days add their own (rate-limit 429s on Wednesday, 2FA codes on Thursday, prod alerts on Friday).

**Guaranteed beatable.** The bot from `docs/testing.md` plays **50 seeds per day at 60 and 144 Hz**, interruptions included. Every seed must finish with 0 crashes, or the day isn't done.

### The story: one "small change" that grows all week

The same release runs through every day, and each PM message picks up where the last one left off:

| Day | PM message (gist) |
|---|---|
| Monday | "Client wants the login button 2px to the left 🙏" |
| Tuesday | "can the button also do dark mode? should be quick" |
| Wednesday | "client saw a demo, can we add AI to the button?" |
| Thursday | "small thing, our login was in a breach 🙃" |
| Friday | "deploy it today, client is watching" |
| Weekend | Paged on the trek: "button moved 2px to the right in prod" |

### Between days

1. Reach the finish: the PR-merged results card for that day, as now.
2. **End of day** (4 to 5 s, skippable with any key or tap): the developer walks home, the sky goes from dusk to night, a laptop glows in a window: `git commit -m "fix" · 23:47`.
3. A clock flips to **09:00**, then a big title card: **TUESDAY**.
4. The PM message for the new day, then the level.

### Across the week

- **Crashes carry over all week.** The belly and back pain build up day after day, not just inside one level. Each day's results card still shows that day's own crashes and time.
- **Sprint Retro** after Friday, instead of a single PR: total crashes and time, a one-line review per day, and the retro board ("What went well: it compiled. What to improve: everything. Action items: none, same as last time.").
- **Progress is saved:** "Continue" on the title screen picks up at the last day reached. Any reached day can be replayed for a better time.
- The Weekend bonus unlocks after the retro.

### Monday: Commute and Standup (World 1, build first)

- **Tech Debt patch:** a road patch stencilled `// TODO: fix properly`. It holds for a moment, then you fall through.
- **The Cow (Blocker):** sits in the middle of the road with a "Blocker" ticket tag. It never moves, like real Kathmandu cows. You jump over it.
- **Angry Cow:** the one cow that has had enough. 💢 over its head, a red flush, stomping. Touch it at all and it headbutts you: `CowException: lol, a cow headbutted you and you died`. (Street cows headbutt; they don't bite.)
- **Microbus:** pulls out without looking when you pass a trigger. The conductor shouts "there's space". There isn't.
- **"Done" flag:** a finish flag reading DONE ✓. It slides away with "Reopened by QA", then a pit opens. The real finish reads **Deployed**.
- Unused ideas (pool for other days): a road dug up for a pipe the day after it was repaved; phone data runs out right as the hotfix call starts.
- **Standup:** a 5-second freeze. A "this could've been a message" skip button that doesn't work.

### Tuesday: Estimates (built)

Monsoon. Set pieces: a first puddle to learn on, **Estimate It** (a "2 days" bar over a gap too wide to jump that grows as you come near: 2 days → 1 week → 2 sprints → Q3), the **Deadline** billboard flipping FRIDAY → TODAY over the rooftop run, and the **Small Change** finale. Pool: puddle, coffee, meeting room, Tech Debt, rebar, cow.

- **Puddle** (new, monsoon): muddy water flush with the road. It's a pothole. Tell: rain rings and a floating chappal.

- **Estimate It:** a "2 day" task bar that visibly grows to fill the level.
- **Small Change:** the PM pings mid-level and the finish moves further away.
- **Deadline:** a visible timer that jumps earlier partway through.
- **Coffee:** a pickup that gives speed, then a crash with slower movement.
- **Meeting Room:** a door that locks you in for a "quick sync". The tell is the calendar invite popping up first.
- Built differently from the original idea: the Deadline is a billboard, not a timer (a timer that punishes would fight the per-day time); Coffee isn't deadly by itself.

### Wednesday: The Feed (AI age) (built)

Clear day, co-working space, framework graveyard, the "AI will replace all developers by Friday" billboard. Set pieces: a first **Framework of the Week** to learn on, **Model of the Week** over a long pit (a new model drops in every 0.8 s; each is deprecated 2.4 s later and comes back as the next version, so waiting is safe), and the AI's "✅ Done! I've deployed your changes." over hallucinated road, with the real finish in sight. Pool: hallucination, deprecated, Tech Debt, cow, rebar, pothole. Day interruption: **429 Too Many Requests** (a 1 s "80% used" tell over your head, then no jumping for 2.5 s; only with 12 tiles of flat road ahead).
Built later, in the pool: **Autocomplete** (grey suggested road over a pothole; `// TODO` means it's a ghost, `return shortcut()` holds), **Vibe-Coded Bridge** (planks fall behind you, the last one is a 🐛), **New Model** (🆕 v8: jumps +35%, into the wires over the next pothole), **Dependency Hell** (a wobbling package tower: walk into it and it falls on you), and the NPCs (the PM, the confident wrong answer, the headline) as flavour. **Migration Bridge** (nine tiles of pit bridged a stretch at a time: each 📦 upgrade builds the next stretch and breaks the one you're on, so you keep moving). **Rewrite It in Rust** (walk up to a perfectly good legacy road and someone proposes a rewrite: the old road is deleted first, then you wait out `cargo build` at the edge before the new one comes up). Token Limit is on Sprint 2.


The level is the developer's feed. It opens in a **framework graveyard**: fossilised "Framework of the Week (2016)" platforms in the background, then the ground shifts to the AI era. Same hype, new names.

Hype cycle:
- **Framework of the Week:** a platform with a fresh label collapses a few seconds after landing; the next one is further away, so you must keep moving.
- **Model of the Week:** a new platform drops in every few seconds labelled "Model v7.3-turbo-preview". Benchmarks: up. You have to jump to each new one before the old one gets deprecated under you.
- **New Model Released:** a pickup that boosts your jump for one section, with a changelog popup as the only warning. The next day's "update" nerfs it mid-jump.
- **Deprecated:** the platform you built on gets a sunset notice: "This model will be retired in 30 days". It fades out in 3.
- **Migration Bridge:** collect three packages to cross; each one breaks part of the bridge you stood on.
- **Rewrite It in Rust:** a road that works gets rewritten as you walk up: deleted first, then a `cargo build` you wait out at the edge.
- **Dependency Hell:** a stacked tower of blocks; removing one makes others fall.

AI traps:
- **Hallucinated Platform:** looks solid with a "verified" tooltip but is a ghost. Some platforms with the same tooltip are real, so you can't ignore it.
- **Autocomplete Door:** grey suggested text shows a path. Accepting it sometimes leads to spikes, sometimes to a shortcut. The tell is in the suggestion text.
- **Vibe-Coded Bridge:** looks finished, then bugs appear as you cross.
- **Token Limit:** the section cuts off halfway with "…". The tell: a counter on screen ticking towards the limit.
- **Rate Limited:** your jump stops working for a few seconds with "429 Too Many Requests". The tell: jumping too fast fills a meter.
- **"Can't AI just do it?":** the PM NPC. Flavour, not a trap.
- **Confident Wrong Answer NPC:** a helpful character that answers a different question. Flavour, not a trap.
- **AI Will Replace You:** a headline banner scrolls past every level. Flavour.

### Thursday: Review and Breach (security) (built)

Night at the office (one floor lit, a Security Awareness poster with the wifi password on it). Set piece: **the 4,000-line PR**, a two-tier wall painted with diff, with a big green "✓ Approve" trapdoor at its foot ("LGTM (didn't read it)"). Pool: Flaky Test, Leaked .env, Legacy Code, Typosquat Bridge (`left-padd` vs `left-pad`), Tech Debt, rebar. Day interruption: 2FA code toasts (harmless).
Built later, in the pool: **the 2FA gate** (wait for the code, then go before it expires and shuts on you) and **the CEO's gift cards** ("CEO (external)"; the cards float at jump height: walk under). The phishing pit is on Sprint 2. Not built: Rotate the Keys (the same move as Framework of the Week).


Code review:
- **4,000-line PR:** a wall of diff you have to climb. Approving without reading opens the trapdoor.
- **Merge Conflict:** two paths overlap; pick one and the other half of the level vanishes.
- **Flaky Test:** a platform that is solid, then not. It has a visible random flicker before it changes, so it stays fair.
- **Legacy Code:** a door with a sign saying "do not touch". It works, but nobody knows why. Touching it crashes you.

Everyone is getting hacked:
- **Leaked .env:** you drop a glowing key while running. Within seconds bots swarm to it from off-screen, because pushed keys really do get found that fast.
- **Breach Email:** "Your data may have been involved in an incident. We take your security seriously." It arrives every few seconds. Flavour, plus one is a phishing link that opens a pit.
- **Hallucinated Package:** the AI suggests installing `left-padd`. Someone already registered it. It's malware. (This really happens: attackers register package names that AI tools invent.)
- **Typosquat Bridge:** two identical-looking bridges; one is spelled slightly wrong.
- **Urgent Message from the CEO:** an NPC asking you to buy gift cards. Following it loses you a checkpoint.
- **2FA Code:** a door that wants a 6-digit code, which expires as soon as you reach it.
- **Rotate the Keys:** a siren at 2 a.m. (the screen goes dark blue); every key you collected is now invalid.

### Friday: Deploy (built)

Power cut all day: dark except your laptop's warm glow (no load-shedding interruption: it's already off). Set pieces: **Production Is Down** (siren, red flash, then the road falls away behind you once you're on it, a little slower than you run), and **It's DNS** (the gate before the finish is "resolving…" for 3 s, then "✓ resolved. It was DNS."). Pool: 99% Bridge, Friday Deploy shortcut, Tech Debt, Legacy, cow, rebar. Day interruption: prod alerts (red flash + toast, harmless).
Also built: Works on My Machine (set piece before Production Is Down: solid the first time, "deployed to prod" and dropping after a respawn behind it; the run remembers), the fake update popup and the falling code freeze (pool), and DNS as the boss (it fires NXDOMAIN/SERVFAIL along the road while the gate resolves).


- **99% Bridge:** a progress-bar bridge that stops at 99%.
- **Fake Popups** and a **falling pause button**.
- **Friday Deploy:** a tempting shortcut that leads straight to a boss.
- **Works on My Machine:** does nothing on the first attempt and crashes you after respawn. The tell: a "deployed to prod" badge appears on the second attempt.
- **Production Is Down:** siren, red flashing screen, the floor disappears row by row.
- **It's DNS:** a loading tip says "it's never DNS". The final boss is DNS.

### Weekend: The Trek (bonus, built)

Unlocks after the retro (a button on the retro and a "Wkd" day on the title); not part of the week, so the retro never waits for it. A clear morning on a trail above the valley: stupa, prayer flags, a tea house whose WIFI sign is a lie. Set pieces: stone steps over a ridge, and the suspension bridge (each plank drops a moment after you touch it; the pager goes off on the first). Pool: temple monkey (charges you for your phone), cow, angry cow, pothole. Day interruption: prod alerts.
Also built: a no-signal stretch over the stone steps; stay in it 6 s and the page escalates to the VP.

Temple Trek, reframed: you're on call while hiking.
- Monkeys steal your phone (pager).
- A collapsing suspension bridge, while the pager goes off.
- Signal bars as the timer: lose signal and the incident escalates.

### Saturday: The Hotfix (bonus, built)

That same evening: the trek's rollback broke login, and you're at your cousin's wedding with the laptop. Unlocks after the Weekend (its results card leads straight on). A party palace lit up for the night: the शुभ विवाह gate, marigolds, fairy lights, the bhoj tent, a generator. Set pieces: **the band baja** (a procession marching down the road at you; it doesn't stop for anyone: jump it), **the relatives** (three aunties beside the road, each just before a pothole; stop anywhere near one and it's "salary kati ho? biha kahile?": keep moving), **the hotfix deploy** (the 99% bar), and the fake finish. Pool: baja, relative, cow, microbus, repaved, moving cow. Day interruption: prod alerts.

### Dashain: The Bus Home (bonus, built)

Dashain leave, 5 AM, the bus out of the valley. "Fully offline ok", then "one small thing before your bus". Unlocks after Saturday. The highway: terraced hills, the river far below, kites up (it's kite season), a bamboo ping, a roadside hotel selling fish fry. Set pieces: **the microbus** at the bus park, **the khasi** (two Dashain goats tied up beside the road, not very well: they bleat, then hop in front of you; jump them), **the landslide** (past the पहिरो sign rocks roll down at you on an uneven beat until you're past where they fall), **the suspension bridge** over the river, **the linge ping** (the Dashain bamboo swing over an 8-tile gap: walk on when its seat touches your edge, stand still while it carries you, walk off at the far side), **the kite string** (a cut kite's glass-coated manja hanging at head height; "chet!" and it drops to the road: let it land, jump it; also an ambush), and the fake finish. Pool: khasi, landslide, cow, microbus, repaved, pothole. Day interruption: prod alerts.

### Tihar: Festival of Lights (bonus, built)

Three weeks on, Laxmi Puja night, and the 2px fix from Dashain is being reverted ("2px right"), plus "can the button glow a bit, for the festival", before Bhai Tika. Unlocks after Dashain. A lane of narrow houses, every one strung with lights parapet to door, a marigold garland, rangoli and diyo at each door. Set pieces: **the Kukur Tihar dog** (garlanded, tika, asleep beside the road; run up and it growls: stop, stand still, and it goes back to sleep; keep coming and it bites), **the patake ladi** (a string of firecrackers lit from the far end as you come; the bangs run along it at you and it smoulders halfway, then goes again: wait till it's smoke), **deusi-bhailo** (a group in the lane; walk into them and they sing until you pay, about 3 s: jump them), **the Laxmi Puja power cut** (the outage, but the diyo on the road burn through the dark, none over the gap; every outage that day does this), a dog-then-ladi combination, and the fake finish. Pool: kukur, patake, deusi, cow, microbus, repaved. Day interruption: prod alerts.

### More traps (built)

In the pools, not set pieces. Tuesday: **the tempo** (a safa tempo from behind, faster than you, horn going: hop it) and **the fuel queue** (petrol rationed, motorbikes fill the road: walk along the tops, but one rider's engine is running and he pulls out when you step on him; the 💨 says which). Wednesday: **Dependabot** (a bridge of auto-merged planks; the 3.0.0 one is a major bump and isn't there). Thursday: **the timezone bridge** ("deployed 17:00 UTC", drawn and ticked, not solid until Kathmandu's +5:45 catches up) and **the CI door** (a required check to the sky: stand there to re-run it, go through on ✅, before the same test flakes and it shuts). Sprint 2 gets all five, plus the festival traps back on a normal day: the dog is wide awake (growls from further, takes longer to settle) and the ladi doesn't pause.

After a finished day, the results card shows a **post-mortem**: the level as a strip, a red blot where each crash happened; they pile up where it hurt. And your **fastest run** on each day plays along as a see-through ghost (not in party mode, where the others are the ghosts).

### Sprint 2: Next Monday (bonus, built)

The Monday after the release: the login button is live, the retro had no action items, and users are getting an email asking them to "verify" their login first. The AI's incident summary cut off halfway. Unlocks after Tihar. A rainy commute (the monsoon look). Set pieces: **the phishing link** (an "URGENT: verify your account" link painted on the road; the domain is `l0gin`, with a zero; step on it and the road drops: jump it), **Token Limit** (the road over a 12-tile pit is the AI's answer, streaming; a counter ticks to max_tokens from your first step, then "…" and it drops: don't stop on it), **the traffic police** (at a junction he whistles and holds up a hand: stop at the white line, and the microbus he waves through turns off into the gully before it reaches you), **the jatra** (the Rato Machhindranath chariot, the rain god's, crawls down the road at you, far too tall to jump: drop into the Melamchi pipe ditch dug across the road and let it roll over you), and the fake finish. Pool: police, jatra, phishing, hallucination, cow, microbus, repaved, Tech Debt. Day interruption: 429 Too Many Requests.

## Tech

- **React + Vite + TypeScript (strict) + Phaser** (latest stable; check the installed version's docs before using its API).
- **React** handles the menu, results screen, HUD (crash count, mute, shake toggle), touch buttons, rotate-your-phone overlay, PM message cards and patch notes.
- **Phaser** runs only the game in one `<canvas>`: physics, collisions, camera, tiles.
- They talk through a small event emitter (`crashed`, `levelComplete`, `pause`, ...).
- No backend, accounts or other frameworks.
- Placeholder art: coloured shapes drawn in code. All art, names and level designs original; don't copy any existing game.
- Tuning numbers live in `src/config.ts`.

### Structure

```
src/
  main.tsx
  App.tsx
  config.ts
  ui/          Menu, Results, Hud, TouchControls, RotateOverlay, PmMessage
  game/
    events.ts  React <-> Phaser event emitter
    LevelScene.ts
  entities/    Player
  traps/       Trap base class, one file per trap
  levels/      monday-01.json
  systems/     input, save, audio
```

### Levels are data

A tile grid written as ASCII rows plus a list of traps. Adding a level must not require changing scene code.

```json
{
  "id": "monday-01",
  "tiles": ["..........", "....##....", "####..####"],
  "spawn": [2, 1],
  "checkpoints": [[20, 1]],
  "traps": [
    { "type": "techDebt", "x": 12, "y": 2, "trigger": [12, 0, 1, 2], "params": { "delayMs": 300 } }
  ]
}
```

### Implementation notes

- **Respawn rebuilds traps from JSON** instead of resetting them, so no trap state can survive a crash. The crash count and checkpoint live outside the level, in a small run-state object.
- **Fixed physics step** (Arcade, `fps: 60`). Coyote time, jump buffer and jump cut use milliseconds, never frame counts. Must behave the same at 60 Hz and 120 Hz+.
- **Touch:** `this.input.addPointer(2)` in Phaser, or React buttons using `pointerdown`/`pointerup` setting input flags read each frame, so running and jumping work together.
- **React StrictMode** mounts twice in development: create the Phaser game once in an effect and `game.destroy(true)` in its cleanup.
- **Audio** unlocks on the first tap or key press on the menu.
- **iPhone Safari** has no fullscreen API for pages; don't depend on it. Show a rotate-your-phone overlay in portrait.
- **Accessibility:** tells never rely on colour alone (add a shape or wobble); reduce-screen-shake toggle next to mute.
- **localStorage** wrapped in try/catch.

## Game feel (starting values, tune by playtesting)

- Logical size 960x540, scaled to fit, 32px tiles
- Run speed 220 px/s, near-instant acceleration and stop
- Jump height about 3 tiles; releasing early cuts the jump short
- Coyote time 100 ms, jump buffer 120 ms
- Respawn under 500 ms, no loading screen
- Hazard hitboxes slightly smaller than the sprite
- A checkpoint just before each new trap

## Controls

- Keyboard: arrows or A/D to move; Space, W or Up to jump; R to restart
- Touch: left and right buttons, jump button, multi-touch

## Milestones

Work one milestone at a time. Stop after each one for a playtest. Commit after each milestone (run `git init` first; this folder isn't a repo yet).

Milestones 1 to 4 (Monday) are done; 5 was skipped (Monday is kept as is); 6, 7, 8 (Tuesday), 9 (Wednesday), 10 (Thursday), 11 (Friday) and 12 (Weekend) are done. Every planned milestone is built; next is playtesting and tuning. Tuning pass 1 (rage bait): ambushes on the calm road between traps (sinkhole, pop-up rebar, invisible overlay), the repaved pothole, monkey troops, a code freeze that lands on you, missing bridge planks, a hole in Production Is Down, uneven DNS fire, bunched .env bots; crash card moved to centre top and made big. Pass 2 (meaner): water tank and wrong-mark ambushes, no empty ambush spots from Wednesday, half the checkpoints gone from Wednesday, fainter tells, shorter warnings. Pass 3 (against hold-right-and-hop, which beat most of a day): wires that sag to head height (walk), a brick aimed at where you're going (stop), the tank now aimed at runners (stop, then jump it), and an ambush in the run-up of every slot that leaves room. Pass 4: the tank floods the road (speedrunners die), burnout (run 9 s without a break and you crash), a fake finish that turns into a ticket (Tuesday on, the level goes on 28 tiles), a checkpoint that fails to save (disk full). Pass 5: load-shedding blackout over a gap, a "quick call" that covers the screen as you jump, an npm-install bridge that fails on the last plank, a keyboard-layout swap, a 15 s standup (game paused, clock running), merge-conflict doors. Pass 6 (curve, measured over 30 seeds a day): Tuesday taught more new traps than Monday, so the brick and quick call now debut Wednesday and the merge-conflict doors Thursday (new traps a day: 8, 8, 6, 5, 6, 3); the disk-full checkpoint only fails where the stretch it joins stays 90 tiles or less (it could make 117). Pass 7 (twists): the same trap behaves differently on some days, so Monday's dodge kills you later: wires that drop to the road (Tue, Fri: jump, don't walk under), a "FIXED ✓" tank that goes when you stand still (Thu, Wkd: don't stop), a hard-hat worker who waits for you to stop (Fri, Wkd: keep moving). Party mode (LAN, `pnpm party`): a 4-letter room code fixes the build, everyone races as named ghosts, and each saved checkpoint earns a sabotage (in turn: huddle, blackout, 429, keyboard swap, Docker build that slows you, cookie banner; on one player you pick or everyone else; each waits for fair road, else a huddle after 5 s). Code traps: off-by-one (ambush, Wed on: the tile after the numbered gap caves), format on save (Wed, Fri: platforms shift a tile when you jump), infinite loop (Thu, Fri: the road loops until you headbutt `break;`), git rebase (Fri: commits move under you until "Successfully rebased").

### 1. Movement
Project setup (React + Vite + Phaser + TS strict), player, solid tiles, camera follow, keyboard input.
Done when: running and jumping feel tight, and `npm run build` passes.

### 2. Crashes and progress
Hazards, pits, instant respawn, checkpoint, crash counter, stack-trace crash message, PR-style results screen, best result in localStorage.
Done when: every trap resets fully on respawn.

### 3. Traps
- **Tech Debt patch:** looks like road with a `// TODO` stencil, drops shortly after being stepped on. (3 tiles wide and 120 ms, so you can't just walk across it.)
- **The Cow (Blocker):** sits still forever; jump over it.
- **Microbus:** waits, then charges when the player passes a trigger. Can be jumped.
- **"Done" flag:** slides away once ("Reopened by QA"), then a pit opens. The real finish ("Deployed") is further on.

Each trap has a small visual tell and can be beaten once known.
Done when: each trap is a separate class, placed from level JSON.

### 4. Level 1 and polish
About 60 to 90 seconds without crashing. Introduce each trap alone, then combine them. Touch controls, simple sounds with a mute button, screen shake on crash (with toggle), PM message card before the level.
Done when: it can be finished on desktop and on a phone in landscape.

### 5. Tune Monday
Playtest notes become changes: jump feel, trap timings, checkpoint spacing, readability of tells, sound and shake levels. Numbers change in `config.ts`, layout in the level JSON.
Done when: Monday feels fair and funny to a first-time player.
*Done after the tuning passes: Monday is the first impression, so it lost half its ambush spots, including both before the first checkpoint. The meanness starts Wednesday.*

### 6. A random day (on Monday)
- Seed in `Run` and a small seeded random function; same seed, same day
- Trap slots in level JSON, a slot stamp per trap type, the shuffle rules above
- Monday rebuilt as fixed set pieces plus slots, with a checkpoint before each slot
- Interruptions: a seeded scheduler plus PM ping, breach email, cookie banner, load-shedding
- Build number on the results card
- The bot plays 50 seeds at 60 and 144 Hz, all finished with 0 crashes
Done when: two fresh runs of Monday play differently, a respawn never changes the layout, and every tested seed is beatable.

### 7. The week loop
The structure every day plugs into, built with Monday and a rough Tuesday stand-in:
- Day list and order; a "Next day" button on the results card
- End-of-day sequence and the day title card (skippable)
- Crashes (and so the belly) carried across the week; per-day stats on each results card
- Saved progress, "Continue" on the title screen, replaying a reached day
- Sprint Retro screen after the last day
Done when: you can play Monday, go through the transition into Tuesday, quit, and continue where you left off.

### 8 to 12. One day each: Tuesday, Wednesday, Thursday, Friday, Weekend
Each: its new traps (as classes with slot stamps, from the pool above), its interruptions, its look, its PM message, its level of set pieces and slots. A checkpoint before each slot; the bot finishes 50 seeds at 60 and 144 Hz.

### Later (do not build yet)
- Built: patch notes on each day's card, crash markers (✗ where you crashed this run), shareable result and the daily level.
- Not built: level editor (a product of its own), leaderboard (needs a backend, which this game doesn't have).

## Checks for every milestone

- `npm run build` passes with no TypeScript errors
- No console errors
- Physics behaves the same at 60 Hz and 120 Hz+
- List what still needs a human playtest
