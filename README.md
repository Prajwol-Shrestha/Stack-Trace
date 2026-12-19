# Stack Trace

*Ship it or crash trying.*

**[▶ Play it](https://stack-trace.shresthaprajwol.com.np/)** · A browser troll platformer about developer life in Kathmandu. You're a developer trying to ship one release across a single sprint week, and the level lies to you the whole way. Every death is a crash with its own stack trace. Every trap is something a working developer has actually lived through.

![Monday: a blocker cow, a creaking water tank and the climb over the rooftops](docs/gameplay.gif)

## How it plays

Five days, Monday to Friday, one level each, plus a bonus weekend. Each day's road to the office is full of things that look harmless: a cow that never moves, a "DONE" flag that isn't deployed, a progress bar stuck at 99%, a bridge that `npm install`s itself and fails on the last plank, a road stuck in `while (true)`. Every crash tells you what got you, and your first crash to each trap shows a hint. Crashes carry over through the week, and the developer gets rounder with each one.

**Controls:** arrows or A/D to move · Space, W or Up to jump (hold for higher) · R to restart from your checkpoint · M to mute · Esc for the menu. On a phone, turn it sideways: touch buttons appear.

**Different every run:** which traps show up where is random each time you start a day, so memorising one run isn't enough. A crash keeps the same layout, so you can learn it.

**Daily challenge:** the same layout for everyone today. Finish a day and hit **Share** to copy your result and a link that plays the exact same layout.

**Play with friends:** open **Play with friends**, types a name, and one of you creates a room; the others join with its 4-letter code, or straight from its 🔗 invite link. Everyone gets the same traps, and you see the others as see-through runners with their names and crash counts. Every checkpoint you reach earns a prank: click a name (or press its number) to hit that player, or 😈 / **Q** to hit everyone else. The pranks come in turn: a surprise call, a power cut, an API limit that stops you jumping, a swapped keyboard, a slow laptop, a cookie banner at head height. Each waits until it's fair (or becomes a call after 5 s). Online, messages go through a small relay on Cloudflare (`relay/`); on your own Wi-Fi, `pnpm party` works with no relay: share the *Network* address it prints.

## Run it

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm party      # the same, on your Wi-Fi, for playing with friends
pnpm relay      # the online party relay, locally (http://localhost:8787)
pnpm build      # type-check and production build
pnpm lint
```

## Docs

- [PLAN.md](PLAN.md): game design, worlds, traps, milestones
- [docs/architecture.md](docs/architecture.md): how React and Phaser fit together, the frame order, respawn, party mode
- [docs/levels.md](docs/levels.md): level JSON format and design rules
- [docs/writing-jokes.md](docs/writing-jokes.md): the bar every joke has to clear
- [docs/testing.md](docs/testing.md): how changes are verified, and the bot that plays every day

## How it was made

I designed the game: the week and its story, every trap and joke, and the rules each trap has to follow (a tell, learnable after one crash, always beatable), and playtested it. Most of the code was written with [Claude Code](https://claude.com/claude-code), working from the rules in [CLAUDE.md](CLAUDE.md); a bot that plays every day across many random layouts checks that each one can still be beaten.

## Stack

React 19, Vite, TypeScript (strict), Phaser 4. All art is drawn in code. No game server: online party mode passes messages through a Cloudflare Worker with a Durable Object per room (`relay/`, about 50 lines); on a LAN, through the Vite dev server.
