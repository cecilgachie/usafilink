# Usafilink: all source code

Create each file at the path shown in its heading, then paste in the code.

## Setup commands

```bash
npm create vite@latest usafilink -- --template react-ts
cd usafilink
npm install react-router-dom lucide-react @tanstack/react-query zustand react-hook-form zod @hookform/resolvers @supabase/supabase-js
npm install -D tailwindcss @tailwindcss/vite @types/node
```

Delete the files Vite generates that are not listed below (for example `src/App.css`, `src/assets/react.svg`, `eslint.config.js`, `tsconfig.app.json`, `tsconfig.node.json`), then replace the rest with the files below. Run `npm run dev` after adding your `.env`.

## Files (47)

### `package.json`

```json
{
  "name": "usafilink",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "typecheck": "tsc --noEmit",
    "preview": "vite preview"
  },
  "dependencies": {
    "@hookform/resolvers": "^7.0.12",
    "@supabase/supabase-js": "^2.120.0",
    "@tanstack/react-query": "^5.108.7",
    "lucide-react": "^1.89.0",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-hook-form": "^7.93.0",
    "react-router-dom": "^7.18.7",
    "zod": "^4.6.7",
    "zustand": "^5.1.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.3.5",
    "@types/node": "^26.6.11",
    "@types/react": "^19.3.3",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.3.1",
    "tailwindcss": "^4.3.5",
    "typescript": "^7.0.2",
    "vite": "^8.4.2"
  }
}
```

### `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "noEmit": true,
    "types": ["vite/client"],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["src", "vite.config.ts"]
}
```

### `vite.config.ts`

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
})
```

### `index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#102D28" />
    <title>Usafilink</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### `.env.example`

```
# Supabase (Project Settings -> API). The anon key is safe in the browser;
# NEVER put the service-role key in any VITE_ variable.
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Market used before a user is signed in (ISO country code, matches markets.code)
VITE_DEFAULT_MARKET=KE
```

### `.gitignore`

```
node_modules
dist
.env
.env.local
*.log
```

### `README.md`

```md
# Usafilink

Managed domestic-services marketplace. Pilot: Narok, Kenya.

## Setup
1. `npm install`
2. Create a Supabase project, then run `supabase/migrations/0001_foundation.sql` in the SQL editor.
3. `cp .env.example .env` and fill in the project URL and anon key.
4. Sign up in the app, then promote yourself to admin (last line of the migration).
5. `npm run dev`

## Design rules baked in
- **Commission is data.** `commission_rules` (basis points, append-only, per market/category). Bookings must snapshot the resolved rate at creation.
- **Multi-market.** `markets` holds currency, locales, timezone and phone code. Money is integer minor units plus a currency code.
- **Security lives in the database.** Route guards are for UX; Row Level Security is the enforcement. Roles are never accepted from the client.
```

### `docs/OPEN_DECISIONS.md`

```md
# Open product decisions

Status: **Proposed** = my suggested default, awaiting your confirmation. Nothing here is final until marked **Decided**.
Items that touch money, safety or personal data should be checked with the right professional (lawyer, ODPC guidance) before launch.

| # | Decision | Proposed default | Blocks | Status |
|---|----------|------------------|--------|--------|
| 1 | Who triggers each status transition | Customer: cancel, confirm completion, dispute. Provider: accept/decline, start, mark done. Admin: any transition, but a reason is required and it is logged. All transitions go through one database function; clients never write `status` directly. | Sprint 4 | Proposed |
| 2 | ASSIGNED vs ACCEPTED vs CONFIRMED | ASSIGNED = offered to provider(s). ACCEPTED = a provider said yes. CONFIRMED = customer has been told provider, price and time are locked (and deposit paid, once M-Pesa exists). In the cash pilot, auto-confirm on accept. | Sprint 4 | Proposed |
| 3 | Matching | Pilot: broadcast to eligible providers (right category, zone and availability); first to accept wins, claimed atomically so two providers can't take one job; admin can override. Customer-picks-provider later. | Sprint 4 | Proposed |
| 4 | Cash commission | Each cash job creates a commission debt on the provider's ledger. Providers remit via M-Pesa on a fixed schedule (e.g. weekly); admin reconciles; overdue balance above a threshold pauses new offers. | Sprint 5 | Proposed |
| 5 | Cancellation and refunds | Stored as configurable policy data (time windows and fee in basis points), like commission rules. Starting point: free cancellation beyond a set notice window, fee shared fairly if the provider already travelled. Numbers to be set with real providers. | Sprint 4-5 | Proposed |
| 6 | Pricing model | One pricing unit per service: fixed, per hour, per kg, or per item. Amounts in minor units. **Awaiting your answer.** | Sprint 2 | Open |
| 7 | Service areas | Named zones (already in the schema). Providers pick the zones they cover. Polygons or radius later. | Sprint 2 | Proposed |
| 8 | Verification and retention | National ID plus selfie, two references; optional certificate of good conduct for in-home work. Private storage bucket, signed URLs only, admin-only access, consent recorded. Delete documents of rejected applicants after a fixed period. Check obligations under the Data Protection Act, 2019 (including ODPC registration) before pilot. | Sprint 2 | Proposed |
| 9 | Notification channels | In-app and email by default. SMS only for critical events (job offers to providers, reminders) via a local gateway such as Africa's Talking. WhatsApp later. | Sprint 4 | Proposed |
| 10 | Architecture | No Express. Supabase Edge Functions handle M-Pesa callbacks and server-side checks; Row Level Security plus database functions guard data. | Sprint 5 | Leaning decided (we are on Vite) |
| 11 | Language and connectivity | Swahili and English via i18n from Sprint 2 forms onward (database ready). Installable PWA, small bundles, cached catalogue, retry on poor networks. Provider screens kept light. | Sprint 2+ | Proposed |

## Already built in Sprint 1
- Commission is configurable data (`commission_rules`), not a constant.
- Multi-market: `markets` table with currency, locales, timezone, phone code.
- Roles are never accepted from the client.
```

