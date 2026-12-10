import { api, setTokens, type Tokens } from '@/lib/api'
import type { Profile } from '@/types'

export interface SignUpInput {
  email: string
  password: string
  fullName: string
  phone: string
  accountType: 'customer' | 'provider'
}

export async function signUp({ email, password, fullName, phone, accountType }: SignUpInput) {
  // Only 'customer' or 'provider' is accepted. Admin accounts can never be created from here.
  const { session } = await api<{ session: Tokens | null }>('/auth/register', {
    method: 'POST',
    auth: false,
    body: { email, password, fullName, phone, accountType },
  })
  // A session only comes back when email confirmation is switched off.
  if (session) setTokens(session)
}

export async function signIn(email: string, password: string) {
  const { session } = await api<{ session: Tokens }>('/auth/login', { method: 'POST', auth: false, body: { email, password } })
  setTokens(session)
}

export async function signOut() {
  try {
    await api('/auth/logout', { method: 'POST' })
  } catch {
    /* even if the server cannot be reached, sign out on this device */
  }
  setTokens(null)
}

export async function requestPasswordReset(email: string) {
  await api('/auth/forgot-password', { method: 'POST', auth: false, body: { email } })
}

/** recoveryToken is the short-lived token from the emailed reset link; omit it to use the current session. */
export async function updatePassword(password: string, recoveryToken?: string) {
  await api('/auth/reset-password', { method: 'POST', token: recoveryToken, body: { password } })
}

export async function fetchProfile(): Promise<Profile> {
  return api<Profile>('/me')
}