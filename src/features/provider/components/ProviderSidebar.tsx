import { NavLink } from 'react-router-dom'
import { Bell, CalendarClock, ClipboardList, Clock, LayoutDashboard, Settings, Star, UserRound, Wallet, Wrench, type LucideIcon } from 'lucide-react'
import { Logo } from '@/components/shared/Logo'

interface Item { to: string; label: string; icon: LucideIcon; end?: boolean }

export const PROVIDER_NAV: Item[] = [
  { to: '/app/provider', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/provider/profile', label: 'My Profile', icon: UserRound },
  { to: '/app/provider/services', label: 'My Services', icon: Wrench },
  { to: '/app/provider/availability', label: 'Availability', icon: Clock },
  { to: '/app/provider/requests', label: 'Booking Requests', icon: ClipboardList },
  { to: '/app/provider/bookings', label: 'My Bookings', icon: CalendarClock },
  { to: '/app/provider/earnings', label: 'Earnings', icon: Wallet },
  { to: '/app/provider/reviews', label: 'Reviews', icon: Star },
  { to: '/app/provider/notifications', label: 'Notifications', icon: Bell },
  { to: '/app/provider/settings', label: 'Settings', icon: Settings },
]

export function ProviderSidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Provider" className="flex h-full flex-col bg-forest-900 text-ivory">
      <div className="px-5 py-6"><Logo tone="light" /></div>
      <ul className="flex-1 space-y-1 overflow-y-auto px-3 pb-6">
        {PROVIDER_NAV.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${isActive ? 'bg-forest-700 text-ivory' : 'text-sage-300 hover:bg-forest-800 hover:text-ivory'}`
              }
            >
              <Icon className="size-4.5" aria-hidden />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}