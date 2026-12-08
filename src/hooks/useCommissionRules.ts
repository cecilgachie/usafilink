import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { CommissionRule } from '@/types'

export function useCommissionRules() {
  return useQuery({
    queryKey: ['commission-rules'],
    queryFn: async (): Promise<CommissionRule[]> => {
      const { data, error } = await supabase
        .from('commission_rules')
        .select('*')
        .order('effective_from', { ascending: false })
      if (error) throw error
      return data as CommissionRule[]
    },
  })
}
