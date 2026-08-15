const TOKEN_KEY = 'vouch-auth-token'

/**
 * The single source of truth for "what JWT does the browser currently
 * have," read directly from localStorage rather than through the Zustand
 * auth store. That's deliberate: api/client.ts's request interceptor needs
 * the token on every request, and importing the store from the API layer
 * (or vice versa) invites a circular dependency once the store starts
 * calling api/auth.ts functions on login. Both sides read/write this same
 * key instead, so they can never disagree about the current token.
 */
export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}