### `src/App.tsx`

```tsx
import { RouterProvider } from 'react-router-dom'
import { Providers } from '@/app/providers'
import { router } from '@/app/router'
import { envError } from '@/lib/env'
import { SetupScreen } from '@/components/shared/SetupScreen'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'

export default function App() {
  if (envError) return <SetupScreen missing={envError} />
  return (
    <ErrorBoundary>
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    </ErrorBoundary>
  )
}
```

### `src/app/providers.tsx`

```tsx
import { useEffect, type ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/queryClient'
import { useAuthStore } from '@/features/auth/authStore'

export function Providers({ children }: { children: ReactNode }) {
  const init = useAuthStore((s) => s.init)
  useEffect(() => init(), [init])
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
```

### `src/app/router.tsx`

```tsx
import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { FullPageSpinner } from '@/components/shared/FullPageSpinner'
import { Suspended } from '@/components/shared/Suspended'
import { GuestOnly, RequireAuth, RequireRole } from '@/features/auth/components/guards'
import { useAuthStore } from '@/features/auth/authStore'
import { roleHome } from '@/features/auth/roleHome'

const HomePage = lazy(() => import('@/features/services/HomePage'))
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'))
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('@/features/auth/pages/ResetPasswordPage'))
const CustomerHomePage = lazy(() => import('@/features/customer/CustomerHomePage'))
const ProviderHomePage = lazy(() => import('@/features/provider-dashboard/ProviderHomePage'))
const AdminHomePage = lazy(() => import('@/features/admin/AdminHomePage'))

function RoleRedirect() {
  const profile = useAuthStore((s) => s.profile)
  if (!profile) return <FullPageSpinner />
  return <Navigate to={roleHome[profile.role]} replace />
}

const lazyEl = (el: React.ReactNode) => <Suspense fallback={<FullPageSpinner />}>{el}</Suspense>

export const router = createBrowserRouter([
  { path: '/', element: lazyEl(<HomePage />) },
  { path: '/suspended', element: <Suspended /> },
  { path: '/reset-password', element: lazyEl(<ResetPasswordPage />) },
  {
    element: <GuestOnly />,
    children: [
      { path: '/login', element: lazyEl(<LoginPage />) },
      { path: '/register', element: lazyEl(<RegisterPage />) },
      { path: '/forgot-password', element: lazyEl(<ForgotPasswordPage />) },
    ],
  },
  {
    path: '/app',
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <RoleRedirect /> },
          { element: <RequireRole roles={['customer']} />, children: [{ path: 'customer', element: lazyEl(<CustomerHomePage />) }] },
          { element: <RequireRole roles={['provider']} />, children: [{ path: 'provider', element: lazyEl(<ProviderHomePage />) }] },
          { element: <RequireRole roles={['admin']} />, children: [{ path: 'admin', element: lazyEl(<AdminHomePage />) }] },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
```

### `src/components/layout/AppShell.tsx`

