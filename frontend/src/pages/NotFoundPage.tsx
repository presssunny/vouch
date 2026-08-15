import { Compass } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'
import { LinkButton } from '@/components/ui/Button'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg items-center justify-center px-4">
      <EmptyState
        icon={<Compass size={32} />}
        title="Page not found"
        description="The page you're looking for doesn't exist or has moved."
        action={<LinkButton to="/">Back to Vouch</LinkButton>}
      />
    </div>
  )
}
