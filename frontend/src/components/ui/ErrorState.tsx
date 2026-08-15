import { cn } from '@/lib/utils'
import { Button } from './Button'

interface ErrorStateProps {
  title?: string
  description: string
  onRetry?: () => void
  className?: string
}

/**
 * For "the request actually failed" - a network error, a 5xx, a query
 * that errored out. `description` should already be the human-readable
 * message (see api/problemDetail.ts's toDisplayMessage), not a raw
 * exception string.
 */
export function ErrorState({
  title = 'Something went wrong',
  description,
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center gap-3 rounded-xl border border-danger/30 bg-danger-soft px-6 py-16 text-center',
        className,
      )}
    >
      <p className="font-display text-lg font-semibold text-text">{title}</p>
      <p className="max-w-sm text-sm text-text-muted">{description}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-2">
          Try again
        </Button>
      )}
    </div>
  )
}
