/**
 * Every shape here is copied from real responses recorded against a live
 * backend instance (see scratchpad/api-fixtures during development), not
 * guessed from reading the Java - field names, optionality, and the two
 * different list shapes (verbose Page vs plain array) are all confirmed,
 * not assumed.
 */

export type Role = 'CUSTOMER' | 'COMPANY' | 'ADMIN'

/** 0/1/2 - the backend's login endpoint discriminates by this legacy int,
 *  not by role name. See Role.fromLegacyType on the backend. */
export const LOGIN_TYPE: Record<Role, 0 | 1 | 2> = {
  CUSTOMER: 0,
  COMPANY: 1,
  ADMIN: 2,
}

export interface LoginCredentials {
  email: string
  password: string
  type: 0 | 1 | 2
}

export interface LoginResponse {
  token: string
  role: Role
}

export interface RegisterCompanyRequest {
  name: string
  email: string
  password: string
}

export interface RegisterCustomerRequest {
  firstName: string
  lastName: string
  email: string
  password: string
}

export interface CouponDto {
  id: string
  category: string
  title: string
  /** ISO yyyy-MM-dd, not a full timestamp. */
  startDate: string
  endDate: string
  amount: number
  description: string
  /** Plain JSON number (backend BigDecimal), e.g. 29.99 - no trailing
   *  zero guaranteed, format for display with toFixed(2). */
  price: number
  image?: string
}

/** The exact fields CompanyController's create-coupon endpoint requires
 *  and validates. `id` must be client-generated (crypto.randomUUID()) -
 *  the backend reads it from the request body, it does not mint one. */
export type CreateCouponRequest = CouponDto

export interface CompanyDto {
  id: string
  name: string
  email: string
}

export interface CustomerDto {
  id: string
  firstName: string
  lastName: string
  email: string
}

export interface CompanyStatsDto {
  totalCoupons: number
  remainingInventory: number
  unitsSold: number
  revenue: number
}

export interface AdminStatsDto {
  totalCompanies: number
  totalCustomers: number
  totalCoupons: number
  totalPurchases: number
}

/**
 * Spring Data's verbose/default Page serialization - only /api/coupons
 * (the public catalog) returns this shape. Every other list endpoint
 * (my-coupons, purchased-coupons, admin lists, ...) returns a plain T[]
 * with no pagination metadata at all - don't reuse this type for those.
 */
export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
  first: boolean
  last: boolean
  empty: boolean
  numberOfElements: number
}

export interface CouponCatalogParams {
  page?: number
  size?: number
  sort?: string
  category?: string
  search?: string
  minPrice?: number
  maxPrice?: number
}

/** RFC 7807, application/problem+json - every 4xx/401/403 body shape.
 *  fieldErrors only appears on validation failures (400s from @Valid). */
export interface ProblemDetail {
  type: string
  title: string
  status: number
  detail: string
  instance?: string
  fieldErrors?: Record<string, string>
}
