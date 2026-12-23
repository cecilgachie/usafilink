import { Link, useParams } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { formatMoney } from '@/utils/money'
import { useProviderDetail } from '../hooks/useProviders'
import { Avatar, VerifiedBadge } from '../components/ProviderCard'
import { SaveToCircleButton } from '../components/SaveToCircleButton'
import { PRICE_UNIT_LABEL, WORK_LOCATION_LABEL, type WorkingWindow } from '../types'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const clock = (minute: number) =>
  `${String(Math.floor(minute / 60) % 24).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`

function hoursFor(windows: WorkingWindow[], weekday: number): string {
  const day = windows.filter((w) => w.weekday === weekday).sort((a, b) => a.startMinute - b.startMinute)
  return day.length ? day.map((w) => `${clock(w.startMinute)} to ${clock(w.endMinute)}`).join(', ') : 'Not working'
}

export default function ProviderDetailPage() {
  const { id } = useParams()
  const { data: p, isPending, isError } = useProviderDetail(id)

  if (isPending) return <p className="text-sage-700" aria-busy="true">Loading profile…</p>

  if (isError || !p) {
    return (
      <section className="space-y-4">
        <h1 className="text-3xl font-bold">We could not find this helper</h1>
        <p className="text-sage-700">She may no longer be listed.</p>
        <Link to="/app/customer/services/all" className="font-semibold underline">Browse helpers</Link>
      </section>
    )
  }

  return (
    <section className="space-y-8">
      <Link to="/app/customer/services/all" className="inline-flex items-center gap-1 text-sm text-sage-700 hover:underline">
        <ChevronLeft className="size-4" aria-hidden /> All helpers
      </Link>

      <Card className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <Avatar name={p.displayName} url={p.avatarUrl} className="size-20 text-2xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold">{p.displayName}</h1>
            <VerifiedBadge />
          </div>
          <p className="mt-1 text-sage-700">
            {p.zones.length > 0 && <>Serves {p.zones.map((z) => z.name).join(', ')}</>}
            {p.yearsExperience ? <> · {p.yearsExperience} years experience</> : null}
          </p>
          {p.worksToday && <p className="mt-2 text-sm font-semibold text-gold-600">Works today</p>}
        </div>
        <SaveToCircleButton provider={p} />
      </Card>

      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-8">
          {p.bio && (
            <div>
              <h2 className="text-xl font-bold">About</h2>
              <p className="mt-2 max-w-prose text-sage-700">{p.bio}</p>
            </div>
          )}

          <div>
            <h2 className="text-xl font-bold">Services and prices</h2>
            {p.services.length === 0 ? (
              <p className="mt-2 text-sage-700">She has not listed any services yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {p.services.map((s) => (
                  <li key={s.id}>
                    <Card className="flex flex-wrap items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-bold">{s.categoryName}</p>
                        <p className="text-sm text-sage-700">{WORK_LOCATION_LABEL[s.workLocation]}</p>
                        {s.description && <p className="mt-1 text-sm text-sage-700">{s.description}</p>}
                        <p className="mt-2 font-semibold">
                          {formatMoney(s.priceMinor, s.currencyCode)} {PRICE_UNIT_LABEL[s.pricingUnit]}
                        </p>
                      </div>
                      <Link
                        to={`/app/customer/book/${p.id}?service=${s.id}`}
                        aria-label={`Book ${s.categoryName.toLowerCase()} (${WORK_LOCATION_LABEL[s.workLocation].toLowerCase()})`}
                        className="inline-flex min-h-11 items-center justify-center rounded-lg bg-gold-400 px-5 text-sm font-semibold text-forest-900 transition-colors hover:bg-gold-300"
                      >
                        Book
                      </Link>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <aside>
          <Card>
            <h2 className="text-xl font-bold">Working hours</h2>
            <p className="mt-1 text-xs text-sage-700">Kenya time</p>
            <dl className="mt-3 space-y-2 text-sm">
              {DAYS.map((name, i) => (
                <div key={name} className="flex justify-between gap-3">
                  <dt className="font-medium">{name}</dt>
                  <dd className="text-right text-sage-700">{hoursFor(p.availability, i + 1)}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </aside>
      </div>
    </section>
  )
}