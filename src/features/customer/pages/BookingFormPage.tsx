import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ChevronLeft, Info } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Select } from '@/components/ui/Select'
import { formatMoney } from '@/utils/money'
import { useProviderDetail } from '../hooks/useProviders'
import { useCreateBooking } from '../hooks/useBookings'
import { usePreferences } from '../hooks/usePreferences'
import { PRICE_UNIT_LABEL, WORK_LOCATION_LABEL, type PriceUnit } from '../types'

// Same look as your Select component, for the plain inputs below.
const FIELD = 'min-h-11 w-full rounded-lg border bg-white px-3 text-base outline-none focus:border-sage-500'
const border = (error?: string) => (error ? 'border-danger' : 'border-sage-300')

const QUANTITY_LABEL: Record<PriceUnit, string> = {
  fixed: '',
  per_hour: 'How many hours?',
  per_kg: 'How many kilograms?',
  per_item: 'How many items?',
}

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      {children}
      {hint && !error && <p className="text-sm text-sage-700">{hint}</p>}
      {error && <p id={`${id}-error`} className="text-sm text-danger">{error}</p>}
    </div>
  )
}

const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in the browser's time zone

type Errors = Partial<Record<'service' | 'quantity' | 'date' | 'time' | 'address' | 'notes', string>>

/** Values carried over from an earlier booking ("Book again"). Anything that is not the right type is ignored. */
interface Prefill { quantity?: number; address?: string; notes?: string }

function readPrefill(state: unknown): Prefill {
  if (!state || typeof state !== 'object') return {}
  const raw = (state as { rebook?: unknown }).rebook
  if (!raw || typeof raw !== 'object') return {}
  const r = raw as Record<string, unknown>
  return {
    quantity: typeof r.quantity === 'number' && Number.isInteger(r.quantity) ? r.quantity : undefined,
    address: typeof r.address === 'string' ? r.address : undefined,
    notes: typeof r.notes === 'string' ? r.notes : undefined,
  }
}

