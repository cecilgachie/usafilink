import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { resetSchema, type ResetValues } from '../schemas'
import { updatePassword } from '../authApi'
import { setTokens } from '@/lib/api'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
  })

  // The emailed reset link brings the user here with a short-lived token in the address (#access_token=...).
  const recovery = useMemo(() => {
    const p = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const accessToken = p.get('access_token')
    const refreshToken = p.get('refresh_token')
    const expiresAt = Number(p.get('expires_at')) || null
    return accessToken && refreshToken ? { accessToken, refreshToken, expiresAt } : null
  }, [])

  const onSubmit = async ({ password }: ResetValues) => {
    if (!recovery) return
    setFormError(null)
    try {
      await updatePassword(password, recovery.accessToken)
      window.history.replaceState(null, '', window.location.pathname) // remove the token from the address bar
      setTokens(recovery) // sign the user in with the same link
      navigate('/app', { replace: true })
    } catch {
      setFormError('This reset link has expired or the password was rejected. Request a new link and try again.')
    }
  }

  if (!recovery) {
    return (
      <AuthLayout title="Reset link not valid" subtitle="This link is missing or has expired.">
        <Link to="/forgot-password" className="font-medium underline underline-offset-4">Request a new reset link</Link>
      </AuthLayout>
    )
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