export type Tile = [x: number, y: number]

/** A trap placed in a level. Positions and trigger are in tiles. */
export interface TrapDef {
  type: string
  x: number
  y: number
  /** Trigger zone [x, y, width, height] in tiles, for traps that react to the player passing a point. */
  trigger?: [x: number, y: number, w: number, h: number]
  /** Per-placement overrides for this trap type's defaults in config.ts (TRAPS). */
  params?: Record<string, number>
}

export interface LevelData {
  id: string
  name: string
  /** ASCII rows, all the same length. '#' solid, '^' rebar (hazard), '.' empty. */
  tiles: string[]
  /** Spawn tile: the player stands in this tile, on the one below it. */
  spawn: Tile
  /** Checkpoint tiles, in the order the player reaches them. */
  checkpoints: Tile[]
  /** Finish ("Deployed") tile. */
  finish: Tile
  traps: TrapDef[]
  /** Stretches of flat road that get a random trap per run, from `pool` (see levels/slots.ts). */
  slots?: Tile[]
  /** Set by rollLevel: what each slot got this run. */
  slotPicks?: string[]
  /** Slot contents this level draws from, e.g. ["techDebt", "cow", "microbus", "rebar", "pothole"]. */
  pool?: string[]
  /** Spots of 4 tiles of flat road between the obvious traps, each given a small ambush per run from `ambushPool`. */
  ambushes?: Tile[]
  ambushPool?: string[]
  /** This day's twists: param overrides for every trap of a type, e.g. { "wires": { "drop": 1 } }. A placement's own params win. */
  twists?: Record<string, Record<string, number>>
  /** One checkpoint (picked per run) fakes its save: it lights up, then "disk full". */
  diskFull?: boolean
  /** Set by rollLevel: which checkpoint that is. */
  diskFullAt?: number
  /** Set by rollLevel: what this run put in each ambush spot. */
  ambushPicks?: string[]
  /** The day's weather and backdrop. Default: dusk. */
  look?: 'dusk' | 'monsoon' | 'cowork' | 'night' | 'blackout' | 'trek' | 'wedding' | 'highway' | 'tihar'
  /** Interruptions only this day has, on top of everyone's (e.g. ["rateLimit"]). */
  interruptions?: string[]
  /** Everyone's interruptions this day goes without (e.g. ["powerCut"] when the power is already off). */
  noInterruptions?: string[]
  /** The PM's message shown before the level. */
  brief: { from: string; time: string; messages: string[] }
}

const SURFACE = 0 // solid with open space above: road
const FILL = 1 // solid under solid: brick
const EMPTY = -1

/** Tile rows -> Phaser tilemap indexes. Throws on a broken level so the mistake shows at load. */
export function toTileGrid(level: LevelData): number[][] {
  const width = level.tiles[0]?.length ?? 0
  return level.tiles.map((row, y) => {
    if (row.length !== width) throw new Error(`${level.id}: row ${y} is ${row.length} wide, expected ${width}`)
    return [...row].map((c, x) => (c !== '#' ? EMPTY : level.tiles[y - 1]?.[x] === '#' ? FILL : SURFACE))
  })
}

export const SOLID_TILES = [SURFACE, FILL]

/** Every tile holding `char`. */
export function findTiles(level: LevelData, char: string): Tile[] {
  return level.tiles.flatMap((row, y) => [...row].flatMap((c, x): Tile[] => (c === char ? [[x, y]] : [])))
}