// Route: /app/customer/book/:providerId?service=<service id>
export default function BookingFormPage() {
  const { providerId } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { data: p, isPending, isError } = useProviderDetail(providerId)
  const create = useCreateBooking()
  const prefs = usePreferences()

  const [prefill] = useState(() => readPrefill(location.state))
  const [chosenId, setChosenId] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(String(prefill.quantity ?? 1))
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  // null = the customer has not typed yet, so show the rebooked or default address.
  const [address, setAddress] = useState<string | null>(prefill.address ?? null)
  const [notes, setNotes] = useState(prefill.notes ?? '')
  const [errors, setErrors] = useState<Errors>({})

  if (isPending) return <p className="text-sage-700" aria-busy="true">Loading…</p>

  if (isError || !p) {
    return (
      <section className="space-y-4">
        <h1 className="text-3xl font-bold">We could not find this helper</h1>
        <Link to="/app/customer/services/all" className="font-semibold underline">Browse helpers</Link>
      </section>
    )
  }

  if (p.services.length === 0) {
    return (
      <section className="space-y-4">
        <h1 className="text-3xl font-bold">{p.displayName} has no services to book yet</h1>
        <Link to={`/app/customer/providers/${p.id}`} className="font-semibold underline">Back to her profile</Link>
      </section>
    )
  }

  const requestedId = params.get('service')
  const serviceGone = !chosenId && !!requestedId && !p.services.some((s) => s.id === requestedId)
  const service = p.services.find((s) => s.id === (chosenId ?? requestedId)) ?? p.services[0]
  const isFixed = service.pricingUnit === 'fixed'
  const atHome = service.workLocation === 'at_customer_home'
  const qty = isFixed ? 1 : Number(quantity)
  const total = Number.isInteger(qty) && qty > 0 ? service.priceMinor * qty : null
  const addressValue = address ?? prefs.data?.defaultAddress ?? ''

  const validate = (): Errors => {
    const e: Errors = {}
    if (!isFixed && !(Number.isInteger(qty) && qty >= 1 && qty <= 100)) e.quantity = 'Enter a whole number from 1 to 100.'
    if (!date) e.date = 'Choose a date.'
    if (!time) e.time = 'Choose a time.'
    if (date && time && new Date(`${date}T${time}`).getTime() <= Date.now()) e.time = 'Pick a time in the future.'
    if (atHome && !addressValue.trim()) e.address = 'Enter the address where the work should happen.'
    if (addressValue.length > 200) e.address = 'Keep the address under 200 characters.'
    if (notes.length > 300) e.notes = 'Keep the notes under 300 characters.'
    return e
  }

  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    create.mutate(
      {
        providerId: p.id,
        providerName: p.displayName,
        serviceId: service.id,
        categorySlug: service.categorySlug,
        categoryName: service.categoryName,
        workLocation: service.workLocation,
        pricingUnit: service.pricingUnit,
        unitPriceMinor: service.priceMinor,
        currencyCode: service.currencyCode,
        quantity: qty,
        scheduledAt: new Date(`${date}T${time}`).toISOString(),
        address: atHome ? addressValue.trim() : null,
        notes: notes.trim() || null,
      },
      { onSuccess: (b) => navigate(`/app/customer/bookings/${b.id}/confirmed`) },
    )
  }

  return (
    <section className="space-y-6">
      <div>
        <Link to={`/app/customer/providers/${p.id}`} className="inline-flex items-center gap-1 text-sm text-sage-700 hover:underline">
          <ChevronLeft className="size-4" aria-hidden /> {p.displayName}
        </Link>
        <h1 className="mt-2 text-3xl font-bold">Book {service.categoryName.toLowerCase()}</h1>
        <p className="mt-2 text-sage-700">with {p.displayName}</p>
      </div>

      {serviceGone && (
        <div role="status" className="flex gap-3 rounded-lg border border-gold-400/50 bg-gold-300/20 p-4 text-sm">
          <Info className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden />
          <p>She no longer offers the service you booked before. Check the service below, then continue.</p>
        </div>
      )}

      <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <Card className="space-y-5">
          {p.services.length > 1 && (
            <Select label="Service" value={service.id} onChange={(e) => setChosenId(e.target.value)}>
              {p.services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.categoryName}, {WORK_LOCATION_LABEL[s.workLocation].toLowerCase()} ({formatMoney(s.priceMinor, s.currencyCode)} {PRICE_UNIT_LABEL[s.pricingUnit]})
                </option>
              ))}
            </Select>
          )}

          {!isFixed && (
            <Field id="book-quantity" label={QUANTITY_LABEL[service.pricingUnit]} error={errors.quantity}>
              <input
                id="book-quantity" type="number" inputMode="numeric" min={1} max={100} step={1}
                value={quantity} onChange={(e) => setQuantity(e.target.value)}
                aria-invalid={!!errors.quantity} aria-describedby={errors.quantity ? 'book-quantity-error' : undefined}
                className={`${FIELD} ${border(errors.quantity)}`}
              />
            </Field>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="book-date" label="Date" error={errors.date}>
              <input
                id="book-date" type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)}
                aria-invalid={!!errors.date} aria-describedby={errors.date ? 'book-date-error' : undefined}
                className={`${FIELD} ${border(errors.date)}`}
              />
            </Field>
            <Field id="book-time" label="Time" error={errors.time}>
              <input
                id="book-time" type="time" value={time} onChange={(e) => setTime(e.target.value)}
                aria-invalid={!!errors.time} aria-describedby={errors.time ? 'book-time-error' : undefined}
                className={`${FIELD} ${border(errors.time)}`}
              />
            </Field>
          </div>

          {atHome ? (
            <Field id="book-address" label="Address" error={errors.address} hint="Where should she come? Add the estate, building or a landmark.">
              <textarea
                id="book-address" rows={2} value={addressValue} onChange={(e) => setAddress(e.target.value)}
                aria-invalid={!!errors.address} aria-describedby={errors.address ? 'book-address-error' : undefined}
                className={`${FIELD} py-2 ${border(errors.address)}`}
              />
            </Field>
          ) : (
            <p className="rounded-lg bg-sage-100 p-3 text-sm text-sage-700">This service is done at her place, so there is no address to enter.</p>
          )}

          <Field id="book-notes" label="Notes for her (optional)" error={errors.notes}>
            <textarea
              id="book-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)}
              aria-invalid={!!errors.notes} aria-describedby={errors.notes ? 'book-notes-error' : undefined}
              className={`${FIELD} py-2 ${border(errors.notes)}`}
            />
          </Field>
        </Card>

        <aside className="space-y-4">
          <Card className="space-y-3">
            <h2 className="text-xl font-bold">Summary</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-sage-700">Service</dt><dd className="text-right font-medium">{service.categoryName}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-sage-700">Where</dt><dd className="text-right font-medium">{WORK_LOCATION_LABEL[service.workLocation]}</dd></div>
              <div className="flex justify-between gap-3">
                <dt className="text-sage-700">Price</dt>
                <dd className="text-right font-medium">{formatMoney(service.priceMinor, service.currencyCode)} {PRICE_UNIT_LABEL[service.pricingUnit]}</dd>
              </div>
              {!isFixed && <div className="flex justify-between gap-3"><dt className="text-sage-700">Quantity</dt><dd className="text-right font-medium">{total ? qty : '…'}</dd></div>}
            </dl>
            <p className="flex items-baseline justify-between border-t border-ivory-200 pt-3 text-lg font-bold">
              <span>Total</span>
              <span>{total ? formatMoney(total, service.currencyCode) : '…'}</span>
            </p>
            <p className="text-xs text-sage-700">Payment with M-Pesa is coming soon. You are not charged now.</p>
          </Card>

          {create.isError && (
            <p role="alert" className="rounded-lg border border-danger/40 bg-white p-3 text-sm text-danger">
              {create.error instanceof Error ? create.error.message : 'We could not send your request. Try again.'}
            </p>
          )}
          <Button type="submit" variant="accent" loading={create.isPending} className="w-full">Request booking</Button>
        </aside>
      </form>
    </section>
  )
}