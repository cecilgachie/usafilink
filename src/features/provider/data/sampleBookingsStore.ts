import { create } from 'zustand'
import { sampleBookings, type BookingStatus, type SampleBooking } from './mockBookings'

/** In-memory SAMPLE state so the booking screens feel real. Resets on refresh. Replaced by the API in Sprint 4. */
interface State {
  bookings: SampleBooking[]
  setStatus: (id: string, status: BookingStatus) => void
  remove: (id: string) => void
}

export const useSampleBookings = create<State>((set) => ({
  bookings: sampleBookings,
  setStatus: (id, status) => set((s) => ({ bookings: s.bookings.map((b) => (b.id === id ? { ...b, status } : b)) })),
  remove: (id) => set((s) => ({ bookings: s.bookings.filter((b) => b.id !== id) })),
}))