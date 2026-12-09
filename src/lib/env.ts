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