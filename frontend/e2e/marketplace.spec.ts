import { test, expect } from '@playwright/test'
import { FIXTURE_COUPONS } from './fixtures/coupons'
import {
  mockCatalog,
  mockCatalogFailingThenSucceeding,
  mockCouponDetails,
  mockEmptyCatalog,
} from './support/network'

const [FIRST_COUPON] = FIXTURE_COUPONS
if (!FIRST_COUPON) throw new Error('fixture list is empty')

function lastRequestedUrl(urls: string[]): URL {
  const last = urls.at(-1)
  if (!last) throw new Error('no requests were captured')
  return new URL(last)
}

test.describe('marketplace', () => {
  test('renders the coupon grid from the API response', async ({ page }) => {
    await mockCatalog(page, FIXTURE_COUPONS)
    await page.goto('/marketplace')

    for (const coupon of FIXTURE_COUPONS) {
      await expect(
        page.getByRole('link', { name: new RegExp(coupon.title) }),
      ).toBeVisible()
    }
  })

  test('clicking a coupon card navigates to its details page', async ({ page }) => {
    await mockCatalog(page, FIXTURE_COUPONS)
    await mockCouponDetails(page, FIRST_COUPON)

    await page.goto('/marketplace')
    await page.getByRole('link', { name: new RegExp(FIRST_COUPON.title) }).click()

    await expect(page).toHaveURL(new RegExp(`/coupons/${FIRST_COUPON.id}$`))
    await expect(page.getByRole('heading', { name: FIRST_COUPON.title })).toBeVisible()
  })

  test('applying a search filter re-requests the API with the search param', async ({
    page,
  }) => {
    const log = await mockCatalog(page, FIXTURE_COUPONS)
    await page.goto('/marketplace')
    await expect(
      page.getByRole('link', { name: new RegExp(FIRST_COUPON.title) }),
    ).toBeVisible()
    await expect.poll(() => log.urls.length).toBe(1)

    await page.getByLabel('Search').fill('Pizza')
    await page.getByRole('button', { name: 'Apply' }).click()

    await expect.poll(() => log.urls.length).toBeGreaterThan(1)
    const lastUrl = lastRequestedUrl(log.urls)
    expect(lastUrl.searchParams.get('search')).toBe('Pizza')
    // A new filter resets to page 0 (see catalogParams.ts's
    // updateCatalogFilters). Unlike the browser's own address bar (which
    // catalogParamsToSearchParams only ever adds a truthy `page` to),
    // the actual axios request always serializes every key of the params
    // object MarketplacePage passes as `params`, page:0 included.
    expect(lastUrl.searchParams.get('page')).toBe('0')
  })

  test('changing sort re-requests immediately, without clicking Apply', async ({
    page,
  }) => {
    const log = await mockCatalog(page, FIXTURE_COUPONS)
    await page.goto('/marketplace')
    await expect(
      page.getByRole('link', { name: new RegExp(FIRST_COUPON.title) }),
    ).toBeVisible()
    await expect.poll(() => log.urls.length).toBe(1)

    await page.getByLabel('Sort by').selectOption('price,asc')

    await expect.poll(() => log.urls.length).toBeGreaterThan(1)
    expect(lastRequestedUrl(log.urls).searchParams.get('sort')).toBe('price,asc')
  })

  test('no results shows the empty state, not a blank grid', async ({ page }) => {
    await mockEmptyCatalog(page)
    await page.goto('/marketplace')
    await expect(page.getByText('No coupons match those filters')).toBeVisible()
  })

  test('a failed request shows an error state whose retry button recovers', async ({
    page,
  }) => {
    // queryClient.ts retries a 5xx twice automatically before giving up -
    // fail 3 times (the initial attempt + both automatic retries) so
    // ErrorState actually has something to render before the manual
    // "Try again" click below triggers the request that succeeds.
    await mockCatalogFailingThenSucceeding(page, FIXTURE_COUPONS, 3)
    await page.goto('/marketplace')

    await expect(page.getByRole('button', { name: /try again/i })).toBeVisible({
      timeout: 15_000,
    })
    await page.getByRole('button', { name: /try again/i }).click()

    await expect(
      page.getByRole('link', { name: new RegExp(FIRST_COUPON.title) }),
    ).toBeVisible()
  })
})
