import { LogOut, Ticket } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/features/auth/authStore'
import { roleHome } from '@/features/auth/roleHome'
import { Button, LinkButton } from '@/components/ui/Button'
import { ThemeToggle } from './ThemeToggle'

const ROLE_LABEL = {
  CUSTOMER: 'Customer',
  COMPANY: 'Company',
  ADMIN: 'Admin',
} as const

export function Navbar() {
  const role = useAuthStore((state) => state.role)
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    void navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2 font-display text-lg font-semibold text-text"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-ink">
            <Ticket size={18} />
          </span>
          Vouch
        </Link>

        <div className="flex items-center gap-3">
          {role ? (
            <>
              <LinkButton to={roleHome(role)} variant="ghost" size="sm">
                {ROLE_LABEL[role]} dashboard
              </LinkButton>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut size={16} />
                Log out
              </Button>
            </>
          ) : (
            <>
              <LinkButton to="/login" variant="ghost" size="sm">
                Log in
              </LinkButton>
              <LinkButton to="/register/customer" size="sm">
                Sign up
              </LinkButton>
            </>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
