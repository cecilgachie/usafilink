import { NavLink } from 'react-router-dom'
import { CalendarClock, LayoutDashboard, Percent, ShieldCheck, Users, type LucideIcon } from 'lucide-react'
import { Logo } from '@/components/shared/Logo'
import { useAdminStats } from '../hooks/useAdmin'

interface Item { to: string; label: string; icon: LucideIcon; end?: boolean; badge?: number }

export function AdminSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { data } = useAdminStats()
  const items: Item[] = [
    { to: '/app/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/app/admin/providers', label: 'Provider Verification', icon: ShieldCheck, badge: data?.providers.pending },
    { to: '/app/admin/bookings', label: 'Bookings', icon: CalendarClock },
    { to: '/app/admin/customers', label: 'Customers', icon: Users },
    { to: '/app/admin/services', label: 'Services & Pricing', icon: Percent },
  ]
  return (
    <nav aria-label="Admin" className="flex h-full flex-col bg-forest-900 text-ivory">
      <div className="px-5 py-6"><Logo tone="light" /><p className="mt-2 text-xs font-semibold uppercase tracking-wider text-gold-300">Admin</p></div>
      <ul className="flex-1 space-y-1 px-3 pb-6">
        {items.map(({ to, label, icon: Icon, end, badge }) => (
          <li key={to}>
            <NavLink to={to} end={end} onClick={onNavigate}
              className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${isActive ? 'bg-forest-700 text-ivory' : 'text-sage-300 hover:bg-forest-800 hover:text-ivory'}`}>
              <Icon className="size-4.5" aria-hidden />
              <span className="flex-1">{label}</span>
              {!!badge && <span className="rounded-full bg-gold-400 px-2 py-0.5 text-xs font-bold text-forest-900" aria-label={`${badge} waiting`}>{badge}</span>}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}