```tsx
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { Logo } from '@/components/shared/Logo'
import { useAuthStore } from '@/features/auth/authStore'
import { signOut } from '@/features/auth/authApi'
import { roleHome } from '@/features/auth/roleHome'

export function AppShell() {
  const profile = useAuthStore((s) => s.profile)
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-ivory-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link to={profile ? roleHome[profile.role] : '/'}><Logo /></Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-sage-700 sm:inline">{profile?.full_name}</span>
            <button onClick={handleSignOut} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-sage-100">
              <LogOut className="size-4" aria-hidden /> Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10"><Outlet /></main>
    </div>
  )
}
```

### `src/components/layout/AuthLayout.tsx`

```tsx
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '@/components/shared/Logo'
import { APP_TAGLINE } from '@/lib/constants'

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="hidden flex-col justify-between bg-forest-900 p-12 text-ivory lg:flex">
        <Link to="/"><Logo tone="light" /></Link>
        <p className="max-w-sm font-display text-4xl font-bold leading-tight">{APP_TAGLINE}</p>
        <p className="max-w-sm text-sm text-sage-300">Every provider is vetted by our team before they can accept a booking.</p>
      </aside>
      <main className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="text-3xl font-bold">{title}</h1>
          {subtitle && <p className="mt-2 text-sage-700">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}
```

### `src/components/shared/ErrorBoundary.tsx`

```tsx
import { Component, type ReactNode } from 'react'

interface State { error: Error | null }

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }
  static getDerivedStateFromError(error: Error): State { return { error } }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="grid min-h-screen place-items-center px-5">
        <div className="max-w-xl rounded-xl border border-sage-300 bg-white p-8">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <pre className="mt-4 overflow-x-auto whitespace-pre-wrap text-sm text-danger">{this.state.error.message}</pre>
          <button onClick={() => window.location.reload()} className="mt-5 min-h-11 rounded-lg bg-forest-900 px-5 text-sm font-semibold text-ivory">Reload</button>
        </div>
      </div>
    )
  }
}
```

### `src/components/shared/FullPageSpinner.tsx`

```tsx
export function FullPageSpinner() {
  return (
    <div className="grid min-h-screen place-items-center" role="status" aria-label="Loading">
      <div className="size-8 animate-spin rounded-full border-2 border-sage-300 border-t-forest-900" />
    </div>
  )
}
```

### `src/components/shared/Logo.tsx`

```tsx
import { APP_NAME } from '@/lib/constants'

export function Logo({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-xl font-bold ${tone === 'light' ? 'text-ivory' : 'text-forest-900'}`}>
      <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-gold-400 text-forest-900">U</span>
      {APP_NAME}
    </span>
  )
}
```

### `src/components/shared/SetupScreen.tsx`

```tsx
import { APP_NAME } from '@/lib/constants'

export function SetupScreen({ missing }: { missing: string }) {
  return (
    <div className="grid min-h-screen place-items-center bg-ivory px-5">
      <div className="w-full max-w-xl rounded-xl border border-sage-300 bg-white p-8">
        <h1 className="text-2xl font-bold">{APP_NAME} needs its settings</h1>
        <p className="mt-3 text-sage-700">These values are missing or invalid: <strong>{missing}</strong></p>
        <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm">
          <li>In the project folder, copy <code className="rounded bg-sage-100 px-1">.env.example</code> to <code className="rounded bg-sage-100 px-1">.env</code>.</li>
          <li>In Supabase open Project Settings, then API. Paste the Project URL and the anon public key into <code className="rounded bg-sage-100 px-1">.env</code>.</li>
          <li>Stop the dev server and run <code className="rounded bg-sage-100 px-1">npm run dev</code> again (Vite only reads .env at startup).</li>
        </ol>
      </div>
    </div>
  )
}
```

### `src/components/shared/Suspended.tsx`

```tsx
export function Suspended() {
  return (
    <div className="grid min-h-screen place-items-center px-5 text-center">
      <div className="max-w-md">
        <h1 className="text-3xl font-bold">Account suspended</h1>
        <p className="mt-3 text-sage-700">Your account is currently suspended. Contact support to find out why and how to restore access.</p>
      </div>
    </div>
  )
}
```

### `src/components/ui/Button.tsx`

```tsx
import { forwardRef, type ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'accent' | 'ghost'

const styles: Record<Variant, string> = {
  primary: 'bg-forest-900 text-ivory hover:bg-forest-800',
  accent: 'bg-gold-400 text-forest-900 hover:bg-gold-300',
  ghost: 'bg-transparent text-forest-900 hover:bg-sage-100',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'primary', loading, disabled, className = '', children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}
      {...rest}
    >
      {loading ? 'Please wait…' : children}
    </button>
  )
})
```

### `src/components/ui/Input.tsx`

```tsx
import { forwardRef, useId, type InputHTMLAttributes } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, Props>(function Input({ label, error, hint, className = '', ...rest }, ref) {
  const id = useId()
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <input
        id={id}
        ref={ref}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        className={`min-h-11 w-full rounded-lg border bg-white px-3.5 text-base outline-none transition-colors placeholder:text-sage-500/60 focus:border-sage-500 ${error ? 'border-danger' : 'border-sage-300'} ${className}`}
        {...rest}
      />
      {error ? (
        <p id={`${id}-err`} className="text-sm text-danger">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-sage-700">{hint}</p>
      ) : null}
    </div>
  )
})
```

### `src/features/admin/AdminHomePage.tsx`

```tsx
import { useCommissionRules } from '@/hooks/useCommissionRules'
import { useMarket } from '@/hooks/useMarket'
import { bpsToPercent } from '@/utils/commission'

