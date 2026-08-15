import { motion } from 'motion/react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { cn } from '@/lib/utils'

interface Blob {
  className: string
  color: string
  animate: { x: number[]; y: number[] }
  duration: number
}

const BLOBS: Blob[] = [
  {
    className: 'left-[-10%] top-[-15%] h-[36rem] w-[36rem]',
    color: 'var(--color-accent)',
    animate: { x: [0, 40, -20, 0], y: [0, 30, -10, 0] },
    duration: 26,
  },
  {
    className: 'right-[-15%] top-[10%] h-[30rem] w-[30rem]',
    color: 'var(--color-warning)',
    animate: { x: [0, -30, 20, 0], y: [0, -20, 30, 0] },
    duration: 32,
  },
  {
    className: 'bottom-[-20%] left-[20%] h-[34rem] w-[34rem]',
    color: 'var(--color-danger)',
    animate: { x: [0, 20, -30, 0], y: [0, -30, 10, 0] },
    duration: 38,
  },
]

/**
 * Landing-hero-only, by design (see the audit's React Bits boundaries):
 * three large, heavily-blurred gradient blobs drifting slowly behind the
 * hero copy. Never appears on an internal/data screen. A static three-blob
 * gradient replaces the drift entirely under reduced-motion, rather than
 * just speeding it up - "reduced" means still, not "less slow."
 */
export function AuroraBackground({ className }: { className?: string }) {
  const reducedMotion = usePrefersReducedMotion()

  return (
    <div
      aria-hidden
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      {BLOBS.map((blob, index) =>
        reducedMotion ? (
          <div
            key={index}
            className={cn('absolute rounded-full blur-3xl opacity-25', blob.className)}
            style={{ background: blob.color }}
          />
        ) : (
          <motion.div
            key={index}
            className={cn('absolute rounded-full blur-3xl opacity-25', blob.className)}
            style={{ background: blob.color }}
            animate={blob.animate}
            transition={{
              duration: blob.duration,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ),
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-bg" />
    </div>
  )
}
