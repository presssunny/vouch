import { test, expect, type Page } from '@playwright/test'
import { FIXTURE_COUPONS } from './fixtures/coupons'
import { mockCatalog } from './support/network'

const [FIRST_COUPON] = FIXTURE_COUPONS
if (!FIRST_COUPON) throw new Error('fixture list is empty')

// Tailwind v4's default breakpoints (unchanged in this app - see
// tailwind.config/@theme): sm 640px, lg 1024px, xl 1280px. Mobile/tablet
// here are chosen to land clearly inside "below sm" and "below lg"
// respectively, not right on a boundary.
const MOBILE = { width: 375, height: 812 }
const TABLET = { width: 768, height: 1024 }
const DESKTOP = { width: 1440, height: 900 }

async function hasNoHorizontalOverflow(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
}

test.describe('responsive layout', () => {
  for (const [label, viewport] of [
    ['mobile', MOBILE],
    ['tablet', TABLET],
    ['desktop', DESKTOP],
  ] as const) {
    test(`landing page has no horizontal overflow at ${label} width`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      await page.goto('/')
      expect(await hasNoHorizontalOverflow(page)).toBe(true)
    })

    test(`marketplace has no horizontal overflow at ${label} width`, async ({ page }) => {
      await mockCatalog(page, FIXTURE_COUPONS)
      await page.setViewportSize(viewport)
      await page.goto('/marketplace')
      await expect(
        page.getByRole('link', { name: new RegExp(FIRST_COUPON.title) }),
      ).toBeVisible()
      expect(await hasNoHorizontalOverflow(page)).toBe(true)
    })
  }

  test('marketplace grid uses 1 column at mobile and more at tablet/desktop', async ({
    page,
  }) => {
    await mockCatalog(page, FIXTURE_COUPONS)
    const firstCard = page.getByRole('link', { name: new RegExp(FIRST_COUPON.title) })

    async function columnCount() {
      return firstCard.locator('..').evaluate((el) => {
        const columns = getComputedStyle(el).gridTemplateColumns
        return columns.split(' ').filter(Boolean).length
      })
    }

    await page.setViewportSize(MOBILE)
    await page.goto('/marketplace')
    await expect(firstCard).toBeVisible()
    expect(await columnCount()).toBe(1)

    await page.setViewportSize(TABLET)
    await expect.poll(columnCount).toBeGreaterThanOrEqual(2)

    await page.setViewportSize(DESKTOP)
    await expect.poll(columnCount).toBeGreaterThanOrEqual(3)
  })

  test('navbar stays reachable (Log in / Sign up visible) at mobile width', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE)
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Sign up' })).toBeVisible()
  })
})
