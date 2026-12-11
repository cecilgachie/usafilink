import { CalendarClock, MapPin } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { formatMoney } from '@/utils/money'
import type { BookingStatus, SampleBooking } from '../data/mockBookings'

const STATUS: Record<BookingStatus, { label: string; cls: string }> = {
  REQUESTED:   { label: 'Requested',   cls: 'bg-ivory-200' },
  ASSIGNED:    { label: 'New request', cls: 'bg-gold-300/50' },
  ACCEPTED:    { label: 'Accepted',    cls: 'bg-sage-100 text-sage-700' },
  CONFIRMED:   { label: 'Confirmed',   cls: 'bg-sage-100 text-sage-700' },
  IN_PROGRESS: { label: 'In progress', cls: 'bg-sage-100 text-sage-700' },
  COMPLETED:   { label: 'Completed',   cls: 'bg-forest-900 text-ivory' },
  CANCELLED:   { label: 'Cancelled',   cls: 'bg-ivory-200 text-sage-700' },
}

interface Props {
  booking: SampleBooking
  locale?: string
  onAccept?: () => void
  onDecline?: () => void
  onStart?: () => void
  onComplete?: () => void
}

export function BookingCard({ booking: b, locale = 'en-KE', onAccept, onDecline, onStart, onComplete }: Props) {
  const when = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(b.startsAt))
  const s = STATUS[b.status]
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">{b.service}</h3>
          <p className="text-sm text-sage-700">for {b.customerFirstName}</p>
        </div>
        <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${s.cls}`}>{s.label}</span>
      </div>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex items-center gap-2"><CalendarClock className="size-4 text-sage-500" aria-hidden /><dt className="sr-only">When</dt><dd>{when}</dd></div>
        <div className="flex items-center gap-2"><MapPin className="size-4 text-sage-500" aria-hidden /><dt className="sr-only">Where</dt><dd>{b.zone}</dd></div>
      </dl>
      {b.note && <p className="mt-3 rounded-lg bg-ivory px-3 py-2 text-sm text-sage-700">{b.note}</p>}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ivory-200 pt-4">
        <p className="font-semibold">{formatMoney(b.amountMinor, b.currencyCode, locale)}</p>
        <div className="flex gap-2">
          {onDecline && <Button variant="ghost" onClick={onDecline}>Decline</Button>}
          {onAccept && <Button onClick={onAccept}>Accept</Button>}
          {onStart && <Button onClick={onStart}>Start job</Button>}
          {onComplete && <Button variant="accent" onClick={onComplete}>Mark done</Button>}
        </div>
      </div>
    </Card>
  )
}