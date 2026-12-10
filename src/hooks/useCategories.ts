import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { ServiceCategory } from '@/types'

/** Public list of service categories. */
export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => api<ServiceCategory[]>('/categories', { auth: false }),
    staleTime: 5 * 60_000,
  })
}