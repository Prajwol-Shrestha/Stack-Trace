// A random day: each slot in a level gets one trap from the level's pool, chosen by the run's seed.
// The seed lives in Run, so a respawn rebuilds the exact same day; a new run reshuffles.
import { SLOT, DISK_FULL } from '../config'
import { seeded, shuffle } from '../systems/random'
import type { LevelData, Tile, TrapDef } from './level'

/** What a slot's contents change: tile edits and traps, relative to the slot's road tile. */
interface Stamp {
  tiles?: [dx: number, dy: number, char: string][]
  traps?: (x: number, y: number) => TrapDef[]
}

/** A pit `width` tiles wide, from the road down to the bottom of the level (edits below the grid are skipped). */
const hole = (dx: number, width: number): [number, number, string][] =>
  Array.from({ length: width * BOTTOMLESS }, (_, i) => [dx + (i % width), Math.floor(i / width), '.'])
const BOTTOMLESS = 32 // rows; deeper than any level

/**
 * Every slot content a pool can name. Each fits in SLOT.width tiles of flat road and can be beaten
 * by a player who knows it. (y is the road row; things stand in row y - 1.)
 */
const STAMPS: Record<string, Stamp> = {
  pothole: { tiles: hole(6, 3) },
  // A one-tile pothole, freshly "repaved" on the far side: the small hop lands on the patch. Clear all three.
  repaved: { tiles: hole(6, 3), traps: (x, y) => [{ type: 'techDebt', x: x + 7, y, params: { width: 2 } }] },
  rebar: { tiles: [[7, -1, '^'], [8, -1, '^']] },
  techDebt: { tiles: hole(6, 3), traps: (x, y) => [{ type: 'techDebt', x: x + 6, y }] },
  cow: { traps: (x, y) => [{ type: 'cow', x: x + 7, y: y - 1 }] },
  angryCow: { traps: (x, y) => [{ type: 'cow', x: x + 7, y: y - 1, params: { angry: 1 } }] },
  standCow: { traps: (x, y) => [{ type: 'cow', x: x + 7, y: y - 1, params: { stand: 1 } }] },
  calfCow: { traps: (x, y) => [{ type: 'cow', x: x + 7, y: y - 1, params: { calf: 1 } }] },
  // Lies further in: it walks two tiles at you.
  movingCow: { traps: (x, y) => [{ type: 'cow', x: x + 10, y: y - 1, params: { moves: 1 } }] },
  // Parks at the slot's far end (and 2.5 tiles past it); the trigger is near the start.
  microbus: { traps: (x, y) => [{ type: 'microbus', x: x + SLOT.width - 1, y: y - 1, trigger: [x + 2, 0, 1, 99] }] },
  // Tuesday
  puddle: { tiles: hole(6, 3), traps: (x, y) => [{ type: 'puddle', x: x + 6, y }] },
  // Real road under shallow water, and rebar right where a pothole jump from its edge comes down.
  shallowPuddle: { tiles: [[10, -1, '^'], [11, -1, '^']], traps: (x, y) => [{ type: 'puddle', x: x + 6, y, params: { shallow: 1 } }] },
  splashPuddle: { tiles: hole(6, 3), traps: (x, y) => [{ type: 'puddle', x: x + 6, y, params: { splash: 1 } }] },
  spreadPuddle: { tiles: hole(6, 3), traps: (x, y) => [{ type: 'puddle', x: x + 6, y, params: { spread: 1 } }] },
  coffee: { traps: (x, y) => [{ type: 'coffee', x: x + 5, y: y - 1 }] },
  meeting: { traps: (x, y) => [{ type: 'meeting', x: x + 7, y: y - 1, trigger: [x + 2, 0, 1, 99] }] },
  // Wednesday
  hallucination: { tiles: hole(6, 4), traps: (x, y) => [{ type: 'hallucination', x: x + 6, y }] },
  // Pit from x+4 to the slot's end; two platforms in it, 2-tile gaps (the road resumes after the slot).
  deprecated: { tiles: hole(4, 12), traps: (x, y) => [{ type: 'deprecated', x: x + 6, y }] },
  // Thursday
  flaky: { tiles: hole(5, 8), traps: (x, y) => [{ type: 'flaky', x: x + 7, y }] },
  envLeak: { traps: (x, y) => [{ type: 'envLeak', x: x + SLOT.width - 1, y: y - 1, trigger: [x + 3, 0, 1, 99] }] },
  legacy: { traps: (x, y) => [{ type: 'legacy', x: x + 8, y: y - 1 }] },
  // The fake at road level over the pit; the real bridge 2 rows up, a tile in from each edge.
  // A slot of its own, flat: you need road to wait on before the swing, and to land on (not an ambush after a pit).
  liveWire: { traps: (x, y) => [{ type: 'liveWire', x: x + 8, y: y - 1 }] },
  // The wave from x+3 to the slot's end; a pothole on the way, so you have to jump while it chases.
  ransomware: { tiles: hole(10, 2), traps: (x, y) => [{ type: 'ransomware', x: x + 3, y: y - 1, trigger: [x + 5, 0, 1, 99] }] },
  // Friday
  progress: { tiles: hole(4, 10), traps: (x, y) => [{ type: 'progress', x: x + 4, y, trigger: [x + 1, 0, 1, 99] }] },
  popup: { tiles: hole(4, 7), traps: (x, y) => [{ type: 'popup', x: x + 4, y }] },
  // Close enough that, running flat out, it lands on you. The shadow marks the spot.
  freeze: { traps: (x, y) => [{ type: 'freeze', x: x + 10, y: y - 1, trigger: [x + 8, 0, 1, 99] }] },
  // Floating steps up to a ledge over the road. The incident waits at the ledge's end, and drops onto the road below as you come under it.
  fridayDeploy: {
    tiles: [...[3, 4].map((dx): [number, number, string] => [dx, -3, '#']), ...[6, 7, 8, 9, 10, 11, 12].map((dx): [number, number, string] => [dx, -6, '#'])],
    traps: (x, y) => [{ type: 'fridayDeploy', x: x + 12, y: y - 7, params: { drop: 6 } }],
  },
  // A bridge that installs itself, plank by plank; the last fails. Pit x+4..x+11.
  npmInstall: { tiles: hole(4, 8), traps: (x, y) => [{ type: 'npmInstall', x: x + 4, y, trigger: [x + 1, 0, 1, 99] }] },
  // A low passage (ceiling 2 tiles up) with two doors; one door's floor drops.
  mergeConflict: {
    tiles: [...hole(5, 2), ...hole(8, 2), ...[3, 4, 5, 6, 7, 8, 9, 10, 11].map((dx): [number, number, string] => [dx, -3, '#'])],
    traps: (x, y) => [{ type: 'mergeConflict', x: x + 5, y }],
  },
  // Code: a loop with a way out, platforms that move when you save, a rebase that moves them under you.
  infiniteLoop: { traps: (x, y) => [{ type: 'infiniteLoop', x: x + 3, y: y - 1 }] },
  formatOnSave: { tiles: hole(3, 10), traps: (x, y) => [{ type: 'formatOnSave', x: x + 3, y }] },
  gitRebase: { tiles: hole(3, 10), traps: (x, y) => [{ type: 'gitRebase', x: x + 3, y, trigger: [x + 1, 0, 1, 99] }] },
  // Weekend
  monkey: { traps: (x, y) => [{ type: 'monkey', x: x + 12, y: y - 1, trigger: [x + 3, 0, 1, 99] }] },
  // Saturday
  // The band turns in at the slot's far end and marches at you.
  baja: { traps: (x, y) => [{ type: 'baja', x: x + 13, y: y - 1, trigger: [x + 3, 0, 1, 99] }] },
  // An aunty right before a 2-tile pothole: the pause at its edge is where she gets you. Jump it at a run.
  relative: { tiles: hole(9, 2), traps: (x, y) => [{ type: 'relative', x: x + 7, y: y - 1 }] },
  // Wednesday, later
  autocomplete: { tiles: hole(6, 3), traps: (x, y) => [{ type: 'autocomplete', x: x + 6, y }] },
  autocompleteReal: { tiles: hole(6, 3), traps: (x, y) => [{ type: 'autocomplete', x: x + 6, y, params: { real: 1 } }] },
  vibeBridge: { tiles: hole(5, 6), traps: (x, y) => [{ type: 'vibeBridge', x: x + 5, y }] },
  // The pickup, then a pothole with wires high over it: a normal jump passes under, v8's doesn't.
  newModel: { tiles: hole(8, 3), traps: (x, y) => [{ type: 'newModel', x: x + 1, y: y - 1 }] },
  // Nine tiles of pit, bridged a stretch at a time.
  rewrite: { tiles: hole(4, 8), traps: (x, y) => [{ type: 'rewrite', x: x + 4, y }] },
  migration: { tiles: hole(3, 9), traps: (x, y) => [{ type: 'migration', x: x + 3, y }] },
  dependencyHell: { traps: (x, y) => [{ type: 'dependencyHell', x: x + 8, y: y - 1 }] },
  // Thursday, later
  mfaGate: { traps: (x, y) => [{ type: 'mfaGate', x: x + 9, y: y - 1 }] },
  giftCards: { traps: (x, y) => [{ type: 'giftCards', x: x + 5, y: y - 1 }] },
  // The developer's body, later
  eyeStrain: { tiles: hole(11, 3), traps: (x, y) => [{ type: 'eyeStrain', x: x + 1, y: y - 1, trigger: [x + 2, 0, 1, 99] }] },
  stretch: { tiles: hole(11, 3), traps: (x, y) => [{ type: 'stretch', x: x + 2, y: y - 1 }] },
  chair: { traps: (x, y) => [{ type: 'chair', x: x + 8, y: y - 1 }] },
  // Sprint 2
  phishing: { tiles: hole(6, 3), traps: (x, y) => [{ type: 'phishing', x: x + 6, y }] },
  // Dashain
  // The goat waits beside the road near the far end and hops in as you come.
  khasi: { traps: (x, y) => [{ type: 'khasi', x: x + 10, y: y - 1 }] },
  // A short landslide stretch: sign at the start, rocks come down at the far end.
  landslide: { traps: (x, y) => [{ type: 'landslide', x: x + 2, y: y - 1, trigger: [x + 3, 0, 1, 99], params: { width: 12 } }] },
  // The swing over an 8-tile pit; road after it to walk off onto.
  ping: { tiles: hole(4, 8), traps: (x, y) => [{ type: 'ping', x: x + 4, y }] },
  // More traps
  tz: { tiles: hole(5, 6), traps: (x, y) => [{ type: 'tz', x: x + 5, y }] },
  ciDoor: { traps: (x, y) => [{ type: 'ciDoor', x: x + 9, y: y - 1 }] },
  dependabot: { tiles: hole(3, 9), traps: (x, y) => [{ type: 'dependabot', x: x + 3, y }] },
  tempo: { traps: (x, y) => [{ type: 'tempo', x: x + 3, y: y - 1 }] },
  fuel: { traps: (x, y) => [{ type: 'fuel', x: x + 4, y: y - 1 }] },
  // Sprint 2, later
  // The stop line near the middle; the bus comes from past the slot and turns off just after the line.
  police: { traps: (x, y) => [{ type: 'police', x: x + 8, y: y - 1 }] },
  // The ditch (one tile deep) near the start; the chariot parked at the slot's far end.
  jatra: { tiles: [[4, 0, '.'], [5, 0, '.']], traps: (x, y) => [{ type: 'jatra', x: x + 4, y, params: { gapTiles: 7 } }] },
  // Tihar
  // The dog sleeps beside the road near the far end: room to stop between the growl and the bite.
  kukur: { traps: (x, y) => [{ type: 'kukur', x: x + 11, y: y - 1 }] },
  deusi: { traps: (x, y) => [{ type: 'deusi', x: x + 8, y: y - 1 }] },
  // Six tiles of ladi, lit from the far end; room to wait short of it.
  patake: { traps: (x, y) => [{ type: 'patake', x: x + 8, y: y - 1 }] },
  typosquat: {
    tiles: [...hole(4, 8), ...[5, 6, 7, 8, 9, 10].map((dx): [number, number, string] => [dx, -2, '#'])],
    traps: (x, y) => [{ type: 'typosquat', x: x + 4, y }],
  },
}

/**
 * Ambushes: small traps on the calm road between the obvious ones (the run-up, the landing after a
 * trap, the stretch before a checkpoint). Each fits in AMBUSH_WIDTH tiles of flat road.
 */
const AMBUSH_WIDTH = 4
const AMBUSHES: Record<string, Stamp> = {
  none: {},
  sinkhole: { tiles: hole(1, 2), traps: (x, y) => [{ type: 'sinkhole', x: x + 1, y }] },
  popRebar: { traps: (x, y) => [{ type: 'popRebar', x: x + 2, y: y - 1 }] },
  overlay: { tiles: hole(2, 2), traps: (x, y) => [{ type: 'overlay', x: x + 2, y }] },
  // At the spot's far end: spots often start where you land from the last trap, and you need road to stop on.
  tank: { traps: (x, y) => [{ type: 'tank', x: x + 3, y: y - 1 }] },
  // Against the hoppers: cables that sag to just over your head (walk under), a brick aimed at where you're going (stop).
  wires: { traps: (x, y) => [{ type: 'wires', x: x + 1, y: y - 1 }] },
  wiresCoil: { traps: (x, y) => [{ type: 'wires', x: x + 1, y: y - 1, params: { coil: -1 } }] },
  // Dashain: a cut kite's string over the road; it drops when you come. Jump it once it's down.
  manja: { traps: (x, y) => [{ type: 'wires', x: x + 1, y: y - 1, params: { kite: 1, drop: 1 } }] },
  wiresCoilFar: { traps: (x, y) => [{ type: 'wires', x: x + 1, y: y - 1, params: { coil: 1 } }] },
  // Its foot at the spot's start; it falls along the spot.
  pole: { traps: (x, y) => [{ type: 'pole', x, y: y - 1 }] },
  brick: { traps: (x, y) => [{ type: 'brick', x, y: y - 1 }] },
  outage: { tiles: hole(2, 2), traps: (x, y) => [{ type: 'outage', x, y }] },
  quickCall: { tiles: hole(2, 2), traps: (x, y) => [{ type: 'quickCall', x: x + 2, y }] },
  autocorrect: { traps: (x, y) => [{ type: 'autocorrect', x: x + 1, y: y - 1 }] },
  // The crew sprayed "PIPE" one tile early: the mark is on solid road, the 3 unmarked tiles after it cave.
  // "0" painted over a 1-tile gap; the next tile (index 1, `i <= length`) caves. Two tiles of road first: spots often start where you land.
  offByOne: { tiles: hole(2, 2), traps: (x, y) => [{ type: 'offByOne', x: x + 2, y }] },
  wrongMark: { tiles: hole(1, 3), traps: (x, y) => [{ type: 'sinkhole', x: x + 1, y, params: { width: 3, markAt: -1 } }] },
}

/**
 * Slot contents that leave the slot's first AMBUSH_WIDTH tiles (and 2 more) alone: their run-up gets an
 * ambush too, so the calm road before a trap is a trap.
 */
const ROOMY = new Set(['pothole', 'repaved', 'rebar', 'techDebt', 'cow', 'angryCow', 'standCow', 'calfCow', 'puddle', 'shallowPuddle', 'coffee', 'hallucination', 'legacy', 'khasi', 'deusi'])

/**
 * Which content goes in which slot. Every pool item appears at least once (if there are enough slots),
 * and the same thing never fills two slots in a row.
 */
export function pickSlots(pool: string[], count: number, rnd: () => number): string[] {
  const picks = shuffle([...pool], rnd).slice(0, count)
  while (picks.length < count) picks.push(pool[Math.floor(rnd() * pool.length)])
  for (let tries = 0; tries < 100; tries++) {
    shuffle(picks, rnd)
    if (picks.every((p, i) => i === 0 || p !== picks[i - 1])) return picks
  }
  return picks // ponytail: a pool of one can't avoid repeats; fine, it never happens in a real level
}

/** The concrete level for this run: the source level with every slot filled. Pure: same seed, same level. */
export function rollLevel(source: LevelData, seed: number): LevelData {
  const slots = source.slots ?? []
  if (!slots.length) return source // ponytail: twists only apply to slotted levels; every day has slots
  const pool = source.pool ?? []
  const ambushPool = source.ambushPool ?? []
  for (const name of ambushPool) if (!AMBUSHES[name]) throw new Error(`${source.id}: ambush "${name}" unknown. Known: ${Object.keys(AMBUSHES).join(', ')}`)
  for (const name of pool) if (!STAMPS[name]) throw new Error(`${source.id}: pool item "${name}" has no stamp. Known: ${Object.keys(STAMPS).join(', ')}`)
  if (!pool.length) throw new Error(`${source.id}: has slots but no pool`)

  const rows = source.tiles.map((r) => [...r])
  const traps = [...source.traps]
  const picks = pickSlots(pool, slots.length, seeded(seed))
  slots.forEach(([x, y], i) => {
    assertFlatRoad(source, [x, y])
    const stamp = STAMPS[picks[i]]
    for (const [dx, dy, ch] of stamp.tiles ?? []) if (rows[y + dy]) rows[y + dy][x + dx] = ch
    traps.push(...(stamp.traps?.(x, y) ?? []))
  })
  const runUps = slots.filter((_, i) => ROOMY.has(picks[i]))
  const spots = ambushPool.length ? [...(source.ambushes ?? []), ...runUps] : []
  const ambushPicks = pickSlots(ambushPool, spots.length, seeded(seed ^ 0x5bd1e995))
  spots.forEach(([x, y], i) => {
    assertFlatRoad(source, [x, y], AMBUSH_WIDTH)
    const stamp = AMBUSHES[ambushPicks[i]]
    for (const [dx, dy, ch] of stamp.tiles ?? []) if (rows[y + dy]) rows[y + dy][x + dx] = ch
    traps.push(...(stamp.traps?.(x, y) ?? []))
  })
  // The checkpoint that fails to save merges the stretches either side of it: only where that stays fair.
  const xs = [source.spawn[0], ...source.checkpoints.map(([x]) => x), source.finish[0]]
  const fair = source.checkpoints.map((_, i) => i).filter((i) => xs[i + 2] - xs[i] <= DISK_FULL.maxStretchTiles)
  const diskFullAt = source.diskFull && fair.length ? fair[Math.floor(seeded(seed ^ 0x1b873593)() * fair.length)] : undefined
  // The day's twists: the same trap, behaving differently today (docs/levels.md).
  const twisted = traps.map((t) => (source.twists?.[t.type] ? { ...t, params: { ...source.twists[t.type], ...t.params } } : t))
  return { ...source, tiles: rows.map((r) => r.join('')), traps: twisted, slotPicks: picks, ambushPicks, diskFullAt }
}

/** A slot must be plain road with headroom, so every stamp fits. Throws at load if a level breaks that. */
function assertFlatRoad(level: LevelData, [x, y]: Tile, width: number = SLOT.width): void {
  for (let dx = 0; dx < width; dx++) {
    const ok = level.tiles[y]?.[x + dx] === '#' && [1, 2, 3, 4].every((up) => level.tiles[y - up]?.[x + dx] === '.')
    if (!ok) throw new Error(`${level.id}: slot at ${x},${y} needs ${width} tiles of flat road with 4 tiles of headroom (column ${x + dx})`)
  }
}
