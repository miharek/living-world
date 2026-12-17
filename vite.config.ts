import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative base so the same build works at any GitHub Pages project path.
  base: './',
  // Three.js alone is over Vite's 500 kB raw warning; our budget is 350 kB gzipped (SPEC section 20).
  build: { chunkSizeWarningLimit: 1200 },
  test: { include: ['tests/sim/**/*.test.ts', 'tests/render/**/*.test.ts'] },
});
