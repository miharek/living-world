# Living World: instructions for Claude Code

Read `SPEC.md` before any work. It is the source of truth for what the game is.
This file says how to work in this repository.

## What this is

A calm, endless builder in a miniature world, running in the browser on desktop
and phone. TypeScript, Vite, Three.js, Preact, Vitest, Playwright. No server and
no AI in version 0.1.

## Direction

The game changed direction on 17 December 2026. `docs/REWORK.md` says how.
Where it and `SPEC.md` disagree, `docs/REWORK.md` wins until `SPEC.md` is
updated to match.

What play should be, in this order:

1. Wandering and discovering.
2. Building freely.
3. Watching it live.
4. Growing an economy.

Screen rules. Each applies from the step that introduces it, and to everything
after:

1. No straight tile edges on land, coast or frontier at any zoom.
2. No numbers on the main screen while nothing is selected, except the day in
   the title card and the resource bar. The owner brought the bar back on 17
   December 2026: they want each store's amount, cap and rate, and helpers at
   work and idle, at a glance.
3. No message that says the player cannot afford something. No red text for
   costs.
4. Every find has a name and a sentence before it has a number.
5. Something moves on screen without input within any five seconds of daytime.

Freeze, until steps R1 to R4 are done, unless the owner asks:

- No new resources, caps, percentage bonuses, multipliers or balance rules.
- No new buildings or insights whose only effect is a number.

Pace:

- Build R1, R2, R3 and R4 in that order. Each ends deployed.
- Stop after each step and wait for the owner to try it on a phone.
- Do not run unattended feature work past the current step.
- Do not start R5 without the owner's go-ahead.

## Commands

| Command | Does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run typecheck` | TypeScript, no emit |
| `npm run lint` | ESLint and Prettier check |
| `npm test` | Vitest, simulation tests |
| `npm run e2e` | Playwright smoke test |
| `npm run shots` | Save screenshots to `screenshots/` |
| `npm run build` | Production build |

Create these scripts in milestone M0 and keep them working.

## Rules that must never be broken

1. No payments, ads, premium currency, energy timers, analytics or tracking.
2. The game never places or changes a structure on its own.
3. No network calls after load in version 0.1.
4. `src/sim` imports nothing from `src/render`, `src/ui`, the DOM or Three.js.
5. `src/sim` is deterministic: no `Math.random`, no `Date.now`, no timers.
   Randomness comes from the seed. Time comes in as an argument.
6. Every tunable number lives in `src/balance.ts`.
7. Old saves always load. A change to the save format adds a migration and a
   test with a sample of the old format.
8. Building and insight ids written into saves never change meaning.

## How to work

- Work one milestone or step at a time, in the order in `SPEC.md` section 22.
  Do not start features from section 23.
- Before writing code for a milestone, write a short plan and list the tests
  that will prove it done.
- Write simulation tests first, then the code.
- Before each commit run `npm run typecheck`, `npm run lint` and `npm test`.
  Do not commit with failures.
- After any visual change run `npm run shots` and look at the images at phone
  size and desktop size, at midday and at night. Fix what looks wrong before
  calling the work done.
- Keep commits small, with a message that says what changed and why.
- Ask before adding a runtime dependency. Say what it is for and what it costs
  in bundle size.
- If the spec is unclear or wrong, stop and ask. Record the answer in
  `docs/DECISIONS.md` and update `SPEC.md` in the same commit.
- Do not weaken or delete a test to make it pass. If a test is wrong, say why.

## Code conventions

- TypeScript strict mode. No `any` unless a comment explains it.
- Game state is one plain serializable object. No classes in `src/sim`.
- Simulation functions take the state and return results. Keep them small.
- Every player move is an action object applied with `apply(state, action)`.
  The UI never changes game state another way.
- Buildings and insights are data tables. Adding one must not need new
  branches elsewhere.
- Rendering uses instanced meshes and redraws on demand. The one exception is
  moving water: at most 30 frames a second while the page shows, never with
  reduced motion.
- UI text is sentence case, plain and short. No `alert`, `confirm` or `prompt`.
- Touch targets are at least 44 px. Test at 390 px wide.

## Definition of done for a milestone

- Its acceptance line in `SPEC.md` is met.
- Typecheck, lint, tests and build pass in CI.
- The deployed site works on a phone.
- `README.md` says how to run, test and deploy, and what works so far.
- A short entry in `docs/DECISIONS.md` lists anything decided along the way.
