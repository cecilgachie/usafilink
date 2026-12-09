import { create } from 'zustand'
import type { Profile } from '@/types'
import { SESSION_KEY, getTokens, onTokensChange, type Tokens } from '@/lib/api'
import { fetchProfile } from './authApi'

interface AuthState {
  session: Tokens | null
  profile: Profile | null
  /** 'loading' until the saved session (if any) has been checked and the profile loaded */
  status: 'loading' | 'ready'
  init: () => () => void
  refreshProfile: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => {
  let latest = 0

  const load = async () => {
    const mine = ++latest
    const session = getTokens()
    if (!session) return set({ session: null, profile: null, status: 'ready' })

    set({ session, status: 'loading' })
    try {
      const profile = await fetchProfile()
      if (mine === latest) set({ profile, status: 'ready' })
    } catch {
      if (mine === latest) set({ profile: null, status: 'ready' })
    }
  }

  return {
    session: null,
    profile: null,
    status: 'loading',

    init: () => {
      void load()
      const stop = onTokensChange(() => void load())
      // Signing in or out in another tab updates this one too.
      const onStorage = (e: StorageEvent) => { if (e.key === SESSION_KEY) void load() }
      window.addEventListener('storage', onStorage)
      return () => {
        stop()
        window.removeEventListener('storage', onStorage)
      }
    },

    refreshProfile: async () => {
      if (!getTokens()) return
      set({ profile: await fetchProfile() })
    },
  }
})