import { test, expect } from '@playwright/test'
import { signInAs } from './support/auth'

/**
 * RequireRole (src/features/auth/RequireRole.tsx) sends two different
 * "you can't be here" cases to two different places - regression-testing
 * both here, plus that a correctly-authenticated visit actually reaches
 * the lazily-loaded dashboard (see app/router.tsx's route.lazy usage),
 * which is the thing route-level code splitting could most plausibly
 * break: a chunk that 404s, or a Component that never resolves.
 */
test.describe('auth guards', () => {
  test('unauthenticated visit to a protected route redirects to /login with a `from`', async ({
    page,
  }) => {
    await page.goto('/customer')
    await expect(page).toHaveURL(/\/login\?from=%2Fcustomer$/)
  })

  test('wrong role redirects to /403, not back to /login', async ({ page }) => {
    await signInAs(page, 'CUSTOMER')
    await page.goto('/company')
    await expect(page).toHaveURL(/\/403$/)
    await expect(page.getByText("You don't have access to this page")).toBeVisible()
  })

  for (const [role, path, heading] of [
    ['CUSTOMER', '/customer', 'Customer dashboard'],
    ['COMPANY', '/company', 'Company dashboard'],
    ['ADMIN', '/admin', 'Admin dashboard'],
  ] as const) {
    test(`${role} reaches its own dashboard at ${path}`, async ({ page }) => {
      await signInAs(page, role)
      await page.goto(path)
      await expect(page).toHaveURL(new RegExp(`${path}$`))
      await expect(page.getByRole('heading', { name: heading })).toBeVisible()
    })
  }
})
