import { apiClient } from './client'
import type { CouponCatalogParams, CouponDto, PageResponse } from './types'

/** GET /api/coupons - fully public, no Authorization header required (the
 *  interceptor still attaches one if the visitor happens to be logged in,
 *  which is harmless - the backend just ignores it on a permitAll path). */
export async function browseCoupons(
  params: CouponCatalogParams = {},
): Promise<PageResponse<CouponDto>> {
  const { data } = await apiClient.get<PageResponse<CouponDto>>('/api/coupons', {
    params,
  })
  return data
}

/** 404s (via ProblemDetail) for a coupon that doesn't exist OR has expired
 *  - the backend doesn't distinguish those two cases in the response. */
export async function getCoupon(uuid: string): Promise<CouponDto> {
  const { data } = await apiClient.get<CouponDto>(`/api/coupons/${uuid}`)
  return data
}
