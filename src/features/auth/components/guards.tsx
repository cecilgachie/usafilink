import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '../authStore'
import { roleHome } from '../roleHome'
import type { UserRole } from '@/types'
import { FullPageSpinner } from '@/components/shared/FullPageSpinner'

/**
 * UI guards only improve navigation. They are NOT security:
 * real enforcement is Row Level Security in the database.
 */
export function RequireAuth() {
  const { session, profile, status } = useAuthStore()
  const location = useLocation()

  if (status === 'loading') return <FullPageSpinner />
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (profile?.is_suspended) return <Navigate to="/suspended" replace />
  return <Outlet />
}

export function RequireRole({ roles }: { roles: UserRole[] }) {
  const profile = useAuthStore((s) => s.profile)
  if (!profile) return <FullPageSpinner />
  if (!roles.includes(profile.role)) return <Navigate to={roleHome[profile.role]} replace />
  return <Outlet />
}

/** Keeps signed-in users out of login/register. */
export function GuestOnly() {
  const { session, profile, status } = useAuthStore()
  if (status === 'loading') return <FullPageSpinner />
  if (session && profile) return <Navigate to={roleHome[profile.role]} replace />
  return <Outlet />
}
