import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from './authStore'

/**
 * api/client.ts's response interceptor already clears the token from
 * localStorage on a real 401 and broadcasts this event - it can't do more
 * than that itself (no router, no store access from the API layer, by
 * design - see the interceptor's own comment). This hook is the other
 * half: keep the in-memory Zustand state in sync with the localStorage
 * clear that already happened, and send the user to /login. Mounted once,
 * near the root, not per-page.
 */
export function useUnauthorizedListener() {
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()

  useEffect(() => {
    function handleUnauthorized() {
      logout()
      void navigate('/login', { replace: true })
    }

    window.addEventListener('vouch:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('vouch:unauthorized', handleUnauthorized)
  }, [logout, navigate])
}
