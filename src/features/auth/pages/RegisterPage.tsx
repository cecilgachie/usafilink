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
