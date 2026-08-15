import { describe, expect, it } from 'vitest'
import { isPublicPath } from './client'

/**
 * This gate is the fix for a real bug caught in review: without it, a 401
 * from a bad-password login attempt (or a stale token sitting around while
 * browsing the public catalog) broadcasts 'vouch:unauthorized' and kicks
 * the user to /login mid-login, or off a page that never required auth in
 * the first place. Every case here is a case that must NOT trigger a
 * false "your session expired."
 */
describe('isPublicPath', () => {
  it('matches the login endpoint, including a failed login attempt', () => {
    expect(isPublicPath('/api/auth/login')).toBe(true)
  })

  it('matches both registration endpoints', () => {
    expect(isPublicPath('/api/companies/register')).toBe(true)
    expect(isPublicPath('/api/customers/register')).toBe(true)
  })

  it('matches the public catalog, bare and with a uuid path segment', () => {
    expect(isPublicPath('/api/coupons')).toBe(true)
    expect(isPublicPath('/api/coupons/4cd84dfb-d606-4c46-b99e-bc625827ca63')).toBe(true)
  })

  it('matches the catalog with query params', () => {
    expect(isPublicPath('/api/coupons?category=Fashion&page=0')).toBe(true)
  })

  it('does not match a protected path that merely starts with a similar prefix', () => {
    // /api/coupons-admin is not /api/coupons - a naive `.startsWith('/api/coupons')`
    // without the '/' or '?' boundary check would wrongly match this.
    expect(isPublicPath('/api/coupons-admin')).toBe(false)
  })

  it('does not match protected company/customer/admin endpoints', () => {
    expect(isPublicPath('/api/companies/me/coupons')).toBe(false)
    expect(isPublicPath('/api/customers/me/purchased-coupons')).toBe(false)
    expect(isPublicPath('/api/admin/stats')).toBe(false)
  })

  it('does not match an undefined url', () => {
    expect(isPublicPath(undefined)).toBe(false)
  })
})
