import type { Page, Route } from '@playwright/test'
import { API_BASE_URL } from './constants'
import { fixturePageResponse, type FixtureCoupon } from '../fixtures/coupons'

const CATALOG_PATTERN = new RegExp(`^${API_BASE_URL}/api/coupons(\\?.*)?$`)
const COUPON_DETAILS_PATTERN = new RegExp(`^${API_BASE_URL}/api/coupons/[^/]+$`)

/** Records every request URL matched by mockCatalog, in order - lets a
 *  test assert the frontend actually sent the query params a filter
 *  change/pagination click/sort change was supposed to produce, which is
 *  the one thing a snapshot of the rendered result can't tell you. */
export interface CatalogRequestLog {
  urls: string[]
}

/**
 * Stubs GET /api/coupons so the marketplace grid renders from fixture
 * data instead of a live backend. Every request matching the pattern gets
 * the same `content`/`pageOverrides` regardless of its actual query
 * params - this suite is about frontend behavior (does a filter change
 * send the request it should, does the grid render what the API
 * returned), not about re-testing the backend's own filtering logic,
 * which is already covered by the backend's own test suite.
 */
export async function mockCatalog(
  page: Page,
  content: FixtureCoupon[],
  pageOverrides: Parameters<typeof fixturePageResponse>[1] = {},
): Promise<CatalogRequestLog> {
  const log: CatalogRequestLog = { urls: [] }
  await page.route(CATALOG_PATTERN, async (route: Route) => {
    log.urls.push(route.request().url())
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(fixturePageResponse(content, pageOverrides)),
    })
  })
  return log
}

/** Like mockCatalog, but fails the first N matching requests with a 500
 *  (ProblemDetail-shaped, matching what the real backend sends on an
 *  unhandled error) before succeeding - for exercising ErrorState's retry
 *  button against something that actually recovers. */
export async function mockCatalogFailingThenSucceeding(
  page: Page,
  content: FixtureCoupon[],
  failCount: number,
): Promise<void> {
  let attempts = 0
  await page.route(CATALOG_PATTERN, async (route: Route) => {
    attempts += 1
    if (attempts <= failCount) {
      await route.fulfill({
        status: 500,
        contentType: 'application/problem+json',
        body: JSON.stringify({
          type: 'about:blank',
          title: 'Internal Server Error',
          status: 500,
          detail: 'Something went wrong on our end.',
        }),
      })
      return
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(fixturePageResponse(content)),
    })
  })
}

export async function mockEmptyCatalog(page: Page): Promise<void> {
  await mockCatalog(page, [])
}

export async function mockCouponDetails(
  page: Page,
  coupon: FixtureCoupon,
): Promise<void> {
  await page.route(COUPON_DETAILS_PATTERN, async (route: Route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(coupon),
    })
  })
}
