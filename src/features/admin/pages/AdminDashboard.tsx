import { Link } from 'react-router-dom'
import { BadgeCheck, Hourglass, Layers, Users } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { StatCard } from '@/features/provider/components/StatCard'
import { STATUS_LABEL } from '@/features/provider/constants'
import type { ProviderStatus } from '@/features/provider/types'
import { useMarket } from '@/hooks/useMarket'
import { formatDate } from '@/utils/date'
import { useAdminStats, useApplications } from '../hooks/useAdmin'

const PIPELINE: ProviderStatus[] = ['draft', 'pending', 'approved', 'rejected', 'suspended']

export default function AdminDashboard() {
  const { data: stats, isLoading, isError } = useAdminStats()
  const { data: pending } = useApplications('pending', 1, 5)
  const { data: market } = useMarket()
  const locale = market?.default_locale

  if (isLoading) return <p className="text-sage-700">Loading…</p>
  if (isError || !stats) return <p role="alert" className="text-danger">We could not load the dashboard. Check your connection and refresh.</p>

  const providerTotal = PIPELINE.reduce((n, s) => n + stats.providers[s], 0)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Admin overview</h1>
        {market && <p className="mt-2 text-sage-700">{market.name} · {market.currency_code}</p>}
      </div>

      <section aria-label="Key numbers" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/app/admin/providers" className="rounded-xl focus-visible:outline-offset-4"><StatCard icon={Hourglass} label="Awaiting review" value={String(stats.providers.pending)} hint={stats.providers.pending > 0 ? 'Review applications' : 'Nothing waiting'} /></Link>
        <StatCard icon={BadgeCheck} label="Verified providers" value={String(stats.providers.approved)} />
        <Link to="/app/admin/customers" className="rounded-xl"><StatCard icon={Users} label="Customers" value={String(stats.users.customer)} /></Link>
        <Link to="/app/admin/services" className="rounded-xl"><StatCard icon={Layers} label="Active services" value={String(stats.activeCategories)} /></Link>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Needs your attention</h2>
            <Link to="/app/admin/providers" className="text-sm font-medium underline underline-offset-4">See all</Link>
          </div>
          {!pending || pending.data.length === 0 ? (
            <p className="mt-4 text-sage-700">No applications are waiting for review.</p>
          ) : (
            <ul className="mt-4 divide-y divide-ivory-200">
              {pending.data.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{a.displayName || a.fullName}</p>
                    <p className="text-sm text-sage-700">Submitted {formatDate(a.submittedAt, locale)}</p>
                  </div>
                  <Link to={`/app/admin/providers/${a.id}`} className="inline-flex min-h-11 items-center rounded-lg bg-forest-900 px-4 text-sm font-semibold text-ivory hover:bg-forest-800">Review</Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <h2 className="text-xl font-bold">Provider pipeline</h2>
          <ul className="mt-4 space-y-3">
            {PIPELINE.map((s) => (
              <li key={s}>
                <div className="flex justify-between text-sm"><span>{STATUS_LABEL[s]}</span><span className="font-semibold">{stats.providers[s]}</span></div>
                <div className="mt-1 h-2 rounded-full bg-ivory-200" aria-hidden>
                  <div className="h-2 rounded-full bg-sage-500" style={{ width: `${providerTotal ? (stats.providers[s] / providerTotal) * 100 : 0}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <h2 className="text-xl font-bold">Bookings and revenue</h2>
        <p className="mt-2 text-sage-700">Booking numbers, commission earned and disputes will appear here once bookings go live.</p>
      </Card>
    </div>
  )
}