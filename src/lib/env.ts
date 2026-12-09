import { z } from 'zod'

const schema = z.object({
  VITE_API_URL: z.string().url().transform((v) => v.replace(/\/+$/, '')),
  VITE_DEFAULT_MARKET: z.string().length(2).default('KE'),
})

const parsed = schema.safeParse(import.meta.env)

/** Non-null when configuration is missing/invalid. The app shows a setup screen instead of crashing. */
export const envError: string | null = parsed.success
  ? null
  : parsed.error.issues.map((i) => i.path.join('.')).join(', ')

export const env = parsed.success
  ? parsed.data
  : { VITE_API_URL: 'http://localhost:4000/api/v1', VITE_DEFAULT_MARKET: 'KE' }