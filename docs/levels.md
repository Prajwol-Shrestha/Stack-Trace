# Levels

Levels are JSON in `src/levels/`. Adding a level, or moving things around in one, never needs scene code.

## Format

```json
{
  "id": "monday-01",
  "name": "Commute",
  "brief": { "from": "PM", "time": "9:12 AM", "messages": ["small change before standup 🙏"] },
  "tiles": [
    "#....................#",
    "#........###.........#",
    "#####...#####..^^.####"
  ],
  "spawn": [3, 1],
  "checkpoints": [[10, 0]],
  "finish": [19, 1]
}
```

| Field | Meaning |
|---|---|
| `id` | File name without `.json`. Shown in the HUD and in crash traces. Also the save key. |
| `name` | Short human name, shown next to the id in the HUD. |
| `brief` | The PM's chat message shown before the level. Keep it to 2–4 short lines, in a PM's voice. |
| `tiles` | ASCII rows, all the same length. The loader throws if they aren't. |
| `spawn` | `[x, y]` tile the player stands in at the start. |
| `checkpoints` | Tiles in the order they're reached. A flag stands on each. |
| `finish` | Tile where the "DEPLOYED" banner stands. |

Coordinates are in tiles: `x` from the left, `y` from the top. A thing "standing in" tile `[x, y]` rests on top of tile `[x, y + 1]`.

### Tile characters

| Char | Meaning |
|---|---|
| `.` | Empty |
| `#` | Solid. Drawn as road if the tile above is open, brick otherwise. |
| `^` | Rebar hazard. Its hitbox is smaller than the drawing (`CRASH.hazardInset*` in `config.ts`). |

A pit is just a gap in the floor: falling off the bottom of the map is a crash.

### Size

The view is 960×540, which is 30×17 tiles, so 17 rows fill the screen height. The current levels are 17 rows tall.

## Design rules

The full rules are in [PLAN.md](../PLAN.md).
- **Jump reach:** a full jump rises about **3.2 tiles** and clears a gap of about **4 tiles** at a run. A 3-tile ledge is reachable; a 4-tile one isn't.
- **Knees:** drops over **7 tiles** crash the player, and past 5 tiles they see a "!" tell. Give long drops stairs, or make the drop the joke on purpose.
- **Introduce, then combine:** each new trap first appears alone, with a checkpoint right before it.

## Random slots

A day is hand-built set pieces plus **slots**: stretches of flat road that get one random thing from the level's `pool` each run.

```json
"slots": [[46, 15], [69, 15]],
"pool": ["techDebt", "cow", "angryCow", "microbus", "rebar", "pothole"]
```

