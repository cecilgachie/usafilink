import { supabase } from '@/lib/supabase'
import { env } from '@/lib/env'
import type { Profile } from '@/types'

export interface SignUpInput {
  email: string
  password: string
  fullName: string
  phone: string
}

export async function signUp({ email, password, fullName, phone }: SignUpInput) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Only descriptive data. The role is NEVER taken from client input:
      // the database trigger always creates new accounts as 'customer'.
      data: { full_name: fullName, phone, market_code: env.VITE_DEFAULT_MARKET },
      emailRedirectTo: `${window.location.origin}/login`,
    },
  })
  if (error) throw error
  return data
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function requestPasswordReset(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  if (error) throw error
}

export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password })
  if (error) throw error
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
  if (error) throw error
  return data as Profile | null
}
