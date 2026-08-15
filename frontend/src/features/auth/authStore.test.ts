import { beforeEach, describe, expect, it, vi } from 'vitest'

const FAR_FUTURE_EXP = 4102444800 // year 2100
const FAR_PAST_EXP = 946684800 // year 2000

function fakeToken(payload: object): string {
  const header = btoa(JSON.stringify({ alg: 'HS384' }))
  const body = btoa(JSON.stringify(payload))
  return `${header}.${body}.fake-signature`
}

// The store hydrates from localStorage at module load time (see the
// comment in authStore.ts on why that matters), so each test that cares
// about hydration has to set localStorage *before* importing the module -
// vi.resetModules() + a dynamic import is what makes that re-run possible
// per test instead of only once for the whole file.
async function importFreshStore() {
  vi.resetModules()
  const module = await import('./authStore')
  return module.useAuthStore
}

describe('useAuthStore', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('starts logged out when there is no stored token', async () => {
    const useAuthStore = await importFreshStore()
    expect(useAuthStore.getState()).toMatchObject({
      token: null,
      role: null,
      userId: null,
    })
  })

  it('hydrates identity from a valid, unexpired stored token', async () => {
    const token = fakeToken({
      sub: 'company-uuid-123',
      role: 'COMPANY',
      iat: 0,
      exp: FAR_FUTURE_EXP,
    })
    localStorage.setItem('vouch-auth-token', token)

    const useAuthStore = await importFreshStore()

    expect(useAuthStore.getState()).toMatchObject({
      token,
      role: 'COMPANY',
      userId: 'company-uuid-123',
    })
  })

  it('discards and clears an expired stored token instead of trusting it', async () => {
    const expiredToken = fakeToken({
      sub: 'stale-user',
      role: 'ADMIN',
      iat: 0,
      exp: FAR_PAST_EXP,
    })
    localStorage.setItem('vouch-auth-token', expiredToken)

    const useAuthStore = await importFreshStore()

    expect(useAuthStore.getState()).toMatchObject({
      token: null,
      role: null,
      userId: null,
    })
    expect(localStorage.getItem('vouch-auth-token')).toBeNull()
  })

  it('login stores the token and derives role/userId from it', async () => {
    const useAuthStore = await importFreshStore()
    const token = fakeToken({
      sub: 'customer-uuid-456',
      role: 'CUSTOMER',
      iat: 0,
      exp: FAR_FUTURE_EXP,
    })

    useAuthStore.getState().login({ token, role: 'CUSTOMER' })

    expect(useAuthStore.getState()).toMatchObject({
      token,
      role: 'CUSTOMER',
      userId: 'customer-uuid-456',
    })
    expect(localStorage.getItem('vouch-auth-token')).toBe(token)
  })

  it('logout clears both the store and localStorage', async () => {
    const useAuthStore = await importFreshStore()
    useAuthStore
      .getState()
      .login({
        token: fakeToken({ sub: 'x', role: 'ADMIN', iat: 0, exp: FAR_FUTURE_EXP }),
        role: 'ADMIN',
      })

    useAuthStore.getState().logout()

    expect(useAuthStore.getState()).toMatchObject({
      token: null,
      role: null,
      userId: null,
    })
    expect(localStorage.getItem('vouch-auth-token')).toBeNull()
  })
})
