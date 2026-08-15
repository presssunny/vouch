import type { CouponCatalogParams } from './types'

/**
 * One factory, not string literals scattered across every hook - so a
 * mutation that needs to invalidate "all coupon detail queries" or "the
 * catalog regardless of filters" has a single, typo-proof way to say so.
 */
export const queryKeys = {
  catalog: (params: CouponCatalogParams) => ['catalog', params] as const,
  coupon: (uuid: string) => ['coupon', uuid] as const,
  myCoupons: () => ['myCoupons'] as const,
  companyStats: () => ['companyStats'] as const,
  purchasedCoupons: () => ['purchasedCoupons'] as const,
  unpurchasedCoupons: () => ['unpurchasedCoupons'] as const,
  expiringCoupons: () => ['expiringCoupons'] as const,
  adminCompanies: () => ['adminCompanies'] as const,
  adminCustomers: () => ['adminCustomers'] as const,
  adminStats: () => ['adminStats'] as const,
}
