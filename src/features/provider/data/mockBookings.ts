/**
 * SAMPLE DATA ONLY. Real bookings arrive with the booking engine (Sprint 4).
 * Every screen that shows these must say so.
 */
export type BookingStatus = 'REQUESTED' | 'ASSIGNED' | 'ACCEPTED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'

export interface SampleBooking {
  id: string
  service: string
  customerFirstName: string
  startsAt: string
  zone: string
  amountMinor: number
  currencyCode: string
  status: BookingStatus
  note?: string
}

const at = (daysFromNow: number, hour: number) => {
  const d = new Date()
  d.setDate(d.getDate() + daysFromNow)
  d.setHours(hour, 0, 0, 0)
  return d.toISOString()
}

export const sampleBookings: SampleBooking[] = [
  { id: 'S-1001', service: 'House cleaning', customerFirstName: 'Mercy', startsAt: at(1, 9), zone: 'Narok Town', amountMinor: 150000, currencyCode: 'KES', status: 'ASSIGNED', note: 'Two bedrooms and a kitchen.' },
  { id: 'S-1002', service: 'Laundry', customerFirstName: 'Brian', startsAt: at(1, 14), zone: 'Maasai Mara University area', amountMinor: 80000, currencyCode: 'KES', status: 'ASSIGNED', note: 'About 6 kg, wash and fold.' },
  { id: 'S-1003', service: 'Ironing', customerFirstName: 'Faith', startsAt: at(2, 10), zone: 'Narok Town', amountMinor: 60000, currencyCode: 'KES', status: 'CONFIRMED' },
  { id: 'S-1004', service: 'Deep cleaning', customerFirstName: 'Daniel', startsAt: at(-1, 8), zone: 'Narok Town', amountMinor: 350000, currencyCode: 'KES', status: 'COMPLETED' },
  { id: 'S-1005', service: 'Laundry', customerFirstName: 'Joyce', startsAt: at(-3, 11), zone: 'Maasai Mara University area', amountMinor: 90000, currencyCode: 'KES', status: 'COMPLETED' },
  { id: 'S-1006', service: 'House cleaning', customerFirstName: 'Peter', startsAt: at(-6, 9), zone: 'Narok Town', amountMinor: 150000, currencyCode: 'KES', status: 'COMPLETED' },
  { id: 'S-1007', service: 'Ironing', customerFirstName: 'Lucy', startsAt: at(-8, 15), zone: 'Narok Town', amountMinor: 50000, currencyCode: 'KES', status: 'CANCELLED' },
]