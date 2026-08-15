import { Hammer } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'

/**
 * A real, honest placeholder - not fake data pretending to be a finished
 * screen - for routes whose real implementation lands in a later commit
 * (marketplace, dashboards). Routing/guards are what this commit is
 * responsible for; each of those screens gets its own commit next.
 */
export function ComingSoonPage({ title }: { title: string }) {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg items-center justify-center px-4">
      <EmptyState
        icon={<Hammer size={32} />}
        title={title}
        description="This screen is being built in the next commit."
      />
    </div>
  )
}
