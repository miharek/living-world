# Living World

A calm, endless builder in a miniature world, for the browser on desktop and phone.
`SPEC.md` describes the game, `CLAUDE.md` how to work on it, `docs/DECISIONS.md` what was
decided along the way.

Play it at https://miharek.github.io/living-world/

## What works so far

Milestones M0 and M1:

- A world generated from a seed: grass, sand, water, forest and rock, with a start area
  that always has forest and water close by. Each load makes a new world until saving
  arrives in M3; add `?seed=123` to the URL to open a particular one.
- The start area floats in a soft sky as a slab with a grass lip, soil and stone on its
  sides. Faint outlined tiles around it mark the frontier, the land you can explore later.
- Drag to pan, pinch or use the mouse wheel to zoom, tap a tile to select it.
- Day and night lighting: a sun that crosses the sky with shadows, warm dawn and dusk, a dim
  blue night, and a sky gradient that follows the time of day.
- A debug card at the bottom shows the world's name, a time slider and the selected tile.
- The scene is drawn on demand, not every frame.

## Run

Needs Node 24 or later.

```sh
npm install
npm run dev
```

Open the URL Vite prints. To try it on a phone on the same network, run `npm run dev -- --host`
and open the network URL.

## Commands

| Command             | Does                               |
| ------------------- | ---------------------------------- |
| `npm run dev`       | Start the dev server               |
| `npm run typecheck` | TypeScript, no emit                |
| `npm run lint`      | ESLint and Prettier check          |
| `npm test`          | Vitest, simulation tests           |
| `npm run e2e`       | Playwright smoke test              |
| `npm run shots`     | Save screenshots to `screenshots/` |
| `npm run build`     | Production build into `dist/`      |
| `npm run format`    | Rewrite files with Prettier        |

## Test

```sh
npm test                          # simulation tests
npx playwright install chromium   # once, before the first e2e run
npm run e2e                       # builds, serves and runs the smoke test
npm run shots                     # phone and desktop, midday and night, into screenshots/
```

Look at the screenshots after every visual change.

## Deploy

Every push to `main` runs two workflows:

- `ci.yml`: typecheck, lint, test and build.
- `deploy.yml`: builds and publishes `dist/` to GitHub Pages.

One-time setup on GitHub: repository Settings, Pages, Source set to GitHub Actions. The site
then appears at `https://<user>.github.io/<repository>/`.
