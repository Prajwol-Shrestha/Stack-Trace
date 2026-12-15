# Levels

Levels are JSON in `src/levels/`. Adding a level, or moving things around in one, never needs scene code.

## Format

```json
{
  "id": "monday-01",
  "name": "Movement test",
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

## Adding a level

1. Create `src/levels/<id>.json`.
2. Import it where levels are chosen (currently `App.tsx`; a level list will come with more levels).
3. `pnpm build`, then play it through.

## Adding a hazard or crash cause

1. Pick a free tile character, or a trap type once traps exist (Milestone 3).
2. Build it in `LevelScene.create()` from the level data, like rebar (`findTiles(level, '^')`). Because respawn rebuilds the scene, it needs no reset code.
3. Add the cause to `CrashCause` in `game/crashes.ts`, with at least two messages ([docs/writing-jokes.md](writing-jokes.md)).
4. Put any numbers in `config.ts`.
