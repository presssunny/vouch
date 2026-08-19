import type { Page } from '@playwright/test'

type Role = 'CUSTOMER' | 'COMPANY' | 'ADMIN'

function base64Url(obj: unknown): string {
  return Buffer.from(JSON.stringify(obj))
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

/**
 * Builds a JWT-shaped token good enough for the frontend's own auth guard
 * (RequireRole / useAuthStore's hydrate()) - both only ever *decode* the
 * payload client-side, never verify the signature (that's the backend's
 * job on every real request, see jwt.ts's own comment). A hand-shaped
 * token exercises that exact code path without needing a live backend to
 * issue a real one, which is what makes role-gating testable in this
 * backend-independent suite at all.
 */
export function fakeToken(role: Role, sub = 'e2e-test-user'): string {
  const header = base64Url({ alg: 'HS256', typ: 'JWT' })
  const payload = base64Url({
    sub,
    role,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
  })
  return `${header}.${payload}.e2e-fake-signature`
}

/** Seeds the token this app's authStore reads on hydrate (see
 *  lib/authStorage.ts's TOKEN_KEY) *before* any app script runs, via
 *  Playwright's addInitScript - setting localStorage after page.goto
 *  would be too late, since the store already hydrated on the first
 *  render. Must be called before page.goto(). */
export async function signInAs(page: Page, role: Role): Promise<void> {
  await page.addInitScript((token) => {
    window.localStorage.setItem('vouch-auth-token', token)
  }, fakeToken(role))
}
