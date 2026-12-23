import { Link } from 'react-router-dom'
import { formatMoney } from '@/utils/money'
import type { Booking } from '../types'
import { whenShort } from '../utils'
import { BookingStatusBadge } from './BookingStatusBadge'

export function BookingRow({ booking: b }: { booking: Booking }) {
  return (
    <li>
      <Link
        to={`/app/customer/bookings/${b.id}`}
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ivory-200 bg-white p-4 transition-shadow hover:shadow-md"
      >
        <div className="min-w-0">
          <p className="font-bold">{b.categoryName} with {b.providerName}</p>
          <p className="text-sm text-sage-700">{whenShort(b.scheduledAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-semibold">{formatMoney(b.totalMinor, b.currencyCode)}</span>
          <BookingStatusBadge status={b.status} />
        </div>
      </Link>
    </li>
  )
}