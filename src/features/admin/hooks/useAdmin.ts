import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, apiPaged } from '@/lib/api'
import type { ProviderStatus } from '@/features/provider/types'
import type { UserRole } from '@/types'
import type { AdminCategory, AdminStats, AdminUser, ApplicationDetail, ApplicationListItem, ReviewDecision } from '../types'

const CATEGORIES_KEY = ['admin', 'categories']

export const useAdminStats = () => useQuery({ queryKey: ['admin', 'stats'], queryFn: () => api<AdminStats>('/admin/stats'), refetchInterval: 60_000 })

// ---------- Provider verification ----------
export function useApplications(status: ProviderStatus | 'all', page: number, pageSize = 20) {
  return useQuery({
    queryKey: ['admin', 'applications', status, page],
    queryFn: () => apiPaged<ApplicationListItem>(`/admin/provider-applications?${status === 'all' ? '' : `status=${status}&`}page=${page}&pageSize=${pageSize}`),
    placeholderData: keepPreviousData,
  })
}

export const useApplicationDetail = (id: string | undefined) =>
  useQuery({ queryKey: ['admin', 'application', id], queryFn: () => api<ApplicationDetail>(`/admin/provider-applications/${id}`), enabled: !!id })

export function useReviewApplication(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { decision: ReviewDecision; note: string }) => api(`/admin/provider-applications/${id}/review`, { method: 'POST', body: v }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'application', id] })
      void qc.invalidateQueries({ queryKey: ['admin', 'applications'] })
      void qc.invalidateQueries({ queryKey: ['admin', 'stats'] })
    },
  })
}

// ---------- Users ----------
export function useAdminUsers(role: UserRole | 'all', q: string, page: number, pageSize = 20) {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
  if (role !== 'all') params.set('role', role)
  if (q) params.set('q', q)
  return useQuery({ queryKey: ['admin', 'users', role, q, page], queryFn: () => apiPaged<AdminUser>(`/admin/users?${params}`), placeholderData: keepPreviousData })
}

export function useSetSuspension() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { id: string; suspended: boolean; reason: string }) =>
      api(`/admin/users/${v.id}/suspension`, { method: 'PATCH', body: { suspended: v.suspended, reason: v.reason } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'users'] }),
  })
}

// ---------- Service categories and commission ----------
export const useAdminCategories = () => useQuery({ queryKey: CATEGORIES_KEY, queryFn: () => api<AdminCategory[]>('/admin/service-categories') })

export function useCategoryMutations() {
  const qc = useQueryClient()
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: CATEGORIES_KEY })
    void qc.invalidateQueries({ queryKey: ['categories'] }) // the public list too
    void qc.invalidateQueries({ queryKey: ['admin', 'stats'] })
  }
  return {
    create: useMutation({ mutationFn: (v: { name: string }) => api('/admin/service-categories', { method: 'POST', body: v }), onSuccess: refresh }),
    // Updates show instantly and roll back if the server says no.
    update: useMutation({
      mutationFn: (v: { id: string; name?: string; isActive?: boolean }) => api(`/admin/service-categories/${v.id}`, { method: 'PATCH', body: { name: v.name, isActive: v.isActive } }),
      onMutate: async (v) => {
        await qc.cancelQueries({ queryKey: CATEGORIES_KEY })
        const previous = qc.getQueryData<AdminCategory[]>(CATEGORIES_KEY)
        qc.setQueryData<AdminCategory[]>(CATEGORIES_KEY, (list) =>
          list?.map((c) => (c.id === v.id ? { ...c, ...(v.name !== undefined ? { name: v.name } : {}), ...(v.isActive !== undefined ? { isActive: v.isActive } : {}) } : c)))
        return { previous }
      },
      onError: (_e, _v, ctx) => { if (ctx?.previous) qc.setQueryData(CATEGORIES_KEY, ctx.previous) },
      onSettled: refresh,
    }),
  }
}

export function useCreateCommissionRule() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { rateBps: number; marketId: string | null; serviceCategoryId: string | null; notes?: string }) => api('/admin/commission-rules', { method: 'POST', body: v }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['commission-rules'] }),
  })
}