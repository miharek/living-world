# Decisions

A short log of decisions made while building. Newest milestone first.

## M0, 16 December 2026

- **Colours live in `src/render`, not `balance.ts`.** `balance.ts` holds game numbers (rule 6).
  The palette (`render/palette.ts`) and the lighting keyframes (`render/lighting.ts`) are art,
  not balance.
- **Sky is a CSS gradient behind a transparent canvas.** It costs no GPU work and follows the
  time of day.
- **Tiles are flat tops plus side walls only where a side shows**: the slab border, and the
  bank down to sunken water. Full boxes leaked their hidden sides as dotted seams along tile
  edges.
- **The sun's arc is turned towards the camera** (`AZIMUTH_TURN` in `lighting.ts`) so both
  visible sides of the slab get some sun at noon. Due south left one side almost black.
- **At night the one directional light becomes a dim blue moon.** It fades out for a short
  while around sunrise and sunset so its direction change does not jump.
- **The M0 slab is hand-drawn** in `sim/world.ts`. M1 replaces it with seeded generation.
- **`src/sim` purity is enforced by ESLint**: no imports from render, ui, save, Preact or
  Three.js; no `Math.random`, `Date.now`, `new Date`, timers, DOM globals or classes.
- **Relative Vite base (`./`)** so one build works at any GitHub Pages project path.
- **CI runs typecheck, lint, test and build**, as SPEC section 6 lists. The Playwright smoke
  test runs locally; it needs a browser download.
- **The M0 smoke test** covers load, a drawn canvas, the slider changing the image, no console
  errors and no requests after load. The tile sheet and hut steps come with M2.
- **vite-plugin-pwa is not installed yet.** It arrives with offline play in M5.
- **The debug time slider is always visible** in M0, since it is the only control.
