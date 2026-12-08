export type UserRole = 'customer' | 'provider' | 'admin'

export interface Market {
  id: string
  code: string
  name: string
  currency_code: string
  default_locale: string
  supported_locales: string[]
  timezone: string
  phone_country_code: string
  is_active: boolean
}

export interface Profile {
  id: string
  role: UserRole
  full_name: string
  phone: string | null
  market_id: string
  preferred_locale: string
  avatar_url: string | null
  is_suspended: boolean
}

export interface ServiceCategory {
  id: string
  slug: string
  name: string
  description: string | null
  sort_order: number
  is_active: boolean
}

export interface CommissionRule {
  id: string
  market_id: string | null
  service_category_id: string | null
  rate_bps: number
  effective_from: string
  notes: string | null
}
