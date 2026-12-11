import { useState } from 'react'
import { useMarket } from '@/hooks/useMarket'
import { BookingCard } from '../components/BookingCard'
import { SampleBanner } from '../components/SampleBanner'
import { useSampleBookings } from '../data/sampleBookingsStore'

const empty = (text: string) => <p className="rounded-xl border border-dashed border-sage-300 p-8 text-center text-sage-700">{text}</p>

/** view="requests" shows new offers; view="bookings" shows accepted and past jobs. Sample data for now. */
export default function ProviderBookings({ view }: { view: 'requests' | 'bookings' }) {
  const { bookings, setStatus, remove } = useSampleBookings()
  const { data: market } = useMarket()
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')
  const locale = market?.default_locale

  if (view === 'requests') {
    const requests = bookings.filter((b) => b.status === 'ASSIGNED')
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Booking Requests</h1>
        <SampleBanner />
        {requests.length === 0 ? empty('No new requests right now.') : (
          <div className="grid gap-4 md:grid-cols-2">
            {requests.map((b) => <BookingCard key={b.id} booking={b} locale={locale} onAccept={() => setStatus(b.id, 'CONFIRMED')} onDecline={() => remove(b.id)} />)}
          </div>
        )}
      </div>
    )
  }

  const upcoming = bookings.filter((b) => ['ACCEPTED', 'CONFIRMED', 'IN_PROGRESS'].includes(b.status))
  const past = bookings.filter((b) => b.status === 'COMPLETED' || b.status === 'CANCELLED')
  const list = tab === 'upcoming' ? upcoming : past

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">My Bookings</h1>
      <SampleBanner />
      <div role="tablist" aria-label="Bookings" className="flex gap-2">
        {(['upcoming', 'past'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`min-h-11 rounded-full px-5 text-sm font-semibold capitalize ${tab === t ? 'bg-forest-900 text-ivory' : 'bg-white hover:bg-sage-100'}`}>{t} ({(t === 'upcoming' ? upcoming : past).length})</button>
        ))}
      </div>
      {list.length === 0 ? empty(tab === 'upcoming' ? 'No upcoming bookings.' : 'No past bookings yet.') : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((b) => (
            <BookingCard key={b.id} booking={b} locale={locale}
              onStart={b.status === 'CONFIRMED' || b.status === 'ACCEPTED' ? () => setStatus(b.id, 'IN_PROGRESS') : undefined}
              onComplete={b.status === 'IN_PROGRESS' ? () => setStatus(b.id, 'COMPLETED') : undefined} />
          ))}
        </div>
      )}
    </div>
  )
}