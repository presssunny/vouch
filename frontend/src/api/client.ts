import axios from 'axios'
import { clearStoredToken, getStoredToken } from '@/lib/authStorage'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  // The backend's CORS config sets allowCredentials(false) - identity
  // travels in the Authorization header below, never cookies - so this
  // must stay false too, or a credentialed request would just get
  // rejected by CORS instead of working.
  withCredentials: false,
})

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Paths where a 401 does NOT mean "your session expired": they're public
// (permitAll on the backend, so a 401 there would be a bug, not a stale
// token) or they're the login/register calls themselves, whose whole job
// is to fail with 4xx on bad credentials without that being read as "you
// got logged out." Prefix-matched against the request's own url, not the
// full resolved URL, since that's what axios gives the interceptor.
const PUBLIC_PATHS = [
  '/api/auth/login',
  '/api/companies/register',
  '/api/customers/register',
  '/api/coupons',
]

export function isPublicPath(url: string | undefined): boolean {
  if (!url) return false
  return PUBLIC_PATHS.some(
    (path) => url === path || url.startsWith(`${path}/`) || url.startsWith(`${path}?`),
  )
}

/**
 * A 401 on a path that actually required auth means the token this request
 * sent was missing/invalid/expired - RestAuthenticationEntryPoint on the
 * backend, not a business-logic 401 (there isn't one). Clearing the token
 * and broadcasting an event is the full extent of what this layer should
 * do: it has no router to redirect with. features/auth's
 * useUnauthorizedListener wires the actual "kick to /login" behavior by
 * listening for this event.
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !isPublicPath(error.config?.url)) {
      clearStoredToken()
      window.dispatchEvent(new CustomEvent('vouch:unauthorized'))
    }
    return Promise.reject(error)
  },
)
