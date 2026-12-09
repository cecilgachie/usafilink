import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { CommissionRule } from '@/types'

export function useCommissionRules() {
  return useQuery({
    queryKey: ['commission-rules'],
    queryFn: () => api<CommissionRule[]>('/admin/commission-rules'),
  })
}