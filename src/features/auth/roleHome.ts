import type { UserRole } from '@/types'

export const roleHome: Record<UserRole, string> = {
  customer: '/app/customer',
  provider: '/app/provider',
  admin: '/app/admin',
}