- A slot is `[x, y]`: its first tile and the road row. It must be `SLOT.width` (16) tiles of flat road with 4 tiles of headroom; the loader throws if not.
- The run's seed (`Run.seed`) picks the contents (`levels/slots.ts`). A respawn rebuilds the same day; a new run reshuffles. Every pool item appears at least once if there are enough slots, and nothing fills two slots in a row.
- Each pool item is a **stamp** in `STAMPS` (`levels/slots.ts`): tile edits plus traps, relative to the slot. A new trap type needs a stamp to be used in a pool.
- **Leave 7 tiles of plain road after every slot, with the checkpoint 4 tiles in** (the generator's `slot()`): a microbus parks 2.5 tiles past its slot, and you must never respawn inside it.
- Put a checkpoint before every slot, and before every set piece.

| Pool item | What the slot gets |
|---|---|
| `pothole` | A 3-tile pit |
| `rebar` | 2 tiles of rebar |
| `techDebt` | A 3-tile Tech Debt patch over a pit |
| `cow` | A harmless Blocker cow |
| `angryCow` | A cow with 💢 that headbutts on any touch |
| `microbus` | A parked microbus at the far end, triggered near the start |
| `puddle` | A 3-tile monsoon puddle over a pothole |
| `coffee` | A coffee cup: faster, then the caffeine crash |
| `meeting` | A glass meeting room across the road; walk in and it locks you in for a "quick sync" |
| `hallucination` | A 4-tile pit under road that isn't there ("✓ verified") |
| `deprecated` | A 12-tile pit with two Framework of the Week platforms; each goes when you land on it |
| `flaky` | An 8-tile pit with a Flaky Test platform: ✓ PASS, ⚠ flaky?, ✗ FAIL on a loop |
| `envLeak` | A leaked key at the slot start; scraper bots run in from the far end to grab it |
| `legacy` | A "DO NOT TOUCH" legacy door in the road |
| `typosquat` | An 8-tile pit: `left-padd` at road level (fake), the real `left-pad` bridge 2 rows up |
| `monkey` | A troop of two temple monkeys that charge you for your phone after a tell; you land from the first into the second |
| `baja` | A wedding band turns in at the far end and marches at you |
| `relative` | An aunty beside the road, right before a 2-tile pothole: stop at its edge and she has you |
| `khasi` | A Dashain goat beside the road near the far end hops in front of you |
| `landslide` | A पहिरो sign at the start; rocks come down at the far end and roll at you |
| `police` | A traffic officer at a junction: stop at the line when he whistles |
| `tz` | A 6-tile gap and a bridge "deployed 17:00 UTC": wait at the edge for +5:45 |
| `ciDoor` | A door to the sky behind a required CI check: stand there to re-run it, go through on a fresh ✅ |
| `dependabot` | A bridge of auto-merged planks over a 9-tile gap; the 3.0.0 plank isn't there (which one is seeded) |
| `tempo` | A safa tempo comes from behind, faster than you: hop it |
| `fuel` | A fuel queue of motorbikes to walk along; jump the one with 💨 (seeded) |
| `jatra` | A one-tile-deep ditch near the start, the chariot parked at the far end: drop in, let it pass |
| `ping` | An 8-tile pit with the linge ping over it: ride the seat across |
| `kukur` | A garlanded dog asleep beside the road near the far end: stop when it growls |
| `deusi` | Deusi-bhailo singers in the road: jump them, or they hold you till you pay |
| `patake` | A 6-tile ladi lit from the far end: wait till it's all gone off |
| `phishing` | A 3-tile pothole covered by an "urgent" link: step on it and it drops |
| `autocomplete` | A 3-tile pothole under grey suggested road reading `// TODO: handle null`: a ghost |
| `autocompleteReal` | The same suggestion reading `return shortcut()`: it holds |
| `vibeBridge` | A 6-tile pit bridged by vibe-coded planks that fall behind you; the last plank is missing |
| `newModel` | A 🆕 v8 pickup, then a pothole with wires strung high over it: v8's jump reaches them |
| `migration` | Nine tiles of pit bridged a stretch at a time: each 📦 upgrade builds the next and breaks the one you're on |
| `rewrite` | Rewrite It in Rust: a good legacy road over an 8-tile pit. Walk up and it's deleted; wait for `cargo build`, then cross the new one |
| `dependencyHell` | A 2-high package tower: walk into it and it falls on you; stand on it or jump it |
| `mfaGate` | A 4-tall 2FA gate: wait for the code, go while it's valid |
| `giftCards` | The "CEO (external)" and gift cards at jump height: walk under |
| `eyeStrain` | The screen blurs past the sign, over a pothole; stand still to clear it |
| `stretch` | A stretch reminder before a pothole: stop a moment, or your jump is short |
| `chair` | An office chair on the road: walk into it and you sit while it sinks (time only) |
| `repaved` | A 1-tile pothole whose far side is a fresh 2-tile patch that drops: the small hop lands on it. Clear all three |
| `progress` | A 10-tile pit with a deploy progress bar that fills to 99% and stops 3 tiles short |
| `popup` | A 7-tile pit with an update dialog over it: the big blue "Restart now" drops you, the small grey "Later" holds |
| `freeze` | A giant ⏸ CODE FREEZE drops onto the road ahead of you (its shadow is there all along); jump it |
| `fridayDeploy` | Floating steps up to a ledge over the road, ending in a 🔥 incident. Take the road underneath, and the fire drops onto it as you come (📟 "it spread to prod"): wait for the rollback |

## Fake finish, full disk, burnout

- **`outage`** (ambush): a load-shedding schedule on a pole, then a 2-tile gap. Pass the pole and the screen goes black for `darkMs` 1300: jump from memory.
- **`quickCall`** (ambush): "PM is typing…" over a 2-tile gap. Take off near it and a call screen covers the middle (`showMs` 1400). The game runs on underneath.
- **`autocorrect`** (ambush): "Input: नेपाली (Romanized)", then left and right swap for `swapMs` 2000. Tell: the popup. Beat it: let go.
- **`npmInstall`** (slot, Wed/Thu/Fri): an 8-tile pit; a bridge installs plank by plank and one plank fails (ERESOLVE): which one is seeded per run, never the first two. The planks after it install slowly (`slowMs`, "resolving peer dependencies…") while `npm audit fix --force` removes them from the start. Hop the failed plank's gap, wait for the next one, keep ahead of the fix.
- **`mergeConflict`** (slot, Thu/Fri): a low passage with two doors, `<<<<<<< HEAD` and `>>>>>>> main`. One door's floor drops (seeded per run). The ceiling stops you jumping both.
- **`formatOnSave`** (slot, Wed/Fri): a 10-tile pit with two 2-tile platforms and "⚙ format on save". Every jump near it is a save: the platforms shift `shiftTiles` (1) mid-air, and the next save shifts them back. Steer to where they went.
- **`infiniteLoop`** (slot, Thu/Fri): `while (true) {` ... `}` over 10 tiles of road. Reach the `}` and you're back at the top; the third lap crashes ("PageUnresponsive"). Jump into the `break;` block over the middle to get out.
- **`gitRebase`** (slot, Fri): two commits over a 10-tile pit. Walk up and `git rebase -i main` moves them every `stepMs` (4 steps, `REBASE_LAYOUTS`); whatever stands on one falls. "Successfully rebased" puts them back where they started. Wait for it.
- **`ticket`** (a trap, Tuesday on): a second DEPLOYED banner where the finish used to be, over a 3-tile pit. Touch it: the jingle, "✓ DONE! 🎉", then the road drops and it's "TICKET-4128: one small thing". The real finish is 28 tiles on, no checkpoint in between, two ambush spots on the way. Tell: the asterisk. Beat it: jump the finish. `delayMs` 250.
- **`"diskFull": true`** (a level field, Tuesday on): one checkpoint per run (from the seed, `diskFullAt`) lights up, then a beat later drops its flag: "commit failed: ENOSPC". It isn't saved, every time you pass it. It only picks a checkpoint where the two stretches it joins add up to `DISK_FULL.maxStretchTiles` (90) or less, so it never makes a 100+ tile run without a save (Wednesday's checkpoints are too far apart: it never fires there). `DISK_FULL.failMs` in config.
- **Burnout** (every level, in LevelScene): moving adds up; standing still for `BURNOUT.restMs` resets it; `BURNOUT.limitMs` of moving without a break crashes you. The HUD meter shows from `warnAt`, and the developer goes red. Keep `limitMs` well over any stretch a level forces you to run non-stop.

