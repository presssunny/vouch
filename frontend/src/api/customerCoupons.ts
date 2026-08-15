import { apiClient } from './client'
import type { CouponDto } from './types'

export async function getPurchasedCoupons(): Promise<CouponDto[]> {
  const { data } = await apiClient.get<CouponDto[]>('/api/customers/me/purchased-coupons')
  return data
}

export async function getUnpurchasedCoupons(): Promise<CouponDto[]> {
  const { data } = await apiClient.get<CouponDto[]>(
    '/api/customers/me/unpurchased-coupons',
  )
  return data
}

export async function getExpiringCoupons(): Promise<CouponDto[]> {
  const { data } = await apiClient.get<CouponDto[]>('/api/customers/me/expiring-coupons')
  return data
}

/** Responds with the purchased CouponDto, or null if the backend's
 *  Optional<CouponDto> happened to be empty - axios/Jackson unwrap it the
 *  same way either way, so `data` is already the right type here. */
export async function purchaseCoupon(uuid: string): Promise<CouponDto | null> {
  const { data } = await apiClient.post<CouponDto | null>(
    `/api/customers/me/coupons/${uuid}/purchase`,
  )
  return data
}
