import type { ProviderStatus } from '@/features/provider/types'
import type { UserRole } from '@/types'

export interface AdminStats {
  users: Record<UserRole, number>
  providers: Record<ProviderStatus, number>
  activeCategories: number
}

export interface ApplicationListItem {
  id: string
  status: ProviderStatus
  displayName: string
  fullName: string
  phone: string | null
  submittedAt: string | null
  reviewedAt: string | null
}

export interface ApplicationDetail {
  id: string
  status: ProviderStatus
  displayName: string
  bio: string
  yearsExperience: number | null
  submittedAt: string | null
  reviewedAt: string | null
  reviewNote: string | null
  fullName: string
  phone: string | null
  services: { categoryName: string; pricingUnit: 'fixed' | 'per_hour' | 'per_kg' | 'per_item'; priceMinor: number; currencyCode: string; description: string; isActive: boolean }[]
  zones: { id: string; name: string }[]
  availability: { weekday: number; startMinute: number; endMinute: number }[]
  documents: { type: 'national_id' | 'selfie' | 'reference_letter' | 'good_conduct'; originalName: string; mimeType: string; sizeBytes: number; uploadedAt: string; url: string | null }[]
}

export type ReviewDecision = 'approve' | 'reject' | 'suspend' | 'reinstate'

export interface AdminUser {
  id: string
  role: UserRole
  full_name: string
  phone: string | null
  is_suspended: boolean
  created_at: string
}

export interface AdminCategory { id: string; slug: string; name: string; description: string | null; sortOrder: number; isActive: boolean }