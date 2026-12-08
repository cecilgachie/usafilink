import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { env } from '@/lib/env'
import { useAuthStore } from '@/features/auth/authStore'
import type { Market } from '@/types'

/** The signed-in user's market (currency, locale, timezone); falls back to the default market. */
export function useMarket() {
  const marketId = useAuthStore((s) => s.profile?.market_id)
  return useQuery({
    queryKey: ['market', marketId ?? env.VITE_DEFAULT_MARKET],
    queryFn: async (): Promise<Market> => {
      const q = supabase.from('markets').select('*')
      const { data, error } = await (marketId ? q.eq('id', marketId) : q.eq('code', env.VITE_DEFAULT_MARKET)).single()
      if (error) throw error
      return data as Market
    },
  })
}
