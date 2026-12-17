import { defineConfig } from '@playwright/test';

/** A port of its own, away from Vite's usual 4173 that other projects' previews take. */
const PORT = 4319;

export default defineConfig({
  testDir: 'tests/e2e',
  reporter: 'list',
  use: {
    // The offline test turns the service worker on for itself.
    serviceWorkers: 'block',
    baseURL: `http://localhost:${PORT}`,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        // Headless Chrome needs software WebGL when no GPU is present (CI).
        launchOptions: { args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] },
      },
    },
    // Safari's engine, for the smoke test only: screenshots are taken once, in Chrome.
    { name: 'webkit', use: { browserName: 'webkit' }, testMatch: 'smoke.spec.ts' },
    { name: 'firefox', use: { browserName: 'firefox' }, testMatch: 'smoke.spec.ts' },
  ],
  webServer: {
    // The test build, with the ?hour= and ?still switches the deployed game does not have.
    command: `VITE_TEST_HOOKS=1 npm run build && npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    // Never a server it did not start: another app on the port would be tested instead.
    reuseExistingServer: false,
  },
});
