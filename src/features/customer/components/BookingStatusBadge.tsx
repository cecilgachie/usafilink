import { BOOKING_STATUS_LABEL, type BookingStatus } from '../types'

const STYLE: Record<BookingStatus, string> = {
  REQUESTED: 'bg-gold-300/30 text-gold-600',
  MATCHING: 'bg-gold-300/30 text-gold-600',
  ASSIGNED: 'bg-gold-300/30 text-gold-600',
  ACCEPTED: 'bg-sage-100 text-sage-700',
  CONFIRMED: 'bg-sage-100 text-sage-700',
  IN_PROGRESS: 'bg-forest-900 text-ivory',
  COMPLETED: 'bg-sage-100 text-sage-700',
  CANCELLED: 'bg-ivory-200 text-sage-700',
  DISPUTED: 'bg-danger/10 text-danger',
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STYLE[status]}`}>{BOOKING_STATUS_LABEL[status]}</span>
}