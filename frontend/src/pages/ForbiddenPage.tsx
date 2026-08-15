import { ShieldAlert } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'
import { LinkButton } from '@/components/ui/Button'
import { useAuthStore } from '@/features/auth/authStore'
import { roleHome } from '@/features/auth/roleHome'

/**
 * Reached only by RequireRole - meaning the visitor IS logged in, just not
 * as the role a page needs. Sending them to /login here (instead of this
 * dedicated page) would be a confusing loop, since they're already signed
 * in; the fix is "go to your own dashboard," not "log in again."
 */
export function ForbiddenPage() {
  const role = useAuthStore((state) => state.role)

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg items-center justify-center px-4">
      <EmptyState
        icon={<ShieldAlert size={32} />}
        title="You don't have access to this page"
        description="This area is restricted to a different account type than the one you're logged in as."
        action={
          <LinkButton to={role ? roleHome(role) : '/'}>
            {role ? 'Back to your dashboard' : 'Back to Vouch'}
          </LinkButton>
        }
      />
    </div>
  )
}
