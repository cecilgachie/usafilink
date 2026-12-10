import { z } from 'zod'
import { KENYAN_PHONE_REGEX } from '@/utils/phone'

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})

export const registerSchema = z
  .object({
    accountType: z.enum(['customer', 'provider']),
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