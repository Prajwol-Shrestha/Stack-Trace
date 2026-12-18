import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, type Plugin } from 'vite'

/**
 * Party mode (LAN): the dev server's own WebSocket relays messages between browsers in the same room
 * (src/systems/party.ts). No server of our own, no dependency. `pnpm party` serves it on the network.
 */
function party(): Plugin {
  return {
    name: 'stack-trace-party',
    apply: 'serve',
    configureServer(server) {
      const rooms = new Map<object, string>() // client -> room code
      server.ws.on('party:msg', (data: { room: string; msg: unknown }, client) => {
        rooms.set(client, data.room)
        for (const [other, room] of rooms) if (other !== client && room === data.room) (other as typeof client).send('party:msg', data.msg)
      })
      server.ws.on('vite:client:disconnect', (_data, client) => rooms.delete(client))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    party(),
  ],
  // Phaser alone is ~1.7 MB; nothing to split until there is more code.
  build: { chunkSizeWarningLimit: 2000 },
})
