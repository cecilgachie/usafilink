import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { registerSchema, type RegisterValues } from '../schemas'
import { signUp } from '../authApi'
import { normaliseKenyanPhone } from '@/utils/phone'

const ACCOUNT_TYPES = [
  { value: 'customer', title: 'Get help at home', hint: 'Book laundry, cleaning and more.' },
  { value: 'provider', title: 'Offer my services', hint: 'Get verified and receive bookings.' },
] as const

export default function RegisterPage() {
  const [params] = useSearchParams()
  const [formError, setFormError] = useState<string | null>(null)
  const [done, setDone] = useState<RegisterValues['accountType'] | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { accountType: params.get('type') === 'provider' ? 'provider' : 'customer' },
  })

  const onSubmit = async (v: RegisterValues) => {
    setFormError(null)
    try {
      await signUp({ email: v.email, password: v.password, fullName: v.fullName, phone: normaliseKenyanPhone(v.phone), accountType: v.accountType })
      setDone(v.accountType)
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'We could not create your account. Try again.')
    }
  }

  if (done) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle={`We sent a confirmation link. Open it to activate your account, then sign in${done === 'provider' ? ' to start your provider application' : ''}.`}
      >
        <Link to="/login" className="font-medium underline underline-offset-4">Go to sign in</Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Create your account" subtitle="It takes a minute. Choose how you will use Usafilink.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">I want to</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {ACCOUNT_TYPES.map((o) => (
              <label key={o.value} className="cursor-pointer">
                <input type="radio" value={o.value} className="peer sr-only" {...register('accountType')} />
                <span className="flex h-full flex-col gap-1 rounded-lg border border-sage-300 bg-white p-4 transition-colors peer-checked:border-forest-900 peer-checked:bg-sage-100 peer-checked:ring-1 peer-checked:ring-forest-900 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-400">
                  <span className="font-semibold">{o.title}</span>
                  <span className="text-sm text-sage-700">{o.hint}</span>
                </span>
              </label>
            ))}
          </div>
          {errors.accountType && <p className="mt-1.5 text-sm text-danger">Choose how you will use Usafilink</p>}
        </fieldset>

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