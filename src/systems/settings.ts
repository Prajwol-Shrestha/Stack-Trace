// Player settings in localStorage. Like save.ts, every access is wrapped: a blocked storage must never break the game.

export interface Settings {
  muted: boolean
  shake: boolean // camera shake and the crash card's wobble
}

const KEY = 'stack-trace:settings:v1'

/** Phones and tablets: touch buttons show, keyboard hints hide. Lives here, not in input.ts, so the title screen doesn't pull in Phaser. */
export const isTouch = typeof matchMedia === 'function' && matchMedia('(any-pointer: coarse)').matches

function load(): Settings {
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const defaults: Settings = { muted: false, shake: !reduced }
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    const s = (saved && typeof saved === 'object' ? saved : {}) as Partial<Settings>
    return {
      muted: typeof s.muted === 'boolean' ? s.muted : defaults.muted,
      shake: typeof s.shake === 'boolean' ? s.shake : defaults.shake,
    }
  } catch {
    return defaults
  }
}

let current = load()

export const settings = (): Settings => current

export function setSetting<K extends keyof Settings>(key: K, value: Settings[K]): Settings {
  current = { ...current, [key]: value }
  try {
    localStorage.setItem(KEY, JSON.stringify(current))
  } catch {
    // Not saved; it still applies until the tab closes.
  }
  return current
}