## Ambushes

The slots are where a player expects a trap. Ambushes are where they don't: the calm 4 tiles of road
right after a trap (just before the next checkpoint, so dying there sends you back past the trap you
just beat) and the spawn run-up. A level lists the spots in `ambushes` (`[x, y]`, y = road row, 4 tiles
of flat road with headroom) and what may go there in `ambushPool`; each run fills every spot from the
seed, like slots (`ambushPicks`). Tells are subtle on purpose, but every one has one, and it's learnable
after one death.

Each day debuts a few ambushes and mixes in some it already taught, so no two days feel the same:
Monday the road (sinkhole, pop-up rebar, wires, tank), Tuesday debuts the overlay (it already has
the most new slot traps), Wednesday the brick, quick call, wrong mark and keyboard swap, Thursday the
load-shedding and the merge-conflict doors. Friday gets all of them
(release day). The weekend gets the Kathmandu ones, plus the PM's quick call (it's never the weekend for him).

| Ambush | What happens | Tell | Beat it |
|---|---|---|---|
| `none` | Nothing. Keeps you guessing | | |
| `sinkhole` | 2 tiles of normal-looking road cave in as you step on them | A faint orange "PIPE" spray mark | Jump it |
| `popRebar` | Rebar springs out of the road when you walk up to it (not when you land near it) | The tips poke out of the road | Jump before you're on it |
| `overlay` | A 2-tile gap with an invisible block 2 tiles up; a full jump bonks your head and drops you in | A 1px outline at 5% opacity | Walk to the very edge, tap jump |
| `tank` | A rooftop water tank on a slab over the road lets go as you run up, timed to land on a runner; it splits and 1000 L floods the road ahead for a second, so anyone past it (ran, hopped, jumped) is washed off | It wobbles, then "kreeek" | Stop on the creak, let it land and drain, jump the tank (it's in the road now) |
| `wires` | A bundle of ISP cables between two poles sags to just over your head as you walk up | The bundle, then "bzzt" | Walk under. Any jump, even a tap, touches it |
| `brick` | A worker on bamboo scaffolding shouts and drops a brick aimed at where you'll be | The scaffolding, then "OI!" | Stop when he shouts; it lands in front of you |
| `offByOne` | A 1-tile gap numbered "0" and `for (i = 0; i <= 1; i++)`; the next tile (index 1) looks like road and caves | The faint "1" on that tile | A full jump from the edge; a hop lands on index 1 |
| `manja` | Dashain: a cut kite's string hanging at head height; "chet!" and it drops to the road (the wires' drop twist, `kite: 1`) | The kite in it, then "chet!" | Let it land, then jump it |
| `wrongMark` | "PIPE" is sprayed one tile early, on solid road; the 3 unmarked tiles after it cave | The mark (in the wrong place) | A full jump from the mark, not a hop over it |

### Twists: same trap, another day

