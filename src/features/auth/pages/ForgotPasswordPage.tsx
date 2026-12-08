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
