import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Menu, X } from 'lucide-react'
import { AdminSidebar } from '@/features/admin/components/AdminSidebar'
import { useAuthStore } from '@/features/auth/authStore'
import { signOut } from '@/features/auth/authApi'

export function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const name = useAuthStore((s) => s.profile?.full_name)

  useEffect(() => setMenuOpen(false), [pathname])
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="hidden lg:block"><div className="sticky top-0 h-screen"><AdminSidebar /></div></aside>

      {menuOpen && (
        <div className="fixed inset-0 z-30 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="absolute inset-0 bg-forest-950/60" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
          <div className="relative h-full w-72 max-w-[85%]">
            <AdminSidebar onNavigate={() => setMenuOpen(false)} />
            <button onClick={() => setMenuOpen(false)} aria-label="Close menu" className="absolute right-3 top-4 grid size-10 place-items-center rounded-lg text-ivory hover:bg-forest-800"><X className="size-5" aria-hidden /></button>
          </div>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-ivory-200 bg-white px-4 sm:px-8">
          <button onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen} className="grid size-11 place-items-center rounded-lg hover:bg-sage-100 lg:hidden"><Menu className="size-5" aria-hidden /></button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-sage-700 sm:inline">{name}</span>
            <button onClick={async () => { await signOut(); navigate('/login', { replace: true }) }} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-sage-100">
              <LogOut className="size-4" aria-hidden /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>
        <main className="px-4 py-8 sm:px-8"><div className="mx-auto max-w-6xl"><Outlet /></div></main>
      </div>
    </div>
  )
}