A level's `twists` (`{ "wires": { "drop": 1 } }`) overrides params for every trap of that type that day
(`rollLevel` merges it in; a placement's own `params` win). The point: the dodge you learned on Monday
is how you die on Thursday. Each twist looks different (its own tell) and has its own crash cause, so the
first-crash hint teaches it.

| Twist | Days | What changed | Tell | Beat it |
|---|---|---|---|---|
| wires `drop: 1` | Tue, Fri | Already sagging at head height; walk up and the other tie snaps, the bundle lands on the road (live only once it's down; land too close to it and it holds) | Hanging low, sparking fast, "bzzt… SNAP" | Let it land, then jump it |
| tank `fixed: 1` | Thu, Wkd | Never drops on a runner. Stand still near it (0.35 s) and it goes, and the flood runs left, at you | "FIXED ✓", tape, extra wires, no wobble | Run under it, don't stop |
| brick `aim: 0` | Fri, Wkd | The worker shouts and waits; stop near the scaffolding and he drops it on your head | A hard hat, "OI! 🎯 stay there" | Keep moving |

Wednesday's own twist is the wrong mark (a sinkhole with the spray paint one tile early).

Add spots by hand: the 4 tiles before each checkpoint and
one in the spawn run-up, wherever that's flat, clear road. Monday's pool is `none`, `sinkhole`, `popRebar`, `tank`, `wires`, `brick`; Tuesday adds the rest; from Wednesday there's no `none`.

Slots get one too: when a slot rolls content that leaves its first 6 tiles alone (`ROOMY` in slots.ts: pothole, cow, legacy, ...), its first 4 tiles get an ambush from the same pool. So the run-up to a trap is a trap.

Ambushes go off only for someone coming from the left on the ground (they never fire at a respawn just past them, or at someone mid-jump from the last trap): beatable per piece, so beatable together.

From Wednesday on, every other checkpoint is gone: a death costs more.

## Level 1 (monday-01) layout

About 330 tiles; the bot's fastest clean run is about 45 to 50 s depending on the seed. Fixed set pieces around 7 random slots:

| Tiles | Section |
|---|---|
| 0–43 | Intro: run, hop, climb (fixed) |
| 46–108 | 3 slots |
| 112–152 | Knees: floating stairs to a rooftop; take the steps down, jumping off the roof crashes you (fixed) |
| 156–195 | 2 slots |
| 199–235 | Rooftops of different heights (fixed) |
| 242–281 | 2 slots |
| 285–300 | A Tech Debt patch on a floating platform over rebar (fixed) |
| 304–end | The fake Done flag, one last (harmless) cow, the real finish (fixed) |

## Adding a level

1. Create `src/levels/<id>.json`.
2. Add it to `WEEK` in `src/levels/week.ts` (one entry per day, in order; the retro follows the last). Its `brief` continues the story from the day before.
3. `pnpm build`, then play it through.

## Traps

Traps are listed in the level's `traps` array. Each one is built from its definition every time the level is (re)built, so a trap never needs reset code.

```json
{ "type": "microbus", "x": 97, "y": 14, "trigger": [88, 0, 1, 17], "params": { "speed": 420 } }
```

| Field | Meaning |
|---|---|
| `type` | One of the types below. An unknown type throws at load and lists the known ones. |
| `x`, `y` | Tile position. Its meaning depends on the type (below). |
| `trigger` | `[x, y, w, h]` in tiles: the zone that sets the trap off. Only for traps that need one. A full-height column (`[x, 0, 1, 17]`) catches the player whether they're walking or jumping. |
| `params` | Optional overrides for that type's defaults in `config.ts` → `TRAPS`. |

| Type | `x`, `y` | Trigger | Params (defaults in `TRAPS`) | Tell |
|---|---|---|---|---|
| `techDebt` | First tile of the patch, **on the road row**. Leave those cells `.` with a pit below. | No: standing on it sets it off | `width` 3, `delayMs` 120 | Off-colour, cracked asphalt stencilled `// TODO` |
| `cow` | Left tile it lies in (takes 2), resting on the tile below | No; `stand`/`moves`: walking up within `wakeRangePx` | one of `angry` (headbutts on any touch), `stand` (stands up twice as tall; the head headbutts: full jump), `moves` (walks `moveTiles` at you: jump early), `calf` (a calf right behind her: jump both) | BLOCKER tag. Angry: 💢, red flush. Stand: zzz. Moves: tail swishing fast. Calf: 💕 |
| `microbus` | Front tile it stands in, resting on the tile below | Yes | `warnMs` 800, `speed` 360, `direction` -1 (drives left) | Shakes, "Pom pom!", "Khali cha! (there's space!)" |
| `doneFlag` | First tile of the road that drops, **on the road row**. Leave those cells `.` with a pit below. | Yes: put it just before the pit | `pitWidth` 3, `slideTiles` 6 | Says DONE, not DEPLOYED; a bug sits on the cloth |
| `puddle` | First water tile, **on the road row**. Leave those cells `.` with a pit below (`shallow`: real road). | No; `splash`/`spread`: walking up within `rangePx` | `width` 3; one of `shallow` (walk through; the stamp puts rebar where a jump lands), `splash` (a bike's spray: wait), `spread` (the far tile goes: jump from the edge) | Rain rings on the water, a chappal floating in it |
| `coffee` | Tile the cup stands in | No: touching it | `boost` 1.4, `boostMs` 2500, `slow` 0.85, `slowMs` 2000 | It's free coffee. Nothing is free. |
| `meeting` | Left tile of the room, the row it stands in (2 tall) | Yes: the invite | `width` 4, `lockMs` 2500 | 📅 calendar invite bubble |
| `estimate` | First tile of the bar, **on the road row**, over a gap of `span` | Yes: a few tiles before | `start` 3, `span` 10, `growTilesPerSec` 6 | The bar's label: 2 days → Q3 (probably) |
| `deadline` | Left pole's tile, standing on the row below (8 tiles wide) | Yes | `flipMs` 900 | Harmless: the deadline moves earlier as you pass |
| `smallChange` | The fake finish tile | Yes: a few tiles before | `slideTiles` (to the real finish) | Harmless: the PM moves the finish |
| `hallucination` | First tile, **on the road row**. Leave those cells `.` with a pit below. | Only with `flag` 1: the AI says it deployed | `width` 4, `flag` 0 (1 = fake Deployed finish on it), `shimmerMs` 700 | It shimmers; real road doesn't. "✓ verified" |
| `deprecated` | First platform's left tile, **on the road row**; the pit under all of them (and a `gap` before and after) is in the tiles | Only with `models` 1 | `count` 2, `width` 3, `gap` 2, `deprecateMs` 900; with `models` 1: `releaseMs` 800, `lifeMs` 2400, `warnMs` 700 | A version label on each; ⚠ deprecated before it goes. Models cycle forever, so waiting at the edge is safe |
| `flaky` | Left tile of the platform, **on the road row**; the pit (and a `gap` each side) in the tiles | No | `width` 4, `gap` 2, `passMs` 2400, `warnMs` 800, `failMs` 1200 | "⚠ flaky?" and a flicker before it fails |
| `envLeak` | Tile the bots start in, standing on the row below; they run left to the trigger | Yes: the key drops there | `warnMs` 900, `count` 3, `spacing` 26, `speed` 240 | "git push · .env committed 🙃", then "🤖 key found in 4 s" |
| `legacy` | Tile it stands in (1 wide, 2 tall) | No: touching it | none | "⚠ DO NOT TOUCH · works, nobody knows why" |
| `typosquat` | First tile of the fake bridge, **on the road row** (cells empty, pit below); the real bridge is tiles `realUp` rows higher | No | `width` 8, `realUp` 2 | The spelling: `left-padd` vs `left-pad` |
| `progress` | First tile of the bar, **on the road row**, over a pit `span` wide | Yes: a few tiles before | `span` 10, `missingTiles` 2, `start` 1, `fillTilesPerSec` 10, `etaMs` 900 | The track shows where 100% would be; "99% · about 2 min left" |
| `prodDown` | First tile, **on the road row** (cells empty, pit below) | Yes: siren and red flash; the collapse starts when you step on it | `width` 24, `collapseTilesPerSec` 5.5, `headStartTiles` 1.5, `flashMs` 400 | "🚨 PROD IS DOWN · don't stop" |
| `fridayDeploy` | Tile the fire stands in, at the end of the ledge; the steps and ledge are tiles | No: touching the fire; on the road below, within `rangePx` | `drop` rows down to the road (0 = it stays up), `rangePx`, `minPx`, `fallMs`, `burnMs` | "🚀 shortcut: just deploy it, it's Friday →", INCIDENT #1 |
| `monkey` | Tile it sits in, standing on the row below | Yes: "🐒 wants your phone", then it charges | `warnMs` 700, `speed` 200, `goneBehindPx` 400 | The tell, then it runs left at you |
| `baja` | Tile the first player stands in, standing on the row below; they march left | Yes: "dhum dhum", then they march | `warnMs` 700, `speed` 140, `count` 3, `spacing` 26 | The drum, then the band, shoulder to shoulder. Jump it |
| `relative` | Tile she stands in, beside the road (not solid) | No: being near her | `waveRangePx` 260, `rangePx` 110, `stillMs` 350 | "👋 babu! ke cha?", then 👀. Stop within `rangePx` and it's salary and marriage questions. Keep moving |
| `khasi` | Tile it lands in, standing on the row below (it waits a tile right, beside the road) | No: you within `rangePx`, on the ground, coming from the left | `rangePx` 200, `minPx` 140, `hopMs` 260, `bleatRangePx` 360 | "myaaa", then the hop. Solid once it lands; touch it and it butts |
| `tz` | First gap tile, on the road row (`width` tiles of pit in the tiles) | No: you within `rangePx` of the edge, on the ground | `width` 6, `rangePx` 200, `lateMs` 1800 | A faint bridge "✓ deployed 17:00 UTC", then "⏳ Kathmandu is UTC+5:45". Solid after `lateMs` |
| `ciDoor` | The door's tile (the row you stand in) | No: you within `rangePx`, on the ground | `rangePx` 160, `rerunMs` 1500, `openMs` 1500, `warnMs` 500, `needMs` 650 | 🟡 re-running, ✅ passing, "(flaky?)" for the last `warnMs`, then it shuts; in the doorway then is a crash |
| `dependabot` | First gap tile, on the road row (`planks` tiles of pit in the tiles) | No | `planks` 9 | A version on each plank; the 3.0.0 one has no body. Never the first plank, and a full jump from the one before lands on a real one |
| `tempo` | Where you hear the horn (the row you stand in) | No: you reach it, having come from the left on the ground | `minPx` 120, `speed` 520, `widthPx` 44, `heightPx` 24, `gonePx` 900 | "← peep peep!" at the left of the screen; it spawns just off-screen behind you |
| `fuel` | The first bike's tile (the row they stand in) | No | `bikes` 8, `heightPx` 24, `firstRunning` 4 | 💨 from the running bike's exhaust. Any touch of it crashes |
| `police` | The stop line's tile (the row you stand in) | No: you within `rangePx` of the line, on the ground | `rangePx` 200, `minPx` 100, `turnPx` 48, `spawnPx` 500, `speed` 360 | "tweeeet! ✋", then a bus from ahead that turns off `turnPx` past the line. Stop at the line; "👉 jaau!" when it's gone |
| `jatra` | First ditch tile, on the road row (`ditch` tiles empty, solid floor below) | No: you within `rangePx` of the ditch, on the ground | `ditch` 2, `widthTiles` 3, `heightTiles` 5, `gapTiles` 6, `clearPx` 4, `rangePx` 200, `speed` 100 | The parked chariot, then "ho! ho!". Too tall to jump; its hitbox stops `clearPx` above the road, so the ditch is cover |
| `ping` | First tile of the pit, on the road row (`width` empty, pit below) | No | `width` 8, `seatPx` 64, `amplitudeDeg` 35, `periodMs` 3200 | The swing; its seat comes level with the road at each edge. Walk on, stand still, walk off |
| `kukur` | The tile it lies in, beside the road (not solid) | No: you within `growlRangePx`, on the ground, from the left | `growlRangePx` 240, `minPx` 170, `biteRangePx` 100, `stillMs` 600, `waitPx` 150 | "grrr…". Stop and stand still `stillMs` and it sleeps; still coming inside `biteRangePx` and it bites |
| `deusi` | First of the 2 tiles they stand in | No: walking into them | `rangePx` 260, `holdMs` 3200, `verses` 3 | "deusi re! 🥁". Harmless: they hold you `holdMs`, then let you through. Jump them |
| `patake` | First tile of the string (the row you stand in) | No: you within `lightRangePx` of it | `width` 6, `tilesPerSec` 4, `pauseMs` 900, `blastPx` 20, `blastHeightPx` 44, `waitPx` 64 | "tsss…" at the far end; the bangs run at you, smoulder halfway, go again. Wait short of it |
| `landslide` | The sign's tile; rocks come down `width` tiles further on | Yes: pebbles, then rocks | `width` 12, `warnMs` 600, `rockMs` 1400, `speed` 170, `minPx` 160, `rangePx` 700 | The sign, the scar on the hill, "krrr…". Uneven beat; stops once you're past |
| `phishing` | First tile of the link, on the road row (cells empty, pit below) | No: stepping on it | `width` 3, `delayMs` 120 | "📧 URGENT: verify your account"; the link reads `verify-l0gin.co`, with a zero |
| `tokenLimit` | First tile of the bridge, on the road row (cells empty, pit below) | No: your first step on it | `width` 12, `limitMs` 3000, `maxTokens` 4096 | The counter: "generating… n / 4,096 tokens". At the limit, "…" and it drops |
| `autocomplete` | First tile, on the road row (cells empty, pit below) | No | `width` 3, `real` 0 | The suggestion text: `// TODO` = ghost, `return shortcut()` = solid. Both look grey |
| `vibeBridge` | First tile, on the road row; `width` tiles empty, pit below | No: your first step on it | `width` 6, `graceMs` 250, `collapseMs` 260 | "✨ vibe-coded · 0 tests", the 🐛 where the last plank should be |
| `newModel` | The pickup's tile, on the tile below | No: grabbing it | `boost` 1.35, `boostMs` 2500, `wireX` 7, `wireW` 3, `wirePx` 160 | The changelog popup ("known issues: ceilings"), the wires |
| `migration` | First tile of the bridge, on the road row; `segments` × `segW` tiles empty, pit below | No: stepping on each stretch | `segments` 3, `segW` 3, `dropMs` 900 | "🚧 migration in progress · do not stop", the 📦 labels, the outline of the next stretch, the shake |
| `rewrite` | First tile of the road, on the road row; `width` tiles empty, pit below | Yes: `rangePx` before the road (you're still on real road) | `width` 8, `rangePx` 224, `buildMs` 2800, `crates` 312 | "🦀 proposal: rewrite it in Rust?" over a road that works, then the build bar |
| `dependencyHell` | The bottom crate's tile, on the tile below | No: touching its side | `height` 2 | It wobbles; "npm WARN peer dep" |
| `npc` | The tile they stand in, on the tile below | No: they speak when you're near | `who` 0–3, `rangePx` 120 | Flavour only |
| `mfaGate` | The gate's bottom tile, on the tile below | No: you within `rangePx` | `height` 4, `rangePx` 200, `sendMs` 1200, `openMs` 1400, `resendMs` 600 | "📱 sending code…", then the countdown |
| `giftCards` | The "CEO"'s tile, on the tile below; cards over the next tiles | No | `count` 3, `spacingPx` 40, `lowPx` 48 | "CEO (external)" and the ask |
| `eyeStrain` | The sign's tile | Yes: the blur starts | `growMs` 2500, `maxBlur` 3, `stillMs` 500 | The screen-time sign; the blur itself (WebGL only) |
| `stretch` | The reminder's tile; the pothole `pitX`.. tiles on | No | `pitX` 9, `pitW` 3, `stillMs` 450, `lockPx` 48, `hunch` 0.45 | "🧘 time to stretch? (ignored ×2)"; the hunch when it locks |
| `chair` | The tile it stands in, on the tile below | No: walking into it | `sitMs` 900 | It already sits low |
| `bridge` | First plank, **on the road row** (cells empty, gorge below) | No: each plank drops `dropMs` after you touch it; the pager goes off on the first | `width` 18, `dropMs` 380, `sagPx` 10 | Ropes, "📶 1 bar here", "📟 PAGER" |
| `sinkhole` | First tile, **on the road row** (cells empty, pit below) | No: stepping on it | `width` 2, `delayMs` 60, `markAlpha` 0.25, `markAt` 0 (-1: mark one tile early, on solid road) | Faint "PIPE" mark |
| `popRebar` | The tile it stands in (on the road row below) | No: walking up within `rangePx` | `rangePx` 50, `riseMs` 110, `tipsPx` 5 | Tips in the road |
| `overlay` | First tile of the gap, **on the road row** (the block starts a tile before) | No | `width` 2, `upTiles` 2, `outlineAlpha` 0.05 | Faint outline; shows itself once hit |
| `tank` | The tile it lands in (on the road row below; the ambush puts it at the spot's far end, so there's road to land and stop on) | No: your speed (lets go `fallMs` before a runner is under it) | `upPx` 96, `fallMs` 340, `minLeadPx` 40, `floodPx` 320, `floodHeightPx` 14, `floodMs` 1000 | Wobble, "kreeek" |
| `wires` | First tile it spans (row you stand in) | No: walking up within `rangePx`, on the ground | `width` 3, `highPx` 150, `lowPx` 40, `rangePx` 70, `sagMs` 160; `coil` -1/1: a loose end lands under the first/last tile instead (hop it) | The bundle; "bzzt"; coil: "SNAP" |
| `liveWire` | Tile the pole stands in (slot only: needs flat road both sides) | No: always swinging | `pivotPx`, `lengthPx`, `amplitudeDeg`, `periodMs`, `waitPx` | The sparking end, swinging. Go when it's out at your side |
| `pole` | Tile its foot stands in; it falls right, `lengthTiles` long | No: walking up within `rangePx` | `fallMs`, `minPx` | The crack, the lean, "krrrk…". Wait, then jump it |
| `ransomware` | Where the wave starts (row you stand in) | Yes | `lengthTiles`, `speed` (slower than you), `heightPx` | "🔄 auto-update: ON", the red wave. Don't stop till the patch |
| `brick` | The tile you trigger it from (row you stand in) | No: passing it | `dropPx` 200, `fallMs` 420 | Scaffolding; "OI! 🧱" |
| `dns` | Bottom tile of the gate (3 tall); DNS sits 3 tiles past it | Yes: it starts resolving and firing | `gateMs` 4500, `shotMs` 1100, `shotSpeed` 180, `shotRangePx` 600 | The boss and its "resolving…" label; shots roll along the road. Then "it was DNS" |
| `womm` | First tile, **on the road row**, over a 3-tile pit | Yes: where it counts as reached (kept in `run.seen`) | `width` 3, `delayMs` 120 | First time: "✓ works on my machine", solid. After a respawn behind it: "🚀 deployed to prod", drops |
| `popup` | First tile of the pit, **on the road row** | No: landing on "Restart now" | `restartW` 3, `laterAt` 4, `laterW` 3, `delayMs` 120 | Big blue button vs small grey one |
| `freeze` | Tile it lands in, standing on the row below | Yes: it falls (lands before you arrive) | `fallPx` 260, `fallMs` 350 | Its shadow on the road |
| `noSignal` | First column of the stretch (row: where its sign goes) | No: being in it | `width` 26, `graceMs` 6000 | "📶 ✗ no signal ahead"; inside, the page escalates P2 → P1 → manager → VP |
| `approve` | First tile of the trapdoor, **on the road row** (cells empty, pit below) | No: standing on it | `width` 3, `delayMs` 120, `wallX/wallY/wallW/wallH` (the diff to paint on a wall) | A big green "✓ Approve" in front of a wall of diff |
| `outage` | Tile where it goes dark, on the road row (the gap is 2 tiles on) | No: walking up to it | `darkMs` 1300, `diyo` 0 (1 = Tihar: oil lamps on the road burn through the dark, none over the gap) | The load-shedding schedule board ("today: 4–6 PM") |
| `quickCall` | First tile of the 2-tile gap, on the road row | No: jumping near it | `showMs` 1400 | "PM is typing…" |
| `autocorrect` | Where it triggers (the row you stand in) | No: passing it | `tellMs`, `swapMs` 2000 | The keyboard-layout popup |
| `npmInstall` | First plank tile, on the road row; the pit is in the tiles | Yes: where it starts installing | `count` planks (one fails, seeded), `buildMs`, `slowMs`, `auditMs` | The install progress text; ✗ over the failed plank |
| `mergeConflict` | First door's first tile, on the road row (2-tile doors, a tile of road between, pit under both) | No | `delayMs` 80 | `<<<<<<< HEAD` / `>>>>>>> main`; which door drops is this run's |
| `ticket` | First tile of the 3-tile pit, on the road row | No: touching the fake finish | `delayMs` 250 | The asterisk, and the road going on past it |
| `offByOne` | First tile of the gap, on the road row (that gap plus one more tile empty, pit below) | No: landing on the extra tile | `width` 1, `delayMs` 60, `tellAlpha` 0.35 | `for (i = 0; i <= 1; i++)` and a faint index on the tile that caves |
| `infiniteLoop` | First tile of the loop (the row you stand in) | No: reaching the `}` | `width` 10, `laps` 3, `breakUpTiles` 3 | `while (true) {`, ↻ arrows, the `break;` block over the middle |
| `formatOnSave` | First tile of the pit, on the road row (pit in the tiles) | No: every jump near it | `pit` 10, `width` 2, `firstAt` 2, `secondAt` 6, `shiftTiles` 1, `shiftMs` 120 | "⚙ format on save" |
| `gitRebase` | First tile of the pit, on the road row (pit in the tiles) | Yes: the rebase starts | `pit` 10, `width` 2, `stepMs` 550, `moveMs` 150; layouts in `REBASE_LAYOUTS` | "$ git rebase -i main", then "Rebasing (n/4)…" |

A level's `look` is `"dusk"` (default), `"monsoon"` (grey sky, rain), `"night"` (the office after hours), `"blackout"` (power cut: dark except a warm glow around you), `"trek"` (clear morning on a trail above the valley), `"wedding"` (a party palace lit up on a Saturday evening), `"highway"` (the road out of the valley at Dashain: terraces, the river, kites), `"tihar"` (Laxmi Puja night: a lane of houses strung with lights) or `"cowork"` (clear day, co-working space, framework graveyard). `interruptions` adds a day's own interruptions to everyone's: `["rateLimit"]` (Wednesday's 429: no jumping for a moment, only with flat road ahead) `["twoFactor"]` (Thursday's 2FA codes: a harmless toast) and `["prodAlert"]` (the pager, Friday and the Weekend: a red flash and a toast). `noInterruptions` drops everyone's, e.g. `["powerCut"]` when the power is already off.

## Adding a trap type

1. Create `src/traps/<Name>.ts` extending `Trap` (`src/traps/Trap.ts`). Build everything in the constructor. That is the reset.
2. The base class gives you:
   - `param(TRAPS.<type>, 'name')`: a placement override, else the default from config.
   - `onTrigger(fn)`: runs once when the player enters the zone.
   - `solid(...)`: an invisible box the player collides with.
   - `say(...)`: a speech bubble kept on screen, for tells.
   - `ctx.crash(cause)`: crash the player.
   - `fakeRoad()` / `dropRoad()`: road that gives way.
3. Override `update(deltaMs)` only if the trap needs per-frame work.
4. Register it in `src/traps/index.ts` and add its defaults to `TRAPS` in `config.ts`.
5. If it kills, add a cause to `CrashCause` in `game/crashes.ts` with at least two messages ([writing-jokes.md](writing-jokes.md)).
6. Give it a tell, and check it can be beaten once known.

## Adding a tile hazard

For something as simple as rebar, use a tile character instead of a trap: build it in `LevelScene.create()` from `findTiles(level, '<char>')`, and add a crash cause as above.
