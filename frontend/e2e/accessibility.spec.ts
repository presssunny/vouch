import { test, expect } from '@playwright/test'
import { FIXTURE_COUPONS } from './fixtures/coupons'
import { mockCatalog } from './support/network'
import { expectNoSeriousViolations } from './support/a11y'

test.describe('accessibility (axe-core)', () => {
  test('landing page has no serious/critical violations', async ({ page }) => {
    await page.goto('/')
    await expectNoSeriousViolations(page)
  })

  test('marketplace page (with results) has no serious/critical violations', async ({
    page,
  }) => {
    const [firstCoupon] = FIXTURE_COUPONS
    if (!firstCoupon) throw new Error('fixture list is empty')

    await mockCatalog(page, FIXTURE_COUPONS)
    await page.goto('/marketplace')
    await expect(
      page.getByRole('link', { name: new RegExp(firstCoupon.title) }),
    ).toBeVisible()
    await expectNoSeriousViolations(page)
  })

  test('login page has no serious/critical violations', async ({ page }) => {
    await page.goto('/login')
    await expectNoSeriousViolations(page)
  })
})
