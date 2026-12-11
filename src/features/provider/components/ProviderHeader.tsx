import { useNavigate } from 'react-router-dom'
import { LogOut, Menu } from 'lucide-react'
import { useAuthStore } from '@/features/auth/authStore'
import { signOut } from '@/features/auth/authApi'
import { StatusBadge } from './StatusBadge'
import { useApplication } from '../hooks/useProvider'

export function ProviderHeader({ onOpenMenu, menuOpen }: { onOpenMenu: () => void; menuOpen: boolean }) {
  const name = useAuthStore((s) => s.profile?.full_name)
  const { data } = useApplication()
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-ivory-200 bg-white px-4 sm:px-8">
      <button onClick={onOpenMenu} aria-label="Open menu" aria-expanded={menuOpen} className="grid size-11 place-items-center rounded-lg hover:bg-sage-100 lg:hidden">
        <Menu className="size-5" aria-hidden />
      </button>
      <div className="hidden lg:block" />
      <div className="flex items-center gap-3">
        {data && <StatusBadge status={data.status} />}
        <span className="hidden text-sm text-sage-700 sm:inline">{name}</span>
        <button
          onClick={async () => { await signOut(); navigate('/login', { replace: true }) }}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-sage-100"
        >
          <LogOut className="size-4" aria-hidden /> <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  )
}