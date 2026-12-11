/** SAMPLE DATA ONLY. Replaced by the real bookings API in Sprint 4. */
export type SampleStatus = 'REQUESTED' | 'ASSIGNED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED'

export interface SampleAdminBooking {
  id: string; service: string; customer: string; provider: string; startsAt: string
  amountMinor: number; currencyCode: string; status: SampleStatus
}

const at = (d: number, h: number) => { const x = new Date(); x.setDate(x.getDate() + d); x.setHours(h, 0, 0, 0); return x.toISOString() }

export const sampleAdminBookings: SampleAdminBooking[] = [
  { id: 'S-2001', service: 'House cleaning', customer: 'Mercy W.', provider: 'Wanjiru C.', startsAt: at(1, 9), amountMinor: 150000, currencyCode: 'KES', status: 'ASSIGNED' },
  { id: 'S-2002', service: 'Laundry', customer: 'Brian O.', provider: 'Peter K.', startsAt: at(1, 14), amountMinor: 80000, currencyCode: 'KES', status: 'CONFIRMED' },
  { id: 'S-2003', service: 'Deep cleaning', customer: 'Faith N.', provider: 'Wanjiru C.', startsAt: at(0, 8), amountMinor: 350000, currencyCode: 'KES', status: 'IN_PROGRESS' },
  { id: 'S-2004', service: 'Ironing', customer: 'Daniel M.', provider: 'Grace A.', startsAt: at(-2, 10), amountMinor: 60000, currencyCode: 'KES', status: 'COMPLETED' },
  { id: 'S-2005', service: 'Laundry', customer: 'Joyce T.', provider: 'Peter K.', startsAt: at(-3, 11), amountMinor: 90000, currencyCode: 'KES', status: 'DISPUTED' },
  { id: 'S-2006', service: 'Kitchen assistance', customer: 'Lucy S.', provider: 'Grace A.', startsAt: at(-5, 16), amountMinor: 120000, currencyCode: 'KES', status: 'CANCELLED' },
]