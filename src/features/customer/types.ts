export type PriceUnit = 'fixed' | 'per_hour' | 'per_kg' | 'per_item'
export type WorkLocation = 'at_customer_home' | 'at_provider_place'

export const PRICE_UNIT_LABEL: Record<PriceUnit, string> = {
  fixed: 'per job',
  per_hour: 'per hour',
  per_kg: 'per kg',
  per_item: 'per item',
}

export const WORK_LOCATION_LABEL: Record<WorkLocation, string> = {
  at_customer_home: 'At your home',
  at_provider_place: 'At her place',
}

export interface ZoneRef { id: string; slug: string; name: string }

/** One helper in the list. The API builds this from the public_providers view: approved providers only. */
export interface ProviderSummary {
  id: string
  displayName: string
  bio: string
  yearsExperience: number | null
  avatarUrl: string | null
  worksToday: boolean
  zones: ZoneRef[]
  /** Cheapest service that matches the search, so a card can say "From KES 80 per kg". */
  startingPriceMinor: number | null
  startingPriceUnit: PriceUnit | null
  currencyCode: string | null
}

/** One service a helper offers (view public_provider_services). */
export interface ProviderOffer {
  id: string
  categorySlug: string
  categoryName: string
  workLocation: WorkLocation
  pricingUnit: PriceUnit
  priceMinor: number
  currencyCode: string
  description: string
}

/** Weekday 1 = Monday ... 7 = Sunday. Minutes since midnight, end exclusive. */
export interface WorkingWindow { weekday: number; startMinute: number; endMinute: number }

export interface ProviderDetail extends ProviderSummary {
  services: ProviderOffer[]
  availability: WorkingWindow[]
}

export type ProviderSort = 'recommended' | 'price_low' | 'price_high'

export interface ProviderQuery {
  service?: string // category slug; leave out for all helpers
  zone?: string // zone slug
  where?: WorkLocation
  maxPriceMinor?: number
  worksToday?: boolean
  sort?: ProviderSort
  page?: number
  pageSize?: number
}

// ===================== Bookings =====================
// Statuses are copied from the backend: usafilink-api/src/domain/bookingStateMachine.ts

export const BOOKING_STATUSES = [
  'REQUESTED', 'MATCHING', 'ASSIGNED', 'ACCEPTED', 'CONFIRMED',
  'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'DISPUTED',
] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  REQUESTED: 'Request sent',
  MATCHING: 'Finding a helper',
  ASSIGNED: 'Helper assigned',
  ACCEPTED: 'Helper accepted',
  CONFIRMED: 'Confirmed',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  DISPUTED: 'Problem reported',
}

/** What a customer may do, copied from the backend booking state machine. */
export const CUSTOMER_CAN_CANCEL: readonly BookingStatus[] = ['REQUESTED', 'MATCHING', 'ASSIGNED', 'ACCEPTED', 'CONFIRMED']
export const CUSTOMER_CAN_COMPLETE: readonly BookingStatus[] = ['IN_PROGRESS']
export const CUSTOMER_CAN_DISPUTE: readonly BookingStatus[] = ['IN_PROGRESS', 'COMPLETED']

/** What the booking form sends. Price, unit and place are copied (snapshotted) from the service at booking time. */
export interface NewBooking {
  providerId: string
  providerName: string
  /** The service that was booked. Bookings saved before this field existed do not have it. */
  serviceId: string
  categorySlug: string
  categoryName: string
  workLocation: WorkLocation
  pricingUnit: PriceUnit
  unitPriceMinor: number
  currencyCode: string
  quantity: number
  /** ISO date-time */
  scheduledAt: string
  address: string | null
  notes: string | null
}

export interface Booking extends NewBooking {
  id: string
  status: BookingStatus
  /** Why it was cancelled or disputed. */
  statusReason: string | null
  totalMinor: number
  /** 4-digit code the customer gives the provider when she arrives. */
  jobCode: string
  createdAt: string
}

// ===================== Preferences =====================

export interface CustomerPreferences {
  /** Pre-fills the address on the booking form. */
  defaultAddress: string
  notifyBySms: boolean
  notifyByPush: boolean
}