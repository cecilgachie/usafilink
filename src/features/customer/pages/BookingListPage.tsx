import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useMyBookings } from '../hooks/useBookings'
import { BookingRow } from '../components/BookingRow'
import { isActive } from '../utils'

type Tab = 'all' | 'upcoming' | 'past'
const TABS: { id: Tab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
]

// Route: /app/customer/bookings
export default function BookingListPage() {
  const { data, isPending, isError, refetch } = useMyBookings()
  const [tab, setTab] = useState<Tab>('all')

  const list = (data ?? []).filter((b) => (tab === 'all' ? true : tab === 'upcoming' ? isActive(b.status) : !isActive(b.status)))

  return (
    <section className="space-y-6">
      <div>
        <Link to="/app/customer" className="inline-flex items-center gap-1 text-sm text-sage-700 hover:underline">
          <ChevronLeft className="size-4" aria-hidden /> Home
        </Link>
        <h1 className="mt-2 text-3xl font-bold">My bookings</h1>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter bookings">
        {TABS.map((t) => (
          <Button key={t.id} variant={tab === t.id ? 'primary' : 'ghost'} aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}
          </Button>
        ))}
      </div>

      <div aria-live="polite">
        {isPending && <p className="text-sage-700" aria-busy="true">Loading your bookings…</p>}

        {isError && (
          <Card role="alert" className="space-y-3">
            <p>We could not load your bookings.</p>
            <Button variant="ghost" onClick={() => void refetch()}>Try again</Button>
          </Card>
        )}

        {data && list.length === 0 && (
          <Card className="space-y-3 text-center">
            <p className="text-lg font-bold">{data.length === 0 ? 'No bookings yet' : 'Nothing here'}</p>
            <p className="text-sage-700">{data.length === 0 ? 'When you book a helper, it will appear here.' : 'Try another tab.'}</p>
            {data.length === 0 && <div><Link to="/app/customer/services/all" className="font-semibold underline">Find a helper</Link></div>}
          </Card>
        )}

        {list.length > 0 && <ul className="space-y-3">{list.map((b) => <BookingRow key={b.id} booking={b} />)}</ul>}
      </div>
    </section>
  )
}