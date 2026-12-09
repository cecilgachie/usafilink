import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { env } from '@/lib/env'
import { useAuthStore } from '@/features/auth/authStore'
import type { Market } from '@/types'

/** The signed-in user's market (currency, locale, timezone); falls back to the default market. */
export function useMarket() {
  const marketId = useAuthStore((s) => s.profile?.market_id)
  return useQuery({
    queryKey: ['market', marketId ?? env.VITE_DEFAULT_MARKET],
    queryFn: () => (marketId ? api<Market>('/me/market') : api<Market>(`/markets/${env.VITE_DEFAULT_MARKET}`, { auth: false })),
  })
}