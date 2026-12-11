import type { DocumentType, PricingUnit, ProviderStatus } from './types'

export const PRICING_UNIT_LABEL: Record<PricingUnit, string> = {
  fixed: 'Fixed price',
  per_hour: 'Per hour',
  per_kg: 'Per kg',
  per_item: 'Per item',
}

/** Short form shown after a price, e.g. "KES 300 per kg" */
export const PRICING_UNIT_SUFFIX: Record<PricingUnit, string> = {
  fixed: 'per job',
  per_hour: 'per hour',
  per_kg: 'per kg',
  per_item: 'per item',
}

export const STATUS_LABEL: Record<ProviderStatus, string> = {
  draft: 'Application not submitted',
  pending: 'Under review',
  approved: 'Verified',
  rejected: 'Changes needed',
  suspended: 'Suspended',
}

export const DOCUMENT_INFO: Record<DocumentType, { label: string; hint: string; required: boolean; imageOnly: boolean }> = {
  national_id:      { label: 'National ID', hint: 'A clear photo or PDF of your ID (front side with your photo).', required: true, imageOnly: false },
  selfie:           { label: 'Photo of you', hint: 'A recent, clear photo of your face. JPG or PNG.', required: true, imageOnly: true },
  reference_letter: { label: 'Reference letter', hint: 'From a past customer or employer. Optional, but it helps.', required: false, imageOnly: false },
  good_conduct:     { label: 'Certificate of good conduct', hint: 'Optional. Recommended for work inside people’s homes.', required: false, imageOnly: false },
}

/** Monday first, matching the API (1 = Monday ... 7 = Sunday). */
export const WEEKDAYS = [
  { value: 1, label: 'Monday' }, { value: 2, label: 'Tuesday' }, { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' }, { value: 5, label: 'Friday' }, { value: 6, label: 'Saturday' }, { value: 7, label: 'Sunday' },
]

export const MAX_WINDOWS_PER_DAY = 4