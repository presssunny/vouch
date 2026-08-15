import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

/**
 * For "the request succeeded and there's genuinely nothing to show" - an
 * empty marketplace filter, a customer with no purchases yet. Deliberately
 * distinct from ErrorState: this is not a failure, so no danger color, no
 * retry affordance, just a next step.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-16 text-center',
        className,
      )}
    >
      {icon && <div className="text-text-faint">{icon}</div>}
      <p className="font-display text-lg font-semibold text-text">{title}</p>
      {description && <p className="max-w-sm text-sm text-text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
