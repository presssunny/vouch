import type { Role } from '@/api/types'

interface JwtPayload {
  sub: string // the company/customer/admin's UUID - see JwtService on the backend
  role: Role
  iat: number
  exp: number // seconds since epoch
}

/**
 * Decodes (never verifies - that's the backend's job on every request) the
 * JWT payload so the frontend can read who's logged in and when the token
 * expires without an extra network round-trip. Hand-rolled instead of a
 * dependency: a JWT payload is just base64url JSON, and that's the entire
 * problem this needs to solve.
 */
export function decodeJwt(token: string): JwtPayload | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null

  try {
    const base64Url = parts[1] as string
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((char) => '%' + char.charCodeAt(0).toString(16).padStart(2, '0'))
        .join(''),
    )
    return JSON.parse(json) as JwtPayload
  } catch {
    return null
  }
}

export function isExpired(payload: JwtPayload): boolean {
  return Date.now() >= payload.exp * 1000
}
