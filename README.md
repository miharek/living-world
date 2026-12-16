# Living World

A calm, endless builder in a miniature world, for the browser on desktop and phone.
`SPEC.md` describes the game, `CLAUDE.md` how to work on it, `docs/DECISIONS.md` what was
decided along the way.

Play it at https://miharek.github.io/living-world/

## What works so far

Milestone M0, the skeleton:

- A small hand-made slab of land floating in a soft sky: grass, sand, a pond, a forest and a
  rock outcrop with snowy peaks, with a grass lip, soil and stone on its sides.
- Isometric orthographic camera, framed to fit any screen.
- Day and night lighting: a sun that crosses the sky with shadows, warm dawn and dusk, a dim
  blue night, and a sky gradient that follows the time of day.
- A debug time slider at the bottom drives the clock.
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
