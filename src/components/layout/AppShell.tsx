import { Link, Outlet, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { Logo } from '@/components/shared/Logo'
import { useAuthStore } from '@/features/auth/authStore'
import { signOut } from '@/features/auth/authApi'
import { roleHome } from '@/features/auth/roleHome'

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
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10"><Outlet /></main>
    </div>
  )
}
