import { forwardRef } from 'react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { motion } from 'motion/react'
import { Link, type LinkProps } from 'react-router-dom'
import type { VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { buttonStyles } from './buttonStyles'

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

export interface LinkButtonProps extends LinkProps, VariantProps<typeof buttonStyles> {
  children: ReactNode
  className?: string
}

/**
 * Button has no asChild/Slot polymorphism (kept deliberately simple - see
 * its own comment on why {...props} can't just take arbitrary element
 * props). A CTA that navigates instead of handling onClick is common
 * enough (landing hero, EmptyState actions, nav links) to earn its own
 * small component rather than reaching for Radix Slot for one case.
 */
export function LinkButton({
  className,
  variant,
  size,
  children,
  ...props
}: LinkButtonProps) {
  return (
    <Link className={cn(buttonStyles({ variant, size }), className)} {...props}>
      {children}
    </Link>
  )
}
