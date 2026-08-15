import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import type { Role } from '@/api/types'
import { useAuthStore } from './authStore'

interface RequireRoleProps {
  role: Role
  children: ReactNode
}

/**
 * Two different "you can't be here" cases, sent to two different places -
 * conflating them is a real UX trap: a logged-in CUSTOMER hitting
 * /company would otherwise get bounced to /login while already logged
 * in, which just looks broken. Not authenticated at all -> /login (with
 * a `from` to return to after signing in). Authenticated but the wrong
 * role -> /403, a real page, not a silent redirect loop.
 */
export function RequireRole({ role, children }: RequireRoleProps) {
  const token = useAuthStore((state) => state.token)
  const currentRole = useAuthStore((state) => state.role)
  const location = useLocation()

  if (!token) {
    const from = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?from=${from}`} replace />
  }

  if (currentRole !== role) {
    return <Navigate to="/403" replace />
  }

  return <>{children}</>
}
