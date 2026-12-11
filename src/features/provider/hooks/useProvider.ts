import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { AvailabilityWindow, DocumentType, PricingUnit, ProviderApplication, Zone } from '../types'

const KEY = ['provider', 'application']

export function useApplication() {
  return useQuery({ queryKey: KEY, queryFn: () => api<ProviderApplication>('/provider/application') })
}

/** Every save returns the fresh application, so we put it straight into the cache. */
function useSave<V>(call: (v: V) => Promise<ProviderApplication>) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: call, onSuccess: (fresh) => qc.setQueryData(KEY, fresh) })
}

export const useSaveProfile = () =>
  useSave((v: { displayName: string; bio: string; yearsExperience: number | null }) =>
    api<ProviderApplication>('/provider/profile', { method: 'PUT', body: v }))

export const useSaveService = () =>
  useSave((v: { categoryId: string; pricingUnit: PricingUnit; priceMinor: number; description: string }) =>
    api<ProviderApplication>(`/provider/services/${v.categoryId}`, {
      method: 'PUT',
      body: { pricingUnit: v.pricingUnit, priceMinor: v.priceMinor, description: v.description, isActive: true },
    }))

export const useDeleteService = () =>
  useSave((categoryId: string) => api<ProviderApplication>(`/provider/services/${categoryId}`, { method: 'DELETE' }))

export const useSaveZones = () =>
  useSave((zoneIds: string[]) => api<ProviderApplication>('/provider/zones', { method: 'PUT', body: { zoneIds } }))

export const useSaveAvailability = () =>
  useSave((windows: AvailabilityWindow[]) => api<ProviderApplication>('/provider/availability', { method: 'PUT', body: { windows } }))

export const useUploadDocument = () =>
  useSave(({ type, file }: { type: DocumentType; file: File }) => {
    const form = new FormData()
    form.append('type', type) // text fields must come before the file
    form.append('file', file)
    return api<ProviderApplication>('/provider/documents', { method: 'POST', body: form })
  })

export const useDeleteDocument = () =>
  useSave((type: DocumentType) => api<ProviderApplication>(`/provider/documents/${type}`, { method: 'DELETE' }))

export const useSubmitApplication = () =>
  useSave(() => api<ProviderApplication>('/provider/submit', { method: 'POST' }))

export function useZones(marketCode: string | undefined) {
  return useQuery({
    queryKey: ['zones', marketCode],
    queryFn: () => api<Zone[]>(`/zones?market=${marketCode}`, { auth: false }),
    enabled: !!marketCode,
    staleTime: 5 * 60_000,
  })
}

/** The platform commission rate (basis points) that applies to this provider. */
export function useCommissionRate() {
  return useQuery({ queryKey: ['provider', 'commission-rate'], queryFn: () => api<{ rateBps: number | null }>('/provider/commission-rate') })
}