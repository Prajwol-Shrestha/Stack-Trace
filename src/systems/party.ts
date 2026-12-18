// Party mode (LAN): everyone in the same room plays the same build and sees the others as ghosts,
// and can sabotage them. The relay is the dev server's own WebSocket (the party plugin in
// vite.config.ts), so it only exists under `pnpm party` (or `pnpm dev`); the deployed build has no party.
import { PARTY } from '../config'
import { buildNumber, hash16 } from './random'

export interface Peer {
  id: string
  name: string
  level: string // '' on the title screen
  x: number
  y: number
  flip: boolean
  crashes: number
  done: boolean
  seen: number // performance.now() when last heard
}
type Msg = ({ t: 'state' } & Omit<Peer, 'seen'>) | { t: 'sabotage'; name: string; to?: string } // to: one player's id, or everyone

const hot = import.meta.hot
/** A relay to talk through: only when served by Vite. */
export const partyAvailable = !!hot

/** This tab's room code, from `?party=ABCD` (the room's build comes with it, as `?build=`). */
const params = new URLSearchParams(location.search)
export const room: string | null = (hot && params.get('party')?.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4)) || null

const NAME_KEY = 'stack-trace:name'
export function partyName(): string {
  try {
    return localStorage.getItem(NAME_KEY) ?? ''
  } catch {
    return ''
  }
}

/** Joins (or hosts: a new code) a room. Reloads into it, on the room's build. */
export function joinParty(name: string, code?: string): void {
  try {
    localStorage.setItem(NAME_KEY, name.trim().slice(0, PARTY.nameMax))
  } catch {
    // a failed save just means typing your name again
  }
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ' // no I or O: it's read out loud across the office
  const roomCode = code?.toUpperCase() || Array.from({ length: 4 }, () => letters[Math.floor(Math.random() * letters.length)]).join('')
  const url = new URL(location.href)
  url.searchParams.set('party', roomCode)
  url.searchParams.set('build', buildNumber(hash16(roomCode)))
  url.searchParams.set('name', name.trim().slice(0, PARTY.nameMax)) // per tab: two players on one machine keep their own
  location.assign(url)
}

export function leaveParty(): void {
  const url = new URL(location.href)
  url.searchParams.delete('party')
  url.searchParams.delete('build')
  url.searchParams.delete('name')
  location.assign(url)
}

/** You, as the others see you. The level scene keeps it current; it goes out every PARTY.sendMs. */
export const me: Omit<Peer, 'seen'> = { id: Math.random().toString(36).slice(2, 8), name: (params.get('name') ?? partyName()).slice(0, PARTY.nameMax) || 'dev', level: '', x: 0, y: 0, flip: false, crashes: 0, done: false }
export const peers = new Map<string, Peer>()

/** The level scene's hook for incoming sabotage (null between scenes). */
let onSabotage: ((from: string) => void) | null = null
export const setSabotageHandler = (fn: typeof onSabotage) => void (onSabotage = fn)

const send = (msg: Msg) => hot!.send('party:msg', { room, msg })

if (hot && room) {
  hot.on('party:msg', (msg: Msg) => {
    if (msg.t === 'state') peers.set(msg.id, { ...msg, seen: performance.now() })
    else if (!msg.to || msg.to === me.id) onSabotage?.(msg.name)
  })
  setInterval(() => {
    send({ t: 'state', ...me })
    for (const [id, p] of peers) if (performance.now() - p.seen > PARTY.staleMs) peers.delete(id)
  }, PARTY.sendMs)
}

/** Sabotage charges: one per checkpoint saved, up to PARTY.chargesMax. */
let charges = 0
export const sabotageCharges = () => charges
export function earnCharge(): void {
  if (room) charges = Math.min(PARTY.chargesMax, charges + 1)
}
/** Spends a charge on one player (their id), or everyone else in the room. False if there's no charge (or nobody to hit). */
export function sabotage(to?: string): boolean {
  if (!room || !charges || !(to ? peers.has(to) : peers.size)) return false
  charges--
  send({ t: 'sabotage', name: me.name, to })
  return true
}
