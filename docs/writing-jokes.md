# Writing jokes

The whole game is jokes. This is the bar each one has to clear.

## The test

A joke ships only if all of these are true:

1. **A working developer has lived it.** They should laugh because it's accurate, not because it's random. "Tests: skipped" works because everyone has done it.
2. **Real languages and frameworks, generic everything else.** Name the language or framework when the joke is one developers tell about it: rewrite it in Rust, AngularJS's end of life, Next.js shipping a new major. Companies, AI products, apps, logos, people and incidents stay generic: write "Model v7.3-turbo-preview", "a popular chat app", "your ISP". Ubiquitous tools and error names (`git`, `SIGINT`, `NullReferenceError`) are fine.
3. **It's original.** Genre tropes are fine; borrowing a specific gag, level or trap from another game is not.
4. **For traps: it's fair.** There's a tell, and it can be beaten once you understand it. It kills you at most once before you can know it.
5. **For Kathmandu details: it's true.** Cows sit in the road and never move. Roofs have rebar "for the next floor". Every pole has a coil of spare wire. If you're not sure, leave it out.

## Formats

### Crash messages (`src/game/crashes.ts`)

A real-looking error name, then a short message that turns it into the joke:

```
UnfinishedFloorError: rebar left for the 'next floor', since 2014
DeprecatedJointWarning: knees reached end of life, no LTS available
```

- The error name should be plausible: `XxxError`, `XxxException`, `XxxWarning`, a signal, or a real error class.
- Keep the message under about 60 characters, so it fits on one line in the toast.
- Give each cause at least two messages. They rotate by crash count, so a repeat crash still gets a new line.

### HUD notes

One line with a middle dot (`·`) separator, under about 55 characters:

```
+1 belly · 5 crashes ≈ 5 years of sitting
Back pain unlocked · standing desk ordered, never used
```

### Reviews on the results screen

Always an approval, whatever happened. That's the joke.

## Good and bad

| ✅ Ships | ❌ Doesn't | Why not |
|---|---|---|
| "checking tests ... skipped" | "tests exploded 💥" | Not what actually happens |
| "Model v7.3-turbo-preview" | A real model or company name | Ages badly, and could infringe |
| Rebar that kills you, with visible rods | An invisible spike with no tell | Unfair |
| The cow never moves | The cow charges you | Not true in Kathmandu |
| The belly grows, the hitbox doesn't | The belly grows the hitbox | Punishes the player for dying |
