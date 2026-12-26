import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api, apiPaged } from '@/lib/api'
import type { ProviderDetail, ProviderQuery, ProviderSummary } from '../types'

function toQueryString(q: ProviderQuery): string {
  const p = new URLSearchParams()
  for (const [key, value] of Object.entries(q)) {
    if (value !== undefined && value !== null && value !== '' && value !== false) p.set(key, String(value))
  }
  const s = p.toString()
  return s ? `?${s}` : ''
}

/** GET /providers: approved helpers only, filtered and paged by the API. */
export function useProviders(query: ProviderQuery) {
  return useQuery({
    queryKey: ['providers', query],
    queryFn: () => apiPaged<ProviderSummary>(`/providers${toQueryString(query)}`),
    placeholderData: keepPreviousData,
  })
}

/** GET /providers/:id: one approved helper with her services and working hours. */
export function useProviderDetail(id: string | undefined) {
  return useQuery({
    queryKey: ['providers', 'detail', id],
    queryFn: () => api<ProviderDetail>(`/providers/${id}`),
    enabled: !!id,
    retry: false,
  })
}