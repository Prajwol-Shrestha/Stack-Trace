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

export const buildNumber = (seed: number): string => seed.toString(16).padStart(4, '0')

/** `?build=1a2b` in the URL: every run plays that build. A shared challenge, or today's build. */
export const fixedSeed: number | null = (() => {
  const n = parseInt(new URLSearchParams(location.search).get('build') ?? '', 16)
  return n >= 0 && n <= 0xffff ? n : null
})()

/** A new run's seed. 16 bits, so it reads as a 4-digit build number. */
export const newSeed = (): number => fixedSeed ?? Math.floor(Math.random() * 0x10000)

/** A string to a build number (FNV-1a, 16 bits). */
export function hash16(s: string): number {
  let h = 2166136261
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return (h >>> 0) & 0xffff
}

/** Today's build: the same for everyone on the same (local) date. */
export const dailySeed = (d = new Date()): number => hash16(`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`)

/** Play a given build (null: random builds again). Reloads: the week starts on that build. */
export function playBuild(seed: number | null): void {
  const url = new URL(location.href)
  if (seed === null) url.searchParams.delete('build')
  else url.searchParams.set('build', buildNumber(seed))
  location.assign(url)
}

/** Fisher-Yates, in place, with the given generator. */
export function shuffle<T>(items: T[], rnd: () => number): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}
