import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { Logo } from '@/components/shared/Logo'
import { useAuthStore } from '@/features/auth/authStore'
import { signOut } from '@/features/auth/authApi'
import { roleHome } from '@/features/auth/roleHome'

const CUSTOMER_LINKS = [
  { label: 'Home', to: '/app/customer', end: true },
  { label: 'Find helpers', to: '/app/customer/services/all', end: false },
  { label: 'My bookings', to: '/app/customer/bookings', end: false },
  { label: 'My Circle', to: '/app/customer/circle', end: false },
  { label: 'Preferences', to: '/app/customer/preferences', end: false },
]

export function AppShell() {
  const profile = useAuthStore((s) => s.profile)
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-ivory-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link to={profile ? roleHome[profile.role] : '/'}><Logo /></Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-sage-700 sm:inline">{profile?.full_name}</span>
            <button onClick={handleSignOut} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-sage-100">
              <LogOut className="size-4" aria-hidden /> Sign out
            </button>
          </div>
        </div>
        {profile?.role === 'customer' && (
          <nav aria-label="Customer" className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-5 pb-2 text-sm font-medium">
            {CUSTOMER_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 ${isActive ? 'bg-sage-100 font-semibold' : 'hover:bg-sage-100'}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10"><Outlet /></main>
    </div>
  )
}