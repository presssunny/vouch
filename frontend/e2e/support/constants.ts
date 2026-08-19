/** The app's API base URL for this suite - set via VITE_API_BASE_URL in
 *  playwright.config.ts's webServer.env, so it's baked into the build
 *  these tests run against (Vite inlines import.meta.env.* at build time -
 *  it can't be swapped per-request). Nothing needs to actually be
 *  listening on this host:port: every test that touches the network
 *  mocks it with page.route (see support/network.ts) rather than hitting
 *  a real backend - see e2e/README.md for why. */
export const API_BASE_URL = 'http://localhost:8080'
