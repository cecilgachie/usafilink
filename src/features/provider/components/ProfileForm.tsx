import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { useApplication, useSaveProfile } from '../hooks/useProvider'
import { SaveBar, errorMessage } from './SaveBar'

const schema = z.object({
  displayName: z.string().trim().min(2, 'Enter your name or business name').max(80),
  bio: z.string().trim().min(20, 'Tell customers a little about you (at least 20 characters)').max(600, 'Keep it under 600 characters'),
  yearsExperience: z.string().regex(/^\d{0,2}$/, 'Enter a number from 0 to 60'),
})
type Values = z.infer<typeof schema>

export function ProfileForm({ onSaved, saveLabel = 'Save profile' }: { onSaved?: () => void; saveLabel?: string }) {
  const { data } = useApplication()
  const save = useSaveProfile()
  const [error, setError] = useState<string | null>(null)

  const { register, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    values: data ? { displayName: data.profile.displayName, bio: data.profile.bio, yearsExperience: data.profile.yearsExperience?.toString() ?? '' } : undefined,
  })

  const onSubmit = async (v: Values) => {
    setError(null)
    try {
      await save.mutateAsync({ displayName: v.displayName, bio: v.bio, yearsExperience: v.yearsExperience === '' ? null : Number(v.yearsExperience) })
      onSaved?.()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <Input label="Name or business name" hint="This is what customers see." error={errors.displayName?.message} {...register('displayName')} />
      <Textarea label="About you" hint="What you do, what you are good at, how you work." error={errors.bio?.message} {...register('bio')} />
      <Input label="Years of experience" inputMode="numeric" className="max-w-40" error={errors.yearsExperience?.message} {...register('yearsExperience')} />
      <SaveBar type="submit" saving={save.isPending} saved={save.isSuccess && !error} error={error} label={saveLabel} />
    </form>
  )
}