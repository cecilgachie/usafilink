import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { X } from 'lucide-react'
import { ProviderSidebar } from '@/features/provider/components/ProviderSidebar'
import { ProviderHeader } from '@/features/provider/components/ProviderHeader'
import { useApplication } from '@/features/provider/hooks/useProvider'

export function ProviderLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const { data } = useApplication()

  useEffect(() => setMenuOpen(false), [pathname])
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const needsSetup = data && (data.status === 'draft' || data.status === 'rejected') && !pathname.endsWith('/onboarding') && pathname !== '/app/provider'

  return (
    <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block"><div className="sticky top-0 h-screen"><ProviderSidebar /></div></aside>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-30 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="absolute inset-0 bg-forest-950/60" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
          <div className="relative h-full w-72 max-w-[85%]">
            <ProviderSidebar onNavigate={() => setMenuOpen(false)} />
            <button onClick={() => setMenuOpen(false)} aria-label="Close menu" className="absolute right-3 top-4 grid size-10 place-items-center rounded-lg text-ivory hover:bg-forest-800"><X className="size-5" aria-hidden /></button>
          </div>
        </div>
      )}

      <div className="min-w-0">
        <ProviderHeader onOpenMenu={() => setMenuOpen(true)} menuOpen={menuOpen} />
        {needsSetup && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-gold-300/40 px-4 py-3 text-sm sm:px-8">
            <p>{data.status === 'rejected' ? 'Your application needs changes before it can be approved.' : 'Finish your application to start receiving bookings.'}</p>
            <Link to="/app/provider/onboarding" className="font-semibold underline underline-offset-4">{data.status === 'rejected' ? 'Review feedback' : 'Continue setup'}</Link>
          </div>
        )}
        <main className="px-4 py-8 sm:px-8"><div className="mx-auto max-w-5xl"><Outlet /></div></main>
      </div>
    </div>
  )
}