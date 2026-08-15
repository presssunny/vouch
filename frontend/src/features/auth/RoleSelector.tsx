import type { Role } from '@/api/types'
import { cn } from '@/lib/utils'

const OPTIONS: { role: Role; label: string }[] = [
  { role: 'CUSTOMER', label: 'Customer' },
  { role: 'COMPANY', label: 'Company' },
  { role: 'ADMIN', label: 'Admin' },
]

interface RoleSelectorProps {
  value: Role
  onChange: (role: Role) => void
}

/**
 * The backend's /api/auth/login has no way to infer role from an email
 * address - it takes a legacy 0/1/2 discriminator (see LOGIN_TYPE in
 * api/types.ts), so the form has to ask. Segmented control, not a <select>
 * - three options is exactly the case a toggle group reads faster than a
 * dropdown.
 */
export function RoleSelector({ value, onChange }: RoleSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Account type"
      className="grid grid-cols-3 gap-1 rounded-lg bg-surface-alt p-1"
    >
      {OPTIONS.map((option) => (
        <button
          key={option.role}
          type="button"
          role="radio"
          aria-checked={value === option.role}
          onClick={() => onChange(option.role)}
          className={cn(
            'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
            value === option.role
              ? 'bg-surface text-text shadow-token-sm'
              : 'text-text-muted hover:text-text',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