export default function AdminHomePage() {
  const market = useMarket()
  const rules = useCommissionRules()

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Admin</h1>
        {market.data && (
          <p className="mt-2 text-sage-700">
            Market: {market.data.name} · Currency: {market.data.currency_code} · Locale: {market.data.default_locale}
          </p>
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold">Commission rules</h2>
        <p className="mt-1 text-sm text-sage-700">Rates are data, not code. The most specific rule (category + market) wins.</p>
        {rules.isLoading && <p className="mt-4">Loading rules…</p>}
        {rules.isError && <p role="alert" className="mt-4 text-danger">Could not load commission rules.</p>}
        {rules.data && (
          <div className="mt-4 overflow-x-auto rounded-lg border border-sage-300 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-sage-100">
                <tr><th className="p-3">Scope</th><th className="p-3">Rate</th><th className="p-3">Effective from</th></tr>
              </thead>
              <tbody>
                {rules.data.map((r) => (
                  <tr key={r.id} className="border-t border-sage-100">
                    <td className="p-3">{r.market_id || r.service_category_id ? 'Specific' : 'Global default'}</td>
                    <td className="p-3 font-medium">{bpsToPercent(r.rate_bps)}</td>
                    <td className="p-3">{new Date(r.effective_from).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
```

### `src/features/auth/authApi.ts`

```ts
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
```

### `src/features/auth/authStore.ts`

```ts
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
```

### `src/features/auth/components/guards.tsx`

```tsx
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '../authStore'
import { roleHome } from '../roleHome'
import type { UserRole } from '@/types'
import { FullPageSpinner } from '@/components/shared/FullPageSpinner'

/**
 * UI guards only improve navigation. They are NOT security:
 * real enforcement is Row Level Security in the database.
 */
export function RequireAuth() {
  const { session, profile, status } = useAuthStore()
  const location = useLocation()

  if (status === 'loading') return <FullPageSpinner />
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (profile?.is_suspended) return <Navigate to="/suspended" replace />
  return <Outlet />
}

export function RequireRole({ roles }: { roles: UserRole[] }) {
  const profile = useAuthStore((s) => s.profile)
  if (!profile) return <FullPageSpinner />
  if (!roles.includes(profile.role)) return <Navigate to={roleHome[profile.role]} replace />
  return <Outlet />
}

/** Keeps signed-in users out of login/register. */
export function GuestOnly() {
  const { session, profile, status } = useAuthStore()
  if (status === 'loading') return <FullPageSpinner />
  if (session && profile) return <Navigate to={roleHome[profile.role]} replace />
  return <Outlet />
}
```

### `src/features/auth/pages/ForgotPasswordPage.tsx`

```tsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { forgotSchema, type ForgotValues } from '../schemas'
import { requestPasswordReset } from '../authApi'

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
  })

  const onSubmit = async ({ email }: ForgotValues) => {
    // Always show the same message so we never reveal which emails have accounts.
    try { await requestPasswordReset(email) } catch { /* intentionally ignored */ }
    setSent(true)
  }

  return (
    <AuthLayout title="Reset your password" subtitle="Enter your email and we will send you a reset link.">
      {sent ? (
        <p role="status">If an account exists for that email, a reset link is on its way.</p>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
          <Button type="submit" loading={isSubmitting} className="w-full">Send reset link</Button>
        </form>
      )}
      <p className="mt-6 text-sm"><Link to="/login" className="font-medium underline underline-offset-4">Back to sign in</Link></p>
    </AuthLayout>
  )
}
```

### `src/features/auth/pages/LoginPage.tsx`

```tsx
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { loginSchema, type LoginValues } from '../schemas'
import { signIn } from '../authApi'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [formError, setFormError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (values: LoginValues) => {
    setFormError(null)
    try {
      await signIn(values.email, values.password)
      const from = (location.state as { from?: string } | null)?.from
      navigate(from ?? '/app', { replace: true })
    } catch {
      setFormError('Email or password is incorrect. Check them and try again.')
    }
  }

  return (
    <AuthLayout title="Sign in" subtitle="Welcome back. Pick up where you left off.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <Input label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
        {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}
        <Button type="submit" loading={isSubmitting} className="w-full">Sign in</Button>
      </form>
      <div className="mt-6 flex justify-between text-sm">
        <Link to="/forgot-password" className="font-medium underline underline-offset-4">Forgot password?</Link>
        <Link to="/register" className="font-medium underline underline-offset-4">Create an account</Link>
      </div>
    </AuthLayout>
  )
}
```

### `src/features/auth/pages/RegisterPage.tsx`

```tsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { registerSchema, type RegisterValues } from '../schemas'
import { signUp } from '../authApi'
import { normaliseKenyanPhone } from '@/utils/phone'

export default function RegisterPage() {
  const [formError, setFormError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (v: RegisterValues) => {
    setFormError(null)
    try {
      await signUp({ email: v.email, password: v.password, fullName: v.fullName, phone: normaliseKenyanPhone(v.phone) })
      setDone(true)
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'We could not create your account. Try again.')
    }
  }

  if (done) {
    return (
      <AuthLayout title="Check your email" subtitle="We sent a confirmation link. Open it to activate your account, then sign in.">
        <Link to="/login" className="font-medium underline underline-offset-4">Go to sign in</Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Create your account" subtitle="Book trusted help for your home in a few taps.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <Input label="Full name" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
        <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <Input label="Mobile number" type="tel" autoComplete="tel" placeholder="0712 345 678" error={errors.phone?.message} {...register('phone')} />
        <Input label="Password" type="password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
        <Input label="Confirm password" type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
        {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}
        <Button type="submit" loading={isSubmitting} className="w-full">Create account</Button>
      </form>
      <p className="mt-6 text-sm">Already have an account? <Link to="/login" className="font-medium underline underline-offset-4">Sign in</Link></p>
    </AuthLayout>
  )
}
```

### `src/features/auth/pages/ResetPasswordPage.tsx`

```tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { resetSchema, type ResetValues } from '../schemas'
import { updatePassword } from '../authApi'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
  })

  const onSubmit = async ({ password }: ResetValues) => {
    setFormError(null)
    try {
      await updatePassword(password)
      navigate('/app', { replace: true })
    } catch {
      setFormError('This reset link has expired. Request a new one and try again.')
    }
  }

  return (
    <AuthLayout title="Choose a new password">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <Input label="New password" type="password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
        <Input label="Confirm new password" type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
        {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}
        <Button type="submit" loading={isSubmitting} className="w-full">Save new password</Button>
      </form>
    </AuthLayout>
  )
}
```

### `src/features/auth/roleHome.ts`

```ts
import type { UserRole } from '@/types'

export const roleHome: Record<UserRole, string> = {
  customer: '/app/customer',
  provider: '/app/provider',
  admin: '/app/admin',
}
```

### `src/features/auth/schemas.ts`

```ts
import { z } from 'zod'
import { KENYAN_PHONE_REGEX } from '@/utils/phone'

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Enter your full name'),
    email: z.string().email('Enter a valid email address'),
    phone: z.string().regex(KENYAN_PHONE_REGEX, 'Enter a Kenyan mobile number, e.g. 0712 345 678'),
    password: z.string().min(8, 'Use at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

export const forgotSchema = z.object({ email: z.string().email('Enter a valid email address') })

export const resetSchema = z
  .object({ password: z.string().min(8, 'Use at least 8 characters'), confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' })

export type LoginValues = z.infer<typeof loginSchema>
export type RegisterValues = z.infer<typeof registerSchema>
export type ForgotValues = z.infer<typeof forgotSchema>
export type ResetValues = z.infer<typeof resetSchema>
```

### `src/features/customer/CustomerHomePage.tsx`

```tsx
import { useAuthStore } from '@/features/auth/authStore'

export default function CustomerHomePage() {
  const name = useAuthStore((s) => s.profile?.full_name)
  return (
    <section>
      <h1 className="text-3xl font-bold">Hello, {name?.split(' ')[0] || 'there'}</h1>
      <p className="mt-2 text-sage-700">Service discovery and booking arrive in Sprints 3 and 4.</p>
    </section>
  )
}
```

### `src/features/provider-dashboard/ProviderHomePage.tsx`

```tsx
export default function ProviderHomePage() {
  return (
    <section>
      <h1 className="text-3xl font-bold">Provider dashboard</h1>
      <p className="mt-2 text-sage-700">Onboarding, availability and earnings arrive in Sprint 2.</p>
    </section>
  )
}
```

### `src/features/services/HomePage.tsx`

```tsx
import { Link } from 'react-router-dom'
import { Logo } from '@/components/shared/Logo'
import { APP_TAGLINE } from '@/lib/constants'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-forest-900 text-ivory">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo tone="light" />
        <nav className="flex items-center gap-2 text-sm font-semibold">
          <Link to="/login" className="rounded-lg px-4 py-3 hover:bg-forest-800">Sign in</Link>
          <Link to="/register" className="rounded-lg bg-gold-400 px-4 py-3 text-forest-900 hover:bg-gold-300">Get started</Link>
        </nav>
      </header>
      <section className="mx-auto max-w-6xl px-5 pb-24 pt-20">
        <h1 className="max-w-2xl text-5xl font-bold leading-[1.05] sm:text-6xl">{APP_TAGLINE}</h1>
        <p className="mt-6 max-w-xl text-lg text-sage-300">
          Laundry, cleaning, ironing and more, from vetted providers near you in Narok.
        </p>
        <Link to="/register" className="mt-10 inline-flex min-h-12 items-center rounded-lg bg-gold-400 px-6 font-semibold text-forest-900 hover:bg-gold-300">
          Create a free account
        </Link>
      </section>
    </div>
  )
}
```

### `src/hooks/useCommissionRules.ts`

```ts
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
```

### `src/hooks/useMarket.ts`

```ts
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
```

### `src/index.css`

```css
@import "tailwindcss";

@theme {
  /* Brand palette */
  --color-forest-950: #0A1F1B;
  --color-forest-900: #102D28;
  --color-forest-800: #1A4039;
  --color-forest-700: #265850;
  --color-gold-300: #F2D48E;
  --color-gold-400: #E8B957;
  --color-gold-600: #9A7118; /* gold for text on light backgrounds (AA contrast) */
  --color-ivory: #F7F5EF;
  --color-ivory-200: #EDEAE0;
  --color-sage-100: #E3ECE6;
  --color-sage-300: #A9C2B4;
  --color-sage-500: #527C69;
  --color-sage-700: #3B5E4E;
  --color-danger: #B3261E;

  --font-display: "Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif;
  --font-sans: "Instrument Sans", ui-sans-serif, system-ui, sans-serif;
}

@layer base {
  html { background: var(--color-ivory); color: var(--color-forest-900); }
  body { font-family: var(--font-sans); -webkit-font-smoothing: antialiased; }
  h1, h2, h3 { font-family: var(--font-display); letter-spacing: -0.01em; }
  :focus-visible { outline: 2px solid var(--color-gold-400); outline-offset: 2px; }
}

@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

### `src/lib/constants.ts`

```ts
// Single place for the brand name so a rename is a one-line change.
export const APP_NAME = 'Usafilink'
export const APP_TAGLINE = 'Trusted home help, booked in minutes.'
```

### `src/lib/env.ts`

```ts
import { z } from 'zod'

const schema = z.object({
  VITE_SUPABASE_URL: z.string().url(),
  VITE_SUPABASE_ANON_KEY: z.string().min(20),
  VITE_DEFAULT_MARKET: z.string().length(2).default('KE'),
})

const parsed = schema.safeParse(import.meta.env)

/** Non-null when configuration is missing/invalid. The app shows a setup screen instead of crashing. */
export const envError: string | null = parsed.success
  ? null
  : parsed.error.issues.map((i) => i.path.join('.')).join(', ')

export const env = parsed.success
  ? parsed.data
  : { VITE_SUPABASE_URL: 'http://localhost:54321', VITE_SUPABASE_ANON_KEY: 'missing-anon-key-placeholder', VITE_DEFAULT_MARKET: 'KE' }
```

### `src/lib/queryClient.ts`

```ts
import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
  },
})
```

### `src/lib/supabase.ts`

```ts
import { createClient } from '@supabase/supabase-js'
import { env } from './env'

export const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})
```

### `src/main.tsx`

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

### `src/types/index.ts`

```ts
export type UserRole = 'customer' | 'provider' | 'admin'

export interface Market {
  id: string
  code: string
  name: string
  currency_code: string
  default_locale: string
  supported_locales: string[]
  timezone: string
  phone_country_code: string
  is_active: boolean
}

export interface Profile {
  id: string
  role: UserRole
  full_name: string
  phone: string | null
  market_id: string
  preferred_locale: string
  avatar_url: string | null
  is_suspended: boolean
}

export interface ServiceCategory {
  id: string
  slug: string
  name: string
  description: string | null
  sort_order: number
  is_active: boolean
}

export interface CommissionRule {
  id: string
  market_id: string | null
  service_category_id: string | null
  rate_bps: number
  effective_from: string
  notes: string | null
}
```

### `src/utils/commission.ts`

```ts
/**
 * Commission rates are stored as basis points (1200 = 12.00%) in the database
 * (commission_rules) and resolved server-side per market and category.
 *
 * This helper is for DISPLAY and previews only. The booking's real commission
 * is calculated and frozen by the database when a booking is created/completed,
 * so a later rate change never rewrites history.
 */
export function bpsToPercent(bps: number): string {
  return `${(bps / 100).toFixed(bps % 100 === 0 ? 0 : 2)}%`
}

export function previewCommission(amountMinor: number, rateBps: number) {
  const commissionMinor = Math.round((amountMinor * rateBps) / 10_000)
  return { commissionMinor, providerEarningsMinor: amountMinor - commissionMinor }
}
```

### `src/utils/money.ts`

```ts
/**
 * All money is integer MINOR units (e.g. cents) plus a currency code.
 * Never store or compute with floats. Display is locale-aware via Intl.
 */
export function minorUnitDigits(currency: string, locale = 'en'): number {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2
}

export function formatMoney(amountMinor: number, currency: string, locale = 'en'): string {
  const digits = minorUnitDigits(currency, locale)
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amountMinor / 10 ** digits)
}
```

### `src/utils/phone.ts`

```ts
/** Normalises a Kenyan number (07.., 01.., +254..) to E.164. Extend per market later. */
export function normaliseKenyanPhone(input: string): string {
  const digits = input.replace(/[\s-]/g, '')
  if (digits.startsWith('+254')) return digits
  if (digits.startsWith('254')) return `+${digits}`
  if (digits.startsWith('0')) return `+254${digits.slice(1)}`
  return digits
}

export const KENYAN_PHONE_REGEX = /^(?:\+254|254|0)[17]\d{8}$/
```

### `src/vite-env.d.ts`

```ts
/// <reference types="vite/client" />
```

### `supabase/migrations/0001_foundation.sql`

```sql
-- =====================================================================
-- Usafilink · Migration 0001 · Foundation
-- Markets (currency/locale), profiles + roles, service catalogue, zones,
-- configurable commission rules, and Row Level Security.
-- Money convention (all later tables): bigint MINOR units + currency_code.
-- =====================================================================

create type public.user_role as enum ('customer', 'provider', 'admin');

-- ---------- Markets: multi-country from day one ----------
create table public.markets (
  id                 uuid primary key default gen_random_uuid(),
  code               text not null unique check (code ~ '^[A-Z]{2}$'),      -- ISO 3166-1 alpha-2
  name               text not null,
  currency_code      text not null check (currency_code ~ '^[A-Z]{3}$'),    -- ISO 4217
  default_locale     text not null default 'en',
  supported_locales  text[] not null default array['en'],
  timezone           text not null,                                          -- IANA tz
  phone_country_code text not null,
  is_active          boolean not null default true,
  created_at         timestamptz not null default now()
);

-- ---------- Profiles (1:1 with auth.users) ----------
create table public.profiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  role             public.user_role not null default 'customer',
  full_name        text not null default '',
  phone            text,
  market_id        uuid not null references public.markets(id),
  preferred_locale text not null default 'en',
  avatar_url       text,
  is_suspended     boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index profiles_role_idx on public.profiles(role);

-- ---------- Service catalogue and zones ----------
create table public.service_categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  description text,
  sort_order  int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table public.zones (
  id         uuid primary key default gen_random_uuid(),
  market_id  uuid not null references public.markets(id),
  slug       text not null,
  name       text not null,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  unique (market_id, slug)
);

-- ---------- Commission rules: rates are DATA, not code ----------
-- rate_bps: basis points (1200 = 12.00%).
-- Rules are append-only (no update/delete) so history is auditable.
create table public.commission_rules (
  id                  uuid primary key default gen_random_uuid(),
  market_id           uuid references public.markets(id),             -- null = all markets
  service_category_id uuid references public.service_categories(id),  -- null = all categories
  rate_bps            int not null check (rate_bps between 0 and 10000),
  effective_from      timestamptz not null default now(),
  notes               text,
  created_by          uuid references public.profiles(id),
  created_at          timestamptz not null default now()
);
create index commission_rules_lookup_idx on public.commission_rules(market_id, service_category_id, effective_from desc);

-- ---------- Helper functions ----------
create function public.app_role() returns public.user_role
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'admin' and not is_suspended from public.profiles where id = auth.uid()), false)
$$;

-- Most specific applicable rule wins: (category+market) > category > market > global,
-- then the latest effective_from. Bookings must SNAPSHOT this value when created.
create function public.resolve_commission_bps(p_market uuid, p_category uuid, p_at timestamptz default now())
returns int language sql stable security definer set search_path = public as $$
  select rate_bps
  from public.commission_rules
  where effective_from <= p_at
    and (market_id is null or market_id = p_market)
    and (service_category_id is null or service_category_id = p_category)
  order by (service_category_id is not null) desc, (market_id is not null) desc, effective_from desc
  limit 1
$$;

create function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ---------- New user -> profile. Role is ALWAYS 'customer' here. ----------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_market uuid;
begin
  select id into v_market from public.markets
   where code = upper(coalesce(new.raw_user_meta_data->>'market_code', 'KE')) and is_active;
  if v_market is null then
    select id into v_market from public.markets where code = 'KE';
  end if;

  insert into public.profiles (id, full_name, phone, market_id)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name', ''),
          nullif(new.raw_user_meta_data->>'phone', ''),
          v_market);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Block privilege escalation on profiles ----------
-- Users may edit their own name/phone/locale/avatar, never role, suspension or market.
-- auth.uid() is null for the SQL editor / service role, which stays allowed.
create function public.guard_profile_update() returns trigger language plpgsql as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.role is distinct from old.role
       or new.is_suspended is distinct from old.is_suspended
       or new.market_id is distinct from old.market_id
       or new.id is distinct from old.id then
      raise exception 'You are not allowed to change role, suspension or market';
    end if;
  end if;
  return new;
end $$;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_update();

-- ---------- Row Level Security ----------
alter table public.markets            enable row level security;
alter table public.profiles           enable row level security;
alter table public.service_categories enable row level security;
alter table public.zones              enable row level security;
alter table public.commission_rules   enable row level security;

-- profiles: own row or admin. No insert policy (trigger only) and no delete policy.
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_update_admin on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- catalogue/reference data: public read of active rows, admin writes
create policy markets_read on public.markets for select to anon, authenticated using (is_active or public.is_admin());
create policy markets_admin on public.markets for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy categories_read on public.service_categories for select to anon, authenticated using (is_active or public.is_admin());
create policy categories_admin on public.service_categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy zones_read on public.zones for select to anon, authenticated using (is_active or public.is_admin());
create policy zones_admin on public.zones for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- commission rules: readable when signed in, append-only for admins
create policy commission_read on public.commission_rules for select to authenticated using (true);
create policy commission_insert_admin on public.commission_rules for insert to authenticated
  with check (public.is_admin() and created_by = auth.uid());

-- ---------- Seed data ----------
insert into public.markets (code, name, currency_code, default_locale, supported_locales, timezone, phone_country_code)
values ('KE', 'Kenya', 'KES', 'en-KE', array['en-KE', 'sw-KE'], 'Africa/Nairobi', '+254');

insert into public.service_categories (slug, name, sort_order) values
  ('laundry',            'Laundry',                   1),
  ('house-cleaning',     'House cleaning',            2),
  ('ironing',            'Ironing',                   3),
  ('kitchen-assistance', 'Kitchen assistance',        4),
  ('compound-garden',    'Compound and garden care',  5),
  ('deep-cleaning',      'Deep cleaning',             6),
  ('move-in-out',        'Move-in and move-out cleaning', 7),
  ('post-event',         'Post-event cleaning',       8);

insert into public.zones (market_id, slug, name)
select id, z.slug, z.name from public.markets m
cross join (values ('narok-town', 'Narok Town'), ('maasai-mara-university', 'Maasai Mara University area')) as z(slug, name)
where m.code = 'KE';

-- Global default: 12% (hypothesis). Change by INSERTING a newer rule, not by editing code.
insert into public.commission_rules (rate_bps, notes) values (1200, 'Pilot hypothesis: 12% platform commission');

-- ---------- Bootstrap your first admin (run once in the SQL editor) ----------
-- update public.profiles set role = 'admin' where id = '<your-auth-user-uuid>';
```
