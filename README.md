# Stack Trace

*Ship it or crash trying.*

**[▶ Play it](https://stack-trace.shresthaprajwol.com.np/)** · A browser troll platformer about developer life in Kathmandu. You're a developer trying to ship one release across a single sprint week, and the level lies to you the whole way. Every death is a crash with its own stack trace. Every trap is something a working developer has actually lived through.

## How it plays

Five days, Monday to Friday, one level each, plus a bonus weekend. Each day's road to the office is full of things that look harmless: a cow that never moves, a "DONE" flag that isn't deployed, a progress bar stuck at 99%, a bridge that `npm install`s itself and fails on the last plank, a road stuck in `while (true)`. Every crash tells you what got you, and your first crash to each trap shows a hint. Crashes carry over through the week, and the developer gets rounder with each one.

**Controls:** arrows or A/D to move · Space, W or Up to jump (hold for higher) · R to restart from your checkpoint · M to mute · Esc for the menu. On a phone, turn it sideways: touch buttons appear.

**Different every run:** which traps show up where is random each time you start a day, so memorising one run isn't enough. A crash keeps the same layout, so you can learn it.

**Daily challenge:** the same layout for everyone today. Finish a day and hit **Share** to copy your result and a link that plays the exact same layout.

**Play with friends (same Wi-Fi):** one person runs `pnpm party` and shares the *Network* address it prints. Everyone opens it, opens **Play with friends**, types a name, and one of you creates a room; the others join with its 4-letter code. Everyone gets the same traps, and you see the others as see-through runners with their names and crash counts. Every checkpoint you reach earns a prank: click a name (or press its number) to hit that player, or 😈 / **Q** to hit everyone else. The pranks come in turn: a surprise call, a power cut, an API limit that stops you jumping, a swapped keyboard, a slow laptop, a cookie banner at head height. Each waits until it's fair (or becomes a call after 5 s). This needs the dev server, so it isn't on the deployed site.

## Run it

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm party      # the same, on your Wi-Fi, for playing with friends
pnpm build      # type-check and production build
pnpm lint
```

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
| Tuning passes 1 to 7: hidden traps on the calm road, burnout, fake finishes, traps that change by day | ✅ |
| Party mode on the same Wi-Fi: rooms, ghosts, pranks | ✅ |
| Code traps: off-by-one, infinite loop, format on save, git rebase | ✅ |

## Docs

- [PLAN.md](PLAN.md): game design, worlds, traps, milestones
- [docs/architecture.md](docs/architecture.md): how React and Phaser fit together, the frame order, respawn, party mode
- [docs/levels.md](docs/levels.md): level JSON format and design rules
- [docs/writing-jokes.md](docs/writing-jokes.md): the bar every joke has to clear
- [docs/testing.md](docs/testing.md): how changes are verified, and the bot that plays every day

## Built with AI

This game is built with [Claude Code](https://claude.com/claude-code), one milestone at a time, with a human playtesting between milestones. [CLAUDE.md](CLAUDE.md) holds the rules the agent works by, and [AGENTS.md](AGENTS.md) points other agents to the same rules.

## Stack

React 19, Vite, TypeScript (strict), Phaser 4. All art is drawn in code. No backend (party mode relays through the Vite dev server).
