import type { Role } from '@/api/types'

const ROLE_HOME: Record<Role, string> = {
  CUSTOMER: '/customer',
  COMPANY: '/company',
  ADMIN: '/admin',
}

export function roleHome(role: Role): string {
  return ROLE_HOME[role]
}
