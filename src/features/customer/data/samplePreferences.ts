import { useAuthStore } from '@/features/auth/authStore'
import type { CustomerPreferences } from '../types'

/**
 * SAMPLE DATA: preferences are saved in this browser only, one set per signed-in user.
 * When the real API exists, replace the bodies of these functions with api() calls.
 */
const DEFAULTS: CustomerPreferences = { defaultAddress: '', notifyBySms: true, notifyByPush: true }

const keyFor = () => `usafilink.customer.preferences.v1.${useAuthStore.getState().profile?.id ?? 'anon'}`
const wait = (ms = 150) => new Promise((r) => setTimeout(r, ms))

export async function getPreferences(): Promise<CustomerPreferences> {
  await wait()
  try {
    const raw = localStorage.getItem(keyFor())
    return raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<CustomerPreferences>) } : DEFAULTS
  } catch {
    return DEFAULTS
  }
}

export async function savePreferences(prefs: CustomerPreferences): Promise<CustomerPreferences> {
  await wait(300)
  if (prefs.defaultAddress.length > 200) throw new Error('Keep the address under 200 characters.')
  try {
    localStorage.setItem(keyFor(), JSON.stringify(prefs))
  } catch {
    throw new Error('We could not save on this device. Check that your browser allows storage.')
  }
  return prefs
}