# Stack Trace

*Ship it or crash trying.*

**[▶ Play it](https://stack-trace.shresthaprajwol.com.np/)** · A browser troll platformer about developer life in Kathmandu. You're a developer trying to ship one release across a single sprint week, and the level lies to you the whole way. Every death is a crash with its own stack trace. Every trap is something a working developer has actually lived through.

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # type-check and production build
```

**Challenge a friend:** every run is a random *build* (layout). Finish a day and hit **Share**: it copies your result and a link (`?build=1a2b`) that plays the exact same build. **📅 Today's build** on the title screen is the same for everyone today. Your first crash to each trap shows its tell; after that you're on your own.

**Party mode (same Wi-Fi):** one person runs `pnpm party` and shares the *Network* address it prints. Everyone opens it, types a name, and one of you hosts: the 4-letter code is the room, and everyone in it plays the same build. The others run beside you as ghosts with their names and crash counts. Every checkpoint you save earns a sabotage: click a name in the list (or press its number) to hit that player, or 😈 / **Q** to hit everyone else. It lands as one of six, in turn: a surprise huddle, a load-shedding blackout, a 429 (no jumping), a swapped keyboard layout, a Docker build that slows you down, or a cookie banner at head height. Each waits for road where its warning gives you time; if none comes within 5 s, it's a huddle. Party mode needs the dev server (its WebSocket is the relay), so it isn't on the deployed site.

**Controls:** arrows or A/D to move · Space, W or Up to jump (hold for higher) · R to restart from your checkpoint · M to mute · Esc for the title screen. On a phone, turn it sideways: touch buttons appear.

## Status

| Milestone | |
|---|---|
| 1. Movement | ✅ |
| 2. Crashes, checkpoints, results | ✅ |
| 3. Traps | ✅ |
| 4. Level 1 and polish | ✅ |
| 5. Tune Monday | skipped: kept as is |
| 6. A random day: trap slots shuffled per run, random interruptions (on Monday) | ✅ |
| 7. The week loop (day transitions, carry-over, save, retro) | ✅ |
| 8. Tuesday: monsoon, Estimate bridge, puddles, coffee, meeting rooms | ✅ |
| 9. Wednesday: the AI feed, hallucinated road, deprecated platforms, 429s | ✅ |
| 10. Thursday: night office, the 4,000-line PR, flaky tests, leaked keys, typosquats | ✅ |
| 11. Friday: power cut, production down, the 99% bridge, it's DNS | ✅ |
| 12. Weekend (bonus, after the retro): on call on a trek, monkeys, a rope bridge | ✅ |

## Docs

- [PLAN.md](PLAN.md): game design, worlds, traps, milestones
- [docs/architecture.md](docs/architecture.md): how React and Phaser fit together, the frame order, respawn
- [docs/levels.md](docs/levels.md): level JSON format and design rules
- [docs/writing-jokes.md](docs/writing-jokes.md): the bar every joke has to clear
- [docs/testing.md](docs/testing.md): how changes are verified

## Built with AI

This game is built with [Claude Code](https://claude.com/claude-code), one milestone at a time, with a human playtesting between milestones. [CLAUDE.md](CLAUDE.md) holds the rules the agent works by, and [AGENTS.md](AGENTS.md) points other agents to the same rules.

## Stack

React 19, Vite, TypeScript (strict), Phaser 4. All art is drawn in code. No backend (party mode relays through the Vite dev server).
