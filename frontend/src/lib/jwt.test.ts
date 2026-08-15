import { describe, expect, it } from 'vitest'
import { decodeJwt, isExpired } from './jwt'

// A real token recorded from the live backend during development (see
// scratchpad/api-fixtures) - registering a customer against
// POST /api/customers/register. Its expiry is time-dependent (60 minutes
// from when it was minted), so only decodeJwt's field-extraction is
// asserted against it here; isExpired gets its own synthetic tokens below
// with a fixed far-past/far-future exp, so that assertion doesn't
// eventually start failing once real time catches up to this fixture.
const REAL_CUSTOMER_TOKEN =
  'eyJhbGciOiJIUzM4NCJ9.eyJzdWIiOiI5YTM5MmVkMy0xZTlkLTQ3OTgtYjUzYi01MTM5NmQwNTM2Y2QiLCJyb2xlIjoiQ1VTVE9NRVIiLCJpYXQiOjE3ODY4MTAxODMsImV4cCI6MTc4NjgxMzc4M30.mc6-wFmHdoETZNXSgaiTwvhDLt3oJzIDEO49CLaqVlxL3h4nXSCXpK03vwIxPPiY'

function fakeToken(payload: object): string {
  const header = btoa(JSON.stringify({ alg: 'HS384' }))
  const body = btoa(JSON.stringify(payload))
  return `${header}.${body}.fake-signature`
}

describe('decodeJwt', () => {
  it('extracts sub/role/iat/exp from a real backend-issued token', () => {
    const payload = decodeJwt(REAL_CUSTOMER_TOKEN)
    expect(payload).toEqual({
      sub: '9a392ed3-1e9d-4798-b53b-51396d0536cd',
      role: 'CUSTOMER',
      iat: 1786810183,
      exp: 1786813783,
    })
  })

  it('returns null for a malformed token', () => {
    expect(decodeJwt('not-a-jwt')).toBeNull()
    expect(decodeJwt('only.two')).toBeNull()
  })

  it('returns null when the payload segment is not valid JSON', () => {
    expect(decodeJwt(`${btoa('{}')}.not-base64-json.sig`)).toBeNull()
  })
})

describe('isExpired', () => {
  it('is true for a token whose exp is in the past', () => {
    const longExpired = decodeJwt(
      fakeToken({ sub: 'x', role: 'CUSTOMER', iat: 0, exp: 946684800 }), // year 2000
    )!
    expect(isExpired(longExpired)).toBe(true)
  })

  it('is false for a token whose exp is far in the future', () => {
    const stillValid = decodeJwt(
      fakeToken({ sub: 'x', role: 'CUSTOMER', iat: 0, exp: 4102444800 }), // year 2100
    )!
    expect(isExpired(stillValid)).toBe(false)
  })
})
