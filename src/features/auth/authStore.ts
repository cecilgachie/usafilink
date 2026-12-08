import { create } from 'zustand'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import type { Profile } from '@/types'
import { fetchProfile } from './authApi'

interface AuthState {
  session: Session | null
  profile: Profile | null
  /** 'loading' until the first session check (and profile load) finishes */
  status: 'loading' | 'ready'
  init: () => () => void
  refreshProfile: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  profile: null,
  status: 'loading',

  init: () => {
    const load = async (session: Session | null) => {
      if (!session) return set({ session: null, profile: null, status: 'ready' })
      try {
        const profile = await fetchProfile(session.user.id)
        set({ session, profile, status: 'ready' })
      } catch {
        set({ session, profile: null, status: 'ready' })
      }
    }

    supabase.auth.getSession().then(({ data }) => load(data.session))

    // Do not await Supabase calls inside this callback (it can deadlock the auth client).
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => void load(session), 0)
    })
    return () => data.subscription.unsubscribe()
  },

  refreshProfile: async () => {
    const userId = get().session?.user.id
    if (!userId) return
    set({ profile: await fetchProfile(userId) })
  },
}))
