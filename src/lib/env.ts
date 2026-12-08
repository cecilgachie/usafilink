import { z } from 'zod'

const schema = z.object({
  VITE_SUPABASE_URL: z.string().url(),
  VITE_SUPABASE_ANON_KEY: z.string().min(20),
  VITE_DEFAULT_MARKET: z.string().length(2).default('KE'),
})

const parsed = schema.safeParse(import.meta.env)

if (!parsed.success) {
  const missing = parsed.error.issues.map((i) => i.path.join('.')).join(', ')
  throw new Error(`Missing or invalid environment variables: ${missing}. Copy .env.example to .env and fill it in.`)
}

export const env = parsed.data
