// Party mode: everyone in the same room plays the same build and sees the others as ghosts,
// and can sabotage them. Messages go through a relay, one of two:
//   online: the Cloudflare relay (relay/index.js) at VITE_PARTY_URL, when the build sets it;
//   LAN: the dev server's own WebSocket (the party plugin in vite.config.ts), under `pnpm party`.
// Neither runs the game; they pass messages along. Without either, there's no party.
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
type Msg = ({ t: 'state' } & Omit<Peer, 'seen'>) | { t: 'sabotage'; name: string; to?: string } | { t: 'bye'; id: string } // to: one player's id, or everyone

const hot = import.meta.hot
// https://… works too: a WebSocket to the same host is wss://… (older browsers won't convert it themselves).
const relayUrl: string | undefined = (import.meta.env.VITE_PARTY_URL as string | undefined)?.replace(/^http/, 'ws').replace(/\/+$/, '')
/** A relay to talk through: online, or the dev server's. */
export const partyAvailable = !!(relayUrl || hot)
/** Online (anyone, anywhere) or only on this Wi-Fi: what the title screen tells you. */
export const partyOnline = !!relayUrl

/** This tab's room code, from `?party=ABCD` (the room's build comes with it, as `?build=`). */
const params = new URLSearchParams(location.search)
const code = (v: string | null) => v?.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4) || null
export const room: string | null = (partyAvailable && code(params.get('party'))) || null
/** A friend's invite (`?join=ABCD`): the code is filled in, you only add your name. */
export const invite: string | null = (partyAvailable && code(params.get('join'))) || null
/** The link that brings a friend here, to this room's join form. */
export const inviteLink = () => `${location.origin}${location.pathname}?join=${room}`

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
  url.searchParams.delete('join')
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

let send: (msg: Msg) => void = () => {}

/** Who came and went, newest last: the room panel and the in-level list show each for PARTY.newsMs. */
export const news: { text: string; at: number }[] = []
const JOINED = ['joined the room', 'joined (camera off)', 'joined, says "sorry, I was on mute"', 'joined 5 minutes late']
const LEFT = ['left the room', 'left the meeting', 'went for chiya', 'lost Wi-Fi (load-shedding?)', 'has to drop for another call', 'rage-quit']
const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)] // which joke only: Math.random is fine
function note(text: string): void {
  news.push({ text, at: performance.now() })
  if (news.length > PARTY.newsMax) news.shift()
}
function gone(id: string): void {
  const p = peers.get(id)
  if (!p) return
  peers.delete(id)
  note(`${p.name} ${pick(LEFT)}`)
}

/** Online: whether the relay is connected right now (the LAN relay is always there while the page is). */
let connected = !relayUrl
export const relayConnected = () => connected

/** What the others send, checked first: online, anyone can send anything. Bad messages are dropped. */
function receive(data: unknown): void {
  const m = data as Record<string, unknown> | null
  if (!m || typeof m !== 'object') return
  const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
  if (m.t === 'state' && typeof m.id === 'string') {
    const id = text(m.id, 12)
    // Everyone already in the room shows up in the first second or two: that's not news.
    if (!peers.has(id) && performance.now() > PARTY.quietJoinsMs) note(`${text(m.name, PARTY.nameMax) || 'dev'} ${pick(JOINED)}`)
    peers.set(id, { id, name: text(m.name, PARTY.nameMax) || 'dev', level: text(m.level, 40), x: num(m.x), y: num(m.y), flip: m.flip === true, crashes: num(m.crashes), done: m.done === true, seen: performance.now() })
  } else if (m.t === 'bye' && typeof m.id === 'string') gone(m.id)
  else if (m.t === 'sabotage' && (m.to === undefined || m.to === me.id)) onSabotage?.(text(m.name, PARTY.nameMax) || 'dev')
}

/** The online relay: one WebSocket to this room, reconnected if it drops (Wi-Fi blips, a laptop waking up). */
function connect(url: string): void {
  const ws = new WebSocket(`${url}/room/${room}`)
  send = (msg) => ws.readyState === WebSocket.OPEN && ws.send(JSON.stringify(msg))
  ws.onopen = () => void (connected = true)
  ws.onmessage = (e) => {
    try {
      receive(JSON.parse(String(e.data)))
    } catch {
      // not JSON: ignore it
    }
  }
  ws.onclose = () => {
    connected = false
    setTimeout(() => connect(url), PARTY.reconnectMs)
  }
}

if (room) {
  if (relayUrl) connect(relayUrl)
  else {
    hot!.on('party:msg', receive)
    send = (msg) => hot!.send('party:msg', { room, msg })
  }
  setInterval(() => {
    send({ t: 'state', ...me })
    for (const [id, p] of peers) if (performance.now() - p.seen > PARTY.staleMs) gone(id)
  }, PARTY.sendMs)
  // Closing the tab says goodbye at once; without it, the others notice after PARTY.staleMs.
  addEventListener('pagehide', () => send({ t: 'bye', id: me.id }))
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
