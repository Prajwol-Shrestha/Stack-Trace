// Party mode online: a relay on Cloudflare. The game only talks through it; it never runs the game.
//   Worker (the front door): reads the room code from the URL, sends the player to that room.
//   Room (a Durable Object, one per code worldwide): holds the room's players, passes each message to the rest.
// Same messages as the LAN relay in vite.config.ts (src/systems/party.ts). Deploy: pnpm relay:deploy.
import { DurableObject } from 'cloudflare:workers'

// Limits: anyone on the internet can connect, so a room stays small and quiet.
const MAX_PLAYERS = 8
const MAX_CHARS = 600 // one message; a position update is ~150
const MAX_PER_SECOND = 30 // a player sends ~10 (one every PARTY.sendMs)

export default {
  async fetch(request, env) {
    const code = new URL(request.url).pathname.match(/^\/room\/([A-Z]{4})$/)?.[1]
    if (!code) return new Response('Stack Trace party relay', { status: 404 })
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket only', { status: 426 })
    // Browsers always send Origin: only the game's own pages get in (other programs can fake it; the limits still hold).
    if (!env.ORIGINS.split(',').includes(request.headers.get('Origin'))) return new Response('Not from the game', { status: 403 })
    return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(request)
  },
}

export class Room extends DurableObject {
  async fetch() {
    if (this.ctx.getWebSockets().length >= MAX_PLAYERS) return new Response('Room full', { status: 403 })
    const [client, server] = Object.values(new WebSocketPair())
    // Hibernation: the room sleeps between messages and keeps the connections, so a quiet room costs nothing.
    this.ctx.acceptWebSocket(server)
    return new Response(null, { status: 101, webSocket: client })
  }

  webSocketMessage(ws, message) {
    if (typeof message !== 'string' || message.length > MAX_CHARS) return
    // A per-player count for this second, kept on the socket so it survives the room sleeping.
    const now = Date.now()
    const rate = ws.deserializeAttachment() ?? { since: now, count: 0 }
    if (now - rate.since >= 1000) Object.assign(rate, { since: now, count: 0 })
    rate.count++
    ws.serializeAttachment(rate)
    if (rate.count > MAX_PER_SECOND) return
    for (const other of this.ctx.getWebSockets()) if (other !== ws) other.send(message)
  }

  webSocketClose(ws, code) {
    ws.close(code, 'left the room')
  }
}
