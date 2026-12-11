import { env } from './env'

export const SESSION_KEY = 'usafilink.session'

export interface Tokens {
  accessToken: string
  refreshToken: string
  /** Unix seconds */
  expiresAt: number | null
}

// ---------- token storage ----------
type Listener = (tokens: Tokens | null) => void
const listeners = new Set<Listener>()

export function getTokens(): Tokens | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as Tokens) : null
  } catch {
    return null
  }
}

/** notify=false saves quietly (used for silent token refresh so the UI does not reload). */
export function setTokens(tokens: Tokens | null, notify = true) {
  try {
    if (tokens) localStorage.setItem(SESSION_KEY, JSON.stringify(tokens))
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    /* storage unavailable (private mode): session lasts until the page closes */
  }
  if (notify) listeners.forEach((l) => l(tokens))
}

export function onTokensChange(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

// ---------- errors ----------
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public details?: unknown) {
    super(message)
    this.name = 'ApiError'
  }
}

// ---------- requests ----------
interface SendOptions { method?: string; body?: unknown; token?: string | null }

async function send(path: string, { method = 'GET', body, token }: SendOptions): Promise<Response> {
  try {
    const isForm = body instanceof FormData // the browser sets the multipart header itself
    return await fetch(`${env.VITE_API_URL}${path}`, {
      method,
      headers: {
        ...(body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'NETWORK', 'Cannot reach the server. Check your connection and try again.')
  }
}

// One refresh at a time, even if several requests fail together.
let refreshing: Promise<string | null> | null = null

function refreshAccessToken(): Promise<string | null> {
  const current = getTokens()
  if (!current) return Promise.resolve(null)
  refreshing ??= (async () => {
    try {
      const res = await send('/auth/refresh', { method: 'POST', body: { refreshToken: current.refreshToken } })
      if (res.status === 401 || res.status === 400) {
        setTokens(null) // refresh token is no longer valid: sign the user out
        return null
      }
      if (!res.ok) return null
      const json = (await res.json()) as { data: { session: Tokens } }
      setTokens(json.data.session, false)
      return json.data.session.accessToken
    } catch {
      return null // offline: keep the session and let the caller report the network error
    } finally {
      refreshing = null
    }
  })()
  return refreshing
}

interface ApiOptions {
  method?: string
  body?: unknown
  /** Send the signed-in user's token (default true). Set false for public endpoints. */
  auth?: boolean
  /** Use this specific token instead (e.g. the token from a password-reset email link). */
  token?: string
}

type Envelope = { data?: unknown; page?: number; pageSize?: number; total?: number; error?: { code?: string; message?: string; details?: unknown } }

async function apiRaw(path: string, opts: ApiOptions): Promise<Envelope | null> {
  const { method, body, auth = true, token } = opts
  const accessToken = token ?? (auth ? getTokens()?.accessToken : null)

  let res = await send(path, { method, body, token: accessToken })

  // Access token expired? Refresh once and retry.
  if (res.status === 401 && auth && !token && getTokens()) {
    const fresh = await refreshAccessToken()
    if (fresh) res = await send(path, { method, body, token: fresh })
  }

  if (res.status === 204) return null
  const json = (await res.json().catch(() => null)) as Envelope | null
  if (!res.ok) {
    throw new ApiError(res.status, json?.error?.code ?? 'ERROR', json?.error?.message ?? 'Something went wrong. Try again.', json?.error?.details)
  }
  return json
}

/** Calls the Usafilink API and returns the `data` field of the response. */
export async function api<T = unknown>(path: string, opts: ApiOptions = {}): Promise<T> {
  const json = await apiRaw(path, opts)
  return json?.data as T
}

export interface Paged<T> { data: T[]; page: number; pageSize: number; total: number }

/** For list endpoints that return paging details alongside the rows. */
export async function apiPaged<T>(path: string, opts: ApiOptions = {}): Promise<Paged<T>> {
  const json = await apiRaw(path, opts)
  return { data: (json?.data as T[] | undefined) ?? [], page: json?.page ?? 1, pageSize: json?.pageSize ?? 25, total: json?.total ?? 0 }
}