import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

/**
 * A shimmer sweep, not a flat pulse - reads as "content is arriving," not
 * "something is broken/stuck." Respects prefers-reduced-motion globally via
 * the blanket rule in index.css, which also covers this.
 */
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-md bg-surface-alt',
        'before:absolute before:inset-0',
        'before:-translate-x-full before:animate-[shimmer_1.6s_infinite]',
        'before:bg-gradient-to-r before:from-transparent before:via-border-strong/40 before:to-transparent',
        className,
      )}
      {...props}
    />
  )
}
