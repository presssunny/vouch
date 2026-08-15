import { create } from 'zustand'
import { clearStoredToken, getStoredToken, setStoredToken } from '@/lib/authStorage'
import { decodeJwt, isExpired } from '@/lib/jwt'
import type { LoginResponse, Role } from '@/api/types'

interface AuthState {
  token: string | null
  role: Role | null
  userId: string | null
  login: (response: LoginResponse) => void
  logout: () => void
}

type Identity = Pick<AuthState, 'token' | 'role' | 'userId'>

const LOGGED_OUT: Identity = { token: null, role: null, userId: null }

/**
 * The decoded JWT is the source of truth for role/identity, not a
 * separately-stored string - a token is user-editable in localStorage, so
 * anything an attacker could hand-edit without also forging a valid
 * signature (the backend verifies that on every request regardless) isn't
 * worth trusting here either way, but keeping ONE derivation path means
 * there's no way for a stale role string and a fresh token to disagree.
 *
 * This also runs at module load (store creation), not inside a
 * useEffect - so a returning user's expired token is caught and cleared
 * before the first render, instead of the app briefly rendering a
 * dashboard shell that immediately 401s.
 */
function hydrate(): Identity {
  const token = getStoredToken()
  if (!token) return LOGGED_OUT

  const payload = decodeJwt(token)
  if (!payload || isExpired(payload)) {
    clearStoredToken()
    return LOGGED_OUT
  }

  return { token, role: payload.role, userId: payload.sub }
}

export const useAuthStore = create<AuthState>((set) => ({
  ...hydrate(),

  login: (response) => {
    setStoredToken(response.token)
    const payload = decodeJwt(response.token)
    set({ token: response.token, role: response.role, userId: payload?.sub ?? null })
  },

  logout: () => {
    clearStoredToken()
    set(LOGGED_OUT)
  },
}))
