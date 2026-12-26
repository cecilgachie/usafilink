import type { BookingStatus } from './types'

/** A booking still in progress (not finished, cancelled or disputed). */
export const ACTIVE_STATUSES: readonly BookingStatus[] = ['REQUESTED', 'MATCHING', 'ASSIGNED', 'ACCEPTED', 'CONFIRMED', 'IN_PROGRESS']
export const isActive = (s: BookingStatus) => ACTIVE_STATUSES.includes(s)

export const when = (iso: string) =>
  new Date(iso).toLocaleString('en-KE', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Africa/Nairobi' })

export const whenShort = (iso: string) =>
  new Date(iso).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Nairobi' })