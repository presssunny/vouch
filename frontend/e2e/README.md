# E2E suite

Playwright, run against a real Chromium build via `npm run test:e2e`.

## Scope: frontend-only, API mocked

Every test in this suite runs against the real, built frontend in a real
browser, but stubs the backend with `page.route()` (see `support/network.ts`)
instead of requiring a live Spring Boot + MariaDB instance. That's a
deliberate tradeoff, not a shortcut:

- **CI needs to be green on a clean runner with zero local state.** A suite
  that needs a live backend, a seeded database, and bcrypt-hashed test
  accounts either needs all of that stood up in CI (a `services:` container
  plus a Spring Boot boot step, its own maintenance burden and failure mode)
  or it's red on every PR that doesn't happen to run against a
  developer's local backend.
- **What this suite verifies instead**: real rendering in a real browser,
  real client-side routing (including the lazy-loaded route chunks - see
  `app/router.tsx`), real auth-guard logic, real accessibility (axe-core)
  and keyboard behavior, real responsive layout at multiple viewports, and
  that the frontend sends the _requests_ it should (correct query params on
  filter/sort/pagination changes) in response to real user interaction.
- **What this suite does NOT verify**: that the backend actually persists
  data correctly, or that a real JWT issued by the real backend is honored
  end-to-end. That was verified manually against a live Backend +
  Frontend + MariaDB stack during this project's QA pass (registration,
  login, purchase flow, CRUD, admin stats - all confirmed against real
  `SELECT` queries, not just HTTP status codes). This suite is what keeps
  the frontend's own behavior from regressing between those manual passes,
  not a replacement for one.

Auth-guard tests seed `localStorage` with a hand-shaped, unsigned JWT (see
`support/auth.ts`) rather than logging in through a live backend - the
frontend's own auth guard (`RequireRole`) only ever _decodes_ a token
client-side and never verifies its signature (that's the backend's job on
every real request), so this exercises the exact same code path a real
login would.

## Running

```bash
npm run test:e2e        # headless, once
npm run test:e2e -- --ui  # interactive UI mode
```

`playwright.config.ts` builds the app and serves it via `vite preview`
before running (see its `webServer` option) - no dev server needs to be
running first.
