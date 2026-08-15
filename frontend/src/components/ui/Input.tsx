import { forwardRef, useId } from 'react'
import type { InputHTMLAttributes } from 'react'
import * as LabelPrimitive from '@radix-ui/react-label'
import { cn } from '@/lib/utils'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  /** Field-level error text - shown below the input, wired to
   *  aria-invalid/aria-describedby so screen readers announce it. */
  error?: string
  hint?: string
}

/**
 * Ref-forwarding is load-bearing here, not decorative: react-hook-form's
 * `register()` attaches its ref through exactly this path, and the field
 * errors it (or a server-side ProblemDetail.fieldErrors response) surface
 * through the same `error` prop either way - one component, one visual
 * language for "this field is wrong," regardless of where the rejection
 * came from.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const generatedId = useId()
    const inputId = id ?? generatedId
    const errorId = `${inputId}-error`
    const hintId = `${inputId}-hint`

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <LabelPrimitive.Root
            htmlFor={inputId}
            className="text-sm font-medium text-text"
          >
            {label}
          </LabelPrimitive.Root>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          className={cn(
            'h-10 rounded-lg border border-border-strong bg-surface px-3 text-sm text-text',
            'placeholder:text-text-faint',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error && 'border-danger focus-visible:outline-danger',
            className,
          )}
          {...props}
        />
        {error ? (
          <p id={errorId} role="alert" className="text-xs text-danger">
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="text-xs text-text-muted">
            {hint}
          </p>
        ) : null}
      </div>
    )
  },
)
Input.displayName = 'Input'
