import { cva } from 'class-variance-authority'

// Split out of Button.tsx: a file exporting both a component and a plain
// value (this) breaks React Fast Refresh's assumptions, and LinkButton
// needs the same variant classes without importing Button as a component.
export const buttonStyles = cva(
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
