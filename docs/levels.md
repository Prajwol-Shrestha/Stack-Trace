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

## Level 1 (monday-01) layout

About 300 tiles. The fastest clean run is 43.7 s; a first clean run takes about a minute. Each section starts with a checkpoint:

| Tiles | Section |
|---|---|
| 0–42 | Intro: run, hop, climb; one rebar |
| 42–55 | Tech Debt alone |
| 55–102 | Cow alone, then up floating stairs to a rooftop and down its steps (knees: jumping off the roof crashes you) |
| 102–138 | Microbus alone |
| 138–166 | Patch, then a cow right after, then rebar |
| 166–222 | Tech debt compounds (patch, pit, patch), then rooftops of different heights |
| 222–262 | Rebar, then the microbus |
| 262–280 | A Tech Debt patch on a floating platform over rebar |
| 280–end | The fake Done flag, one last cow, the real finish |

## Adding a level

1. Create `src/levels/<id>.json`.
2. Import it where levels are chosen (currently `App.tsx`; a level list will come with more levels).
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
| `cow` | Left tile it lies in (takes 2), resting on the tile below | No | none | It's a cow wearing a BLOCKER tag. It never moves. |
| `microbus` | Front tile it stands in, resting on the tile below | Yes | `warnMs` 600, `speed` 360, `direction` -1 (drives left) | Shakes, "Pom pom!", "Khali cha! (there's space!)" |
| `doneFlag` | First tile of the road that drops, **on the road row**. Leave those cells `.` with a pit below. | Yes: put it just before the pit | `pitWidth` 3, `slideTiles` 6 | Says DONE, not DEPLOYED; a bug sits on the cloth |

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
