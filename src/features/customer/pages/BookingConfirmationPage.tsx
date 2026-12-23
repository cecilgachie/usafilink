import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, Info } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { formatMoney } from '@/utils/money'
import { useBooking } from '../hooks/useBookings'
import { BOOKING_STATUS_LABEL, PRICE_UNIT_LABEL, WORK_LOCATION_LABEL } from '../types'

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-KE', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Africa/Nairobi' })

// Route: /app/customer/bookings/:id/confirmed
export default function BookingConfirmationPage() {
  const { id } = useParams()
  const { data: b, isPending, isError } = useBooking(id)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (b) heading.current?.focus() // move screen-reader users to the confirmation
  }, [b])

  if (isPending) return <p className="text-sage-700" aria-busy="true">Loading…</p>

  if (isError || !b) {
    return (
      <section className="space-y-4">
        <h1 className="text-3xl font-bold">We could not find that booking</h1>
        <Link to="/app/customer" className="font-semibold underline">Back to services</Link>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-1 size-8 shrink-0 text-sage-500" aria-hidden />
        <div>
          <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold outline-none">Request sent</h1>
          <p className="mt-1 text-sage-700">{b.providerName} will confirm your booking.</p>
        </div>
      </div>

      <Card className="space-y-4">
        <h2 className="text-xl font-bold">{b.categoryName}</h2>
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-sage-700">Helper</dt><dd className="text-right font-medium">{b.providerName}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-sage-700">When</dt><dd className="text-right font-medium">{when(b.scheduledAt)}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-sage-700">Where</dt><dd className="text-right font-medium">{b.address ?? WORK_LOCATION_LABEL[b.workLocation]}</dd></div>
          {b.pricingUnit !== 'fixed' && (
            <div className="flex justify-between gap-4"><dt className="text-sage-700">Quantity</dt><dd className="text-right font-medium">{b.quantity} ({formatMoney(b.unitPriceMinor, b.currencyCode)} {PRICE_UNIT_LABEL[b.pricingUnit]})</dd></div>
          )}
          {b.notes && <div className="flex justify-between gap-4"><dt className="text-sage-700">Notes</dt><dd className="text-right font-medium">{b.notes}</dd></div>}
          <div className="flex justify-between gap-4"><dt className="text-sage-700">Status</dt><dd className="text-right font-medium">{BOOKING_STATUS_LABEL[b.status]}</dd></div>
          <div className="flex justify-between gap-4 border-t border-ivory-200 pt-3 text-base font-bold"><dt>Total</dt><dd>{formatMoney(b.totalMinor, b.currencyCode)}</dd></div>
        </dl>
      </Card>

      <Card className="text-center">
        <p className="text-sm text-sage-700">Your job code</p>
        <p className="mt-1 text-4xl font-bold tracking-[0.3em]" aria-label={`Job code ${b.jobCode.split('').join(' ')}`}>{b.jobCode}</p>
        <p className="mt-2 text-sm text-sage-700">Give this code to {b.providerName} when the job starts.</p>
      </Card>

      <div className="flex gap-3 rounded-lg border border-gold-400/50 bg-gold-300/20 p-4 text-sm">
        <Info className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden />
        <p>Sample booking: it is saved on this device only, and payment with M-Pesa is coming soon.</p>
      </div>

      <div className="flex flex-wrap gap-6">
        <Link to={`/app/customer/bookings/${b.id}`} className="inline-block font-semibold underline">View this booking</Link>
        <Link to="/app/customer" className="inline-block font-semibold underline">Book another service</Link>
      </div>
    </section>
  )
}