export type ProviderStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'suspended'
export type PricingUnit = 'fixed' | 'per_hour' | 'per_kg' | 'per_item'
export type DocumentType = 'national_id' | 'selfie' | 'reference_letter' | 'good_conduct'

export interface ProviderService {
  categoryId: string
  pricingUnit: PricingUnit
  priceMinor: number
  currencyCode: string
  description: string
  isActive: boolean
}

export interface AvailabilityWindow { weekday: number; startMinute: number; endMinute: number }

export interface ProviderDocument {
  type: DocumentType
  originalName: string
  mimeType: string
  sizeBytes: number
  uploadedAt: string
}

export interface ApplicationStep {
  key: 'profile' | 'services' | 'zones' | 'availability' | 'documents'
  label: string
  done: boolean
}

/** Everything about the signed-in provider's application, from GET /provider/application */
export interface ProviderApplication {
  status: ProviderStatus
  reviewNote: string | null
  submittedAt: string | null
  currencyCode: string
  profile: { displayName: string; bio: string; yearsExperience: number | null }
  services: ProviderService[]
  zoneIds: string[]
  availability: AvailabilityWindow[]
  documents: ProviderDocument[]
  steps: ApplicationStep[]
  canSubmit: boolean
}

export interface Zone { id: string; slug: string; name: string }