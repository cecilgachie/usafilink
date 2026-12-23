import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, Info } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { formatMoney } from '@/utils/money'
import { useBooking, useCancelBooking, useCompleteBooking, useDisputeBooking } from '../hooks/useBookings'
import { BookingStatusBadge } from '../components/BookingStatusBadge'
import { CUSTOMER_CAN_CANCEL, CUSTOMER_CAN_COMPLETE, CUSTOMER_CAN_DISPUTE, PRICE_UNIT_LABEL, WORK_LOCATION_LABEL } from '../types'
import { isActive, when } from '../utils'

type Mode = 'cancel' | 'dispute' | null

// Route: /app/customer/bookings/:id
export default function BookingDetailPage() {
  const { id } = useParams()
  const { data: b, isPending, isError } = useBooking(id)
  const cancel = useCancelBooking()
  const complete = useCompleteBooking()
  const dispute = useDisputeBooking()
  const [mode, setMode] = useState<Mode>(null)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')

  if (isPending) return <p className="text-sage-700" aria-busy="true">Loading…</p>

  if (isError || !b) {
    return (
      <section className="space-y-4">
        <h1 className="text-3xl font-bold">We could not find that booking</h1>
        <Link to="/app/customer/bookings" className="font-semibold underline">Back to my bookings</Link>
      </section>
    )
  }

  const canCancel = CUSTOMER_CAN_CANCEL.includes(b.status)
  const canComplete = CUSTOMER_CAN_COMPLETE.includes(b.status)
  const canDispute = CUSTOMER_CAN_DISPUTE.includes(b.status)
  const canRebook = b.status === 'COMPLETED' || b.status === 'CANCELLED'
  const busy = cancel.isPending || complete.isPending || dispute.isPending
  const actionError = cancel.error ?? complete.error ?? dispute.error

  const close = () => {
    setMode(null)
    setReason('')
    setReasonError('')
  }

  const submitReason = () => {
    const text = reason.trim()
    if (!text) return setReasonError('Tell us the reason.')
    if (text.length > 300) return setReasonError('Keep it under 300 characters.')
    setReasonError('')
    if (mode === 'cancel') cancel.mutate({ id: b.id, reason: text }, { onSuccess: close })
    if (mode === 'dispute') dispute.mutate({ id: b.id, reason: text }, { onSuccess: close })
  }

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link to="/app/customer/bookings" className="inline-flex items-center gap-1 text-sm text-sage-700 hover:underline">
          <ChevronLeft className="size-4" aria-hidden /> My bookings
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold">{b.categoryName}</h1>
          <BookingStatusBadge status={b.status} />
        </div>
        <p className="mt-1 text-sage-700">with {b.providerName}</p>
      </div>

      <Card className="space-y-3">
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-sage-700">When</dt><dd className="text-right font-medium">{when(b.scheduledAt)}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-sage-700">Where</dt><dd className="text-right font-medium">{b.address ?? WORK_LOCATION_LABEL[b.workLocation]}</dd></div>
          {b.pricingUnit !== 'fixed' && (
            <div className="flex justify-between gap-4">
              <dt className="text-sage-700">Quantity</dt>
              <dd className="text-right font-medium">{b.quantity} ({formatMoney(b.unitPriceMinor, b.currencyCode)} {PRICE_UNIT_LABEL[b.pricingUnit]})</dd>
            </div>
          )}
          {b.notes && <div className="flex justify-between gap-4"><dt className="text-sage-700">Notes</dt><dd className="text-right font-medium">{b.notes}</dd></div>}
          {b.statusReason && (
            <div className="flex justify-between gap-4"><dt className="text-sage-700">Reason</dt><dd className="text-right font-medium">{b.statusReason}</dd></div>
          )}
          <div className="flex justify-between gap-4 border-t border-ivory-200 pt-3 text-base font-bold"><dt>Total</dt><dd>{formatMoney(b.totalMinor, b.currencyCode)}</dd></div>
        </dl>
      </Card>

      {canRebook && (
        <Link
          to={`/app/customer/book/${b.providerId}${b.serviceId ? `?service=${b.serviceId}` : ''}`}
          state={{ rebook: { quantity: b.quantity, address: b.address ?? undefined, notes: b.notes ?? undefined } }}
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-gold-400 px-5 text-sm font-semibold text-forest-900 transition-colors hover:bg-gold-300"
        >
          Book again
        </Link>
      )}

      {isActive(b.status) && (
        <Card className="text-center">
          <p className="text-sm text-sage-700">Your job code</p>
          <p className="mt-1 text-4xl font-bold tracking-[0.3em]" aria-label={`Job code ${b.jobCode.split('').join(' ')}`}>{b.jobCode}</p>
          <p className="mt-2 text-sm text-sage-700">Give this code to {b.providerName} when the job starts.</p>
        </Card>
      )}

      {(canCancel || canComplete || canDispute) && (
        <Card className="space-y-4">
          <h2 className="text-xl font-bold">What would you like to do?</h2>

          {mode === null && (
            <div className="flex flex-wrap gap-3">
              {canComplete && <Button variant="accent" loading={complete.isPending} onClick={() => complete.mutate(b.id)}>Mark job complete</Button>}
              {canDispute && <Button variant="ghost" disabled={busy} onClick={() => setMode('dispute')}>Report a problem</Button>}
              {canCancel && <Button variant="ghost" disabled={busy} onClick={() => setMode('cancel')}>Cancel booking</Button>}
            </div>
          )}

          {mode !== null && (
            <div className="space-y-3">
              <label htmlFor="booking-reason" className="block text-sm font-medium">
                {mode === 'cancel' ? 'Why are you cancelling?' : 'What went wrong?'}
              </label>
              <textarea
                id="booking-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)}
                aria-invalid={!!reasonError} aria-describedby={reasonError ? 'booking-reason-error' : undefined}
                className={`min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-base outline-none focus:border-sage-500 ${reasonError ? 'border-danger' : 'border-sage-300'}`}
              />
              {reasonError && <p id="booking-reason-error" className="text-sm text-danger">{reasonError}</p>}
              <div className="flex flex-wrap gap-3">
                <Button variant="primary" loading={busy} onClick={submitReason}>{mode === 'cancel' ? 'Confirm cancellation' : 'Send report'}</Button>
                <Button variant="ghost" disabled={busy} onClick={close}>Go back</Button>
              </div>
            </div>
          )}

          {actionError && <p role="alert" className="text-sm text-danger">{actionError.message}</p>}
        </Card>
      )}

      {import.meta.env.DEV && (
        <div className="flex gap-3 rounded-lg border border-gold-400/50 bg-gold-300/20 p-4 text-sm">
          <Info className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden />
          <div className="min-w-0">
            <p>Sample mode. There is no helper app behind this booking, so act as the helper in the browser console (F12):</p>
            <code className="mt-2 block break-all rounded bg-white p-2 text-xs">__usafilinkBookings.set("{b.id}", "IN_PROGRESS")</code>
            <p className="mt-2">The page reloads. Statuses to try: ACCEPTED, IN_PROGRESS, COMPLETED.</p>
          </div>
        </div>
      )}
    </section>
  )
}