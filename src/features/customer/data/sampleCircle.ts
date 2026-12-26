import { useAuthStore } from '@/features/auth/authStore'

/**
 * SAMPLE DATA: the Circle is saved in this browser only, one list per signed-in user.
 * When the real API exists, replace the bodies of these functions with api() calls.
 * The hooks and pages do not change.
 */
export interface CircleEntry {
  providerId: string
  displayName: string
  /** Areas she serves, as text, for example "Narok Town, Ilmashariani". */
  area: string
  savedAt: string
}

const keyFor = () => `usafilink.customer.circle.v1.${useAuthStore.getState().profile?.id ?? 'anon'}`

function read(): CircleEntry[] {
  try {
    const raw = localStorage.getItem(keyFor())
    return raw ? (JSON.parse(raw) as CircleEntry[]) : []
  } catch {
    return []
  }
}

function write(list: CircleEntry[]) {
  try {
    localStorage.setItem(keyFor(), JSON.stringify(list))
  } catch {
    /* storage unavailable: nothing to do */
  }
}

const wait = (ms = 150) => new Promise((r) => setTimeout(r, ms))

export async function listCircle(): Promise<CircleEntry[]> {
  await wait()
  return read().sort((a, b) => b.savedAt.localeCompare(a.savedAt))
}

/** Saves her if she is not in the Circle yet, and removes her if she is. */
export async function toggleCircle(entry: Omit<CircleEntry, 'savedAt'>): Promise<{ saved: boolean }> {
  await wait(100)
  const list = read()
  const index = list.findIndex((e) => e.providerId === entry.providerId)
  if (index >= 0) {
    list.splice(index, 1)
    write(list)
    return { saved: false }
  }
  write([{ ...entry, savedAt: new Date().toISOString() }, ...list])
  return { saved: true }
}

export async function removeFromCircle(providerId: string): Promise<void> {
  await wait(100)
  write(read().filter((e) => e.providerId !== providerId))
}