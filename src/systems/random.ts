// Seeded randomness. Same seed, same numbers: a run's seed rebuilds the same day after every respawn.

/** A random number generator in [0, 1) from a seed (mulberry32). */
export function seeded(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A new run's seed. 16 bits, so it reads as a 4-digit build number. */
export const newSeed = (): number => Math.floor(Math.random() * 0x10000)

export const buildNumber = (seed: number): string => seed.toString(16).padStart(4, '0')

/** Fisher-Yates, in place, with the given generator. */
export function shuffle<T>(items: T[], rnd: () => number): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}
