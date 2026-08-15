import { forwardRef } from 'react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { motion } from 'motion/react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

const buttonStyles = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg font-medium ' +
    'transition-colors disabled:pointer-events-none disabled:opacity-50 ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-accent-ink hover:bg-accent-hover shadow-token-sm',
        secondary: 'bg-surface-alt text-text hover:bg-border border border-border',
        outline: 'border border-border-strong text-text hover:bg-surface-alt',
        ghost: 'text-text-muted hover:bg-surface-alt hover:text-text',
        danger: 'bg-danger text-white hover:opacity-90',
      },
      size: {
        sm: 'h-8 px-3 text-sm',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

// Motion's event handlers (onDrag, onAnimationStart, ...) have different
// signatures than the native DOM ones of the same name, so a plain
// `ButtonHTMLAttributes` object can't be spread onto `motion.button`
// as-is. Button never exposes drag/animation props itself (whileHover/
// whileTap/transition below are fixed, not caller-configurable), so the
// clean fix is just excluding that handful of colliding keys.
type NativeButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart' | 'onAnimationEnd'
>

export interface ButtonProps
  extends NativeButtonProps, VariantProps<typeof buttonStyles> {
  children: ReactNode
}

/**
 * The shared press/hover micro-interaction lives here so every button in
 * the app gets it once, instead of each screen re-implementing its own
 * `whileTap`. Reduced-motion users get the CSS-only variant styling with
 * no scale/spring at all, not just a faster one.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, children, ...props }, ref) => {
    const reducedMotion = usePrefersReducedMotion()

    if (reducedMotion) {
      return (
        <button
          ref={ref}
          className={cn(buttonStyles({ variant, size }), className)}
          {...props}
        >
          {children}
        </button>
      )
    }

    return (
      <motion.button
        ref={ref}
        className={cn(buttonStyles({ variant, size }), className)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.12 }}
        {...props}
      >
        {children}
      </motion.button>
    )
  },
)
Button.displayName = 'Button'
