import { Link } from 'react-router-dom'
import { ArrowRight, Info } from 'lucide-react'
import { useAuthStore } from '@/features/auth/authStore'
import { useCategories } from '@/hooks/useCategories'
import { FALLBACK_SERVICES, serviceMeta } from '@/features/services/serviceMeta'
import { useMyBookings } from './hooks/useBookings'
import { BookingRow } from './components/BookingRow'
import { isActive } from './utils'

export default function CustomerHomePage() {
  const name = useAuthStore((s) => s.profile?.full_name)
  const { data } = useCategories()
  const services = data && data.length > 0 ? data : FALLBACK_SERVICES
  const bookings = useMyBookings()

  const upcoming = (bookings.data ?? [])
    .filter((b) => isActive(b.status))
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))
    .slice(0, 3)

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Hello, {name?.split(' ')[0] || 'there'}</h1>
        <p className="mt-2 text-sage-700">What do you need help with?</p>
      </div>

      <div className="flex gap-3 rounded-lg border border-gold-400/50 bg-gold-300/20 p-4 text-sm">
        <Info className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden />
        <p>Bookings are saved on this device only while we finish payments. Payment with M-Pesa is coming soon.</p>
      </div>

      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-xl font-bold">Your upcoming bookings</h2>
          <Link to="/app/customer/bookings" className="text-sm font-semibold underline">See all</Link>
        </div>
        {bookings.isPending ? (
          <p className="text-sage-700" aria-busy="true">Loading…</p>
        ) : upcoming.length === 0 ? (
          <p className="text-sage-700">Nothing booked yet. Pick a service below to find a helper.</p>
        ) : (
          <ul className="space-y-3">{upcoming.map((b) => <BookingRow key={b.id} booking={b} />)}</ul>
        )}
      </div>

      <div className="space-y-3">
        <h2 className="text-xl font-bold">Book a service</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => {
            const { icon: Icon, blurb } = serviceMeta(s.slug)
            return (
              <li key={s.id}>
                <Link
                  to={`/app/customer/services/${s.slug}`}
                  className="block h-full rounded-xl border border-ivory-200 bg-white p-5 transition-shadow hover:shadow-md"
                >
                  <span className="grid size-11 place-items-center rounded-lg bg-sage-100"><Icon className="size-5" aria-hidden /></span>
                  <h3 className="mt-4 text-lg font-bold">{s.name}</h3>
                  {blurb && <p className="mt-1 text-sm text-sage-700">{blurb}</p>}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>

      <Link to="/app/customer/services/all" className="inline-flex min-h-11 items-center gap-2 font-semibold underline">
        Browse all helpers <ArrowRight className="size-4" aria-hidden />
      </Link>
    </section>
  )
}