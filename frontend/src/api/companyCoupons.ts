import { apiClient } from './client'
import type { CompanyStatsDto, CouponDto, CreateCouponRequest } from './types'

/** Set<CouponDto> on the wire, deserializes as a plain array - no
 *  pagination metadata (unlike the public catalog), and no guaranteed
 *  order (it's a Set on the backend). */
export async function listMyCoupons(): Promise<CouponDto[]> {
  const { data } = await apiClient.get<CouponDto[]>('/api/companies/me/coupons')
  return data
}

/** `request.id` must be set by the caller (crypto.randomUUID()) - the
 *  backend reads the coupon's UUID from the request body, it does not
 *  generate one server-side. */
export async function createCoupon(request: CreateCouponRequest): Promise<CouponDto> {
  const { data } = await apiClient.post<CouponDto>('/api/companies/me/coupons', request)
  return data
}

export async function deleteCoupon(uuid: string): Promise<void> {
  await apiClient.delete(`/api/companies/me/coupons/${uuid}`)
}

/** Only the remaining quantity is editable - other fields are immutable
 *  on the backend (see CouponDto/Coupon entity), so there's no general
 *  updateCoupon(...) here. */
export async function updateCouponQuantity(
  uuid: string,
  quantity: number,
): Promise<CouponDto> {
  const { data } = await apiClient.put<CouponDto>(
    `/api/companies/me/coupons/${uuid}/amount`,
    null,
    { params: { quantity } },
  )
  return data
}

export async function getCompanyStats(): Promise<CompanyStatsDto> {
  const { data } = await apiClient.get<CompanyStatsDto>('/api/companies/me/stats')
  return data
}
