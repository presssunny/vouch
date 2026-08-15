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

/**
 * A 401 here means the token this request sent was missing/invalid/expired
 * - RestAuthenticationEntryPoint on the backend, not a business-logic 401
 * (there isn't one). Clearing the token and broadcasting an event is the
 * full extent of what this layer should do: it has no router to redirect
 * with. features/auth wires the actual "kick to /login" behavior by
 * listening for this event, once routing exists.
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearStoredToken()
      window.dispatchEvent(new CustomEvent('vouch:unauthorized'))
    }
    return Promise.reject(error)
  },
)
