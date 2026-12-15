export interface LevelData {
  id: string
  name: string
  /** ASCII rows, all the same length. '#' = solid, '.' = empty. */
  tiles: string[]
  /** Spawn tile [x, y]: the player stands on top of the tile below it. */
  spawn: [number, number]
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
