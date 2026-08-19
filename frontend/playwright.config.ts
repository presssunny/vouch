import { defineConfig, devices } from '@playwright/test'

// See e2e/README.md for why this suite runs against a mocked API instead
// of a live backend, and how that scopes what it does/doesn't verify.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['html', { open: 'never' }], ['github']] : 'list',

  use: {
    baseURL: 'http://localhost:4173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Serves the actual production build (dist/) via `vite preview`, not the
  // dev server - the whole point of the code-splitting work in
  // app/router.tsx is how the app bundles, and only the built output goes
  // through Vite's real chunking (the dev server serves un-bundled ESM per
  // file, which wouldn't exercise that at all). VITE_API_BASE_URL is set
  // here so it's baked into this build - see support/constants.ts.
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      VITE_API_BASE_URL: 'http://localhost:8080',
    },
  },
})
