import { useAuthStore } from '@/features/auth/authStore'
import {
  BOOKING_STATUSES, CUSTOMER_CAN_CANCEL, CUSTOMER_CAN_COMPLETE, CUSTOMER_CAN_DISPUTE,
  type Booking, type BookingStatus, type NewBooking,
} from '../types'

/**
 * SAMPLE DATA: bookings are saved in this browser only, one list per signed-in user.
 * When the real booking API exists, replace the bodies of these functions with api() calls.
 * The pages and hooks do not change. The rules below mirror the backend bookingStateMachine.
 */
const keyFor = () => `usafilink.customer.bookings.v2.${useAuthStore.getState().profile?.id ?? 'anon'}`

function read(): Booking[] {
  try {
    const raw = localStorage.getItem(keyFor())
    return raw ? (JSON.parse(raw) as Booking[]) : []
  } catch {
    return []
  }
}

function write(list: Booking[]) {
  try {
    localStorage.setItem(keyFor(), JSON.stringify(list))
  } catch {
    /* storage unavailable: nothing to do */
  }
}

const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms))
const newId = () => `b-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
const newCode = () => String(1000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9000))

export async function listBookings(): Promise<Booking[]> {
  await wait()
  return read().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function getBooking(id: string): Promise<Booking> {
  await wait(120)
  const found = read().find((b) => b.id === id)
  if (!found) throw new Error('We could not find that booking.')
  return found
}

export async function createBooking(input: NewBooking): Promise<Booking> {
  await wait(400)
  if (!Number.isInteger(input.quantity) || input.quantity < 1) throw new Error('Enter a quantity of at least 1.')
  if (new Date(input.scheduledAt).getTime() < Date.now()) throw new Error('Pick a time in the future.')
  if (input.workLocation === 'at_customer_home' && !input.address?.trim()) throw new Error('Enter the address where the work should happen.')

  const booking: Booking = {
    ...input,
    id: newId(),
    status: 'REQUESTED',
    statusReason: null,
    // Prices are whole shillings (multiples of 100 minor units), so the total is always chargeable by M-Pesa.
    totalMinor: input.unitPriceMinor * input.quantity,
    jobCode: newCode(),
    createdAt: new Date().toISOString(),
  }
  write([booking, ...read()])
  return booking
}

async function move(id: string, allowed: readonly BookingStatus[], to: BookingStatus, reason?: string): Promise<Booking> {
  await wait()
  if ((to === 'CANCELLED' || to === 'DISPUTED') && !reason?.trim()) throw new Error('Tell us the reason.')
  const list = read()
  const found = list.find((b) => b.id === id)
  if (!found) throw new Error('We could not find that booking.')
  if (!allowed.includes(found.status)) throw new Error('This booking cannot be changed this way right now.')
  found.status = to
  found.statusReason = reason?.trim() || null
  write(list)
  return found
}

export const cancelBooking = (id: string, reason: string) => move(id, CUSTOMER_CAN_CANCEL, 'CANCELLED', reason)
export const completeBooking = (id: string) => move(id, CUSTOMER_CAN_COMPLETE, 'COMPLETED')
export const disputeBooking = (id: string, reason: string) => move(id, CUSTOMER_CAN_DISPUTE, 'DISPUTED', reason)

// Dev only. There is no provider in the sample data, so move a booking along by hand from the browser console:
//   __usafilinkBookings.set("<booking id>", "IN_PROGRESS")
if (import.meta.env.DEV && typeof window !== 'undefined') {
  Object.assign(window, {
    __usafilinkBookings: {
      set(id: string, status: BookingStatus) {
        if (!BOOKING_STATUSES.includes(status)) throw new Error(`Unknown status. Use one of: ${BOOKING_STATUSES.join(', ')}`)
        const list = read()
        const found = list.find((b) => b.id === id)
        if (!found) throw new Error('No booking with that id.')
        found.status = status
        write(list)
        location.reload()
      },
    },
  })
}