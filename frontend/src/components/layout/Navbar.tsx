import type { ReactNode } from 'react'
import { Ticket } from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'

interface NavbarProps {
  /** Right-of-center nav links/actions - login/register buttons for now,
   *  replaced with a user menu once auth lands (task: authentication). */
  actions?: ReactNode
}

export function Navbar({ actions }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="/"
          className="flex items-center gap-2 font-display text-lg font-semibold text-text"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-ink">
            <Ticket size={18} />
          </span>
          Vouch
        </a>

        <div className="flex items-center gap-3">
          {actions}
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
