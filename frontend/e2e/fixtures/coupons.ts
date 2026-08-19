/** Fixture coupons for the mocked-API E2E suite - shapes match CouponDto
 *  (see src/api/types.ts) exactly, not guessed at. Dates are far enough in
 *  the future that the suite doesn't start failing on its own as time
 *  passes. */
export interface FixtureCoupon {
  id: string
  category: string
  title: string
  startDate: string
  endDate: string
  amount: number
  description: string
  price: number
  image?: string
}

export const FIXTURE_COUPONS: FixtureCoupon[] = [
  {
    id: 'e2e-coupon-1',
    category: 'Food',
    title: 'Pizza Palace 20% Off',
    startDate: '2026-01-01',
    endDate: '2099-01-01',
    amount: 10,
    description: '20% off any large pizza, dine-in or takeout.',
    price: 9.99,
    image: 'https://picsum.photos/seed/e2e-pizza/400/300',
  },
  {
    id: 'e2e-coupon-2',
    category: 'Travel',
    title: 'Weekend Flight Voucher',
    startDate: '2026-01-01',
    endDate: '2099-06-01',
    amount: 5,
    description: 'Save on your next weekend getaway flight.',
    price: 49.5,
  },
  {
    id: 'e2e-coupon-3',
    category: 'Electronics',
    title: 'Noise-Cancelling Headphones',
    startDate: '2026-01-01',
    endDate: '2099-03-01',
    amount: 3,
    description: 'Premium over-ear headphones with active noise cancellation.',
    price: 129,
    image: 'https://picsum.photos/seed/e2e-headphones/400/300',
  },
]

/** Matches PageResponse<T> in src/api/types.ts - Spring Data's default Page
 *  serialization, which is what GET /api/coupons actually returns. */
export function fixturePageResponse(
  content: FixtureCoupon[],
  overrides: Partial<{
    totalElements: number
    totalPages: number
    size: number
    number: number
    first: boolean
    last: boolean
  }> = {},
) {
  return {
    content,
    totalElements: overrides.totalElements ?? content.length,
    totalPages: overrides.totalPages ?? 1,
    size: overrides.size ?? 20,
    number: overrides.number ?? 0,
    first: overrides.first ?? true,
    last: overrides.last ?? true,
    empty: content.length === 0,
    numberOfElements: content.length,
  }
}
