import { Link } from 'react-router-dom'
import { CheckCircle2, Circle, Clock, MapPin, Percent, Wrench } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { useAuthStore } from '@/features/auth/authStore'
import { bpsToPercent } from '@/utils/commission'
import { useMarket } from '@/hooks/useMarket'
import { useApplication, useCommissionRate } from '../hooks/useProvider'
import { StatCard } from '../components/StatCard'
import { BookingCard } from '../components/BookingCard'
import { SampleBanner } from '../components/SampleBanner'
import { useSampleBookings } from '../data/sampleBookingsStore'

const link = 'inline-flex min-h-11 items-center rounded-lg bg-forest-900 px-5 text-sm font-semibold text-ivory hover:bg-forest-800'

export default function ProviderDashboard() {
  const name = useAuthStore((s) => s.profile?.full_name)
  const { data: app, isLoading, isError } = useApplication()
  const { data: rate } = useCommissionRate()
  const { data: market } = useMarket()
  const upcoming = useSampleBookings((s) => s.bookings).filter((b) => b.status === 'CONFIRMED' || b.status === 'ASSIGNED').slice(0, 2)

  if (isLoading) return <p className="text-sage-700">Loading your dashboard…</p>
  if (isError || !app) return <p role="alert" className="text-danger">We could not load your dashboard. Check your connection and refresh.</p>

  const done = app.steps.filter((s) => s.done).length
  const weeklyHours = app.availability.reduce((m, w) => m + (w.endMinute - w.startMinute), 0) / 60

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Welcome, {name?.split(' ')[0] || 'there'}</h1>

      <Card>
        {(app.status === 'draft' || app.status === 'rejected') && (
          <>
            <h2 className="text-xl font-bold">{app.status === 'rejected' ? 'Your application needs changes' : 'Finish your application'}</h2>
            {app.status === 'rejected' && app.reviewNote && <p className="mt-2 rounded-lg bg-danger/10 px-4 py-3 text-sm">{app.reviewNote}</p>}
            <p className="mt-2 text-sage-700">{done} of {app.steps.length} steps complete. Once you submit, our team reviews your application before you can receive bookings.</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {app.steps.map((s) => (
                <li key={s.key} className="flex items-center gap-2 text-sm">
                  {s.done ? <CheckCircle2 className="size-4 text-sage-500" aria-hidden /> : <Circle className="size-4 text-sage-300" aria-hidden />}
                  <span className={s.done ? '' : 'font-medium'}>{s.label}</span>
                </li>
              ))}
            </ul>
            <Link to="/app/provider/onboarding" className={`${link} mt-5`}>{done === 0 ? 'Start setup' : 'Continue setup'}</Link>
          </>
        )}
        {app.status === 'pending' && (<><h2 className="text-xl font-bold">Your application is under review</h2><p className="mt-2 text-sage-700">Our team is checking your details and documents. We will let you know the outcome. You can still update your services and availability meanwhile.</p></>)}
        {app.status === 'approved' && (<><h2 className="text-xl font-bold">You are verified</h2><p className="mt-2 text-sage-700">Customers can find and book you. Keep your services and availability up to date.</p></>)}
        {app.status === 'suspended' && (<><h2 className="text-xl font-bold">Your account is suspended</h2>{app.reviewNote && <p className="mt-2 rounded-lg bg-danger/10 px-4 py-3 text-sm">{app.reviewNote}</p>}<p className="mt-2 text-sage-700">Contact support to find out how to restore access.</p></>)}
      </Card>

      <section aria-label="Your setup" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Wrench} label="Services offered" value={String(app.services.filter((s) => s.isActive).length)} />
        <StatCard icon={MapPin} label="Areas covered" value={String(app.zoneIds.length)} />
        <StatCard icon={Clock} label="Hours available each week" value={String(Math.round(weeklyHours * 10) / 10)} />
        <StatCard icon={Percent} label="Platform commission" value={rate?.rateBps != null ? bpsToPercent(rate.rateBps) : '—'} hint="Taken from completed bookings" />
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">Upcoming bookings</h2>
          <Link to="/app/provider/bookings" className="text-sm font-medium underline underline-offset-4">See all</Link>
        </div>
        <SampleBanner />
        <div className="grid gap-4 md:grid-cols-2">
          {upcoming.map((b) => <BookingCard key={b.id} booking={b} locale={market?.default_locale} />)}
        </div>
      </section>
    </div>
  )
}