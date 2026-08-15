import { Outlet } from 'react-router-dom'
import { useUnauthorizedListener } from '@/features/auth/useUnauthorizedListener'
import { AppShell } from './AppShell'

/** The router's root element - needs to be inside the RouterProvider tree
 *  (not App.tsx itself) since useUnauthorizedListener calls useNavigate,
 *  which only works below a router. */
export function RootLayout() {
  useUnauthorizedListener()

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  )
}
