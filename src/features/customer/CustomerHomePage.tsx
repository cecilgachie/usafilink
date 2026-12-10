import { Info } from 'lucide-react'
import { useAuthStore } from '@/features/auth/authStore'
import { useCategories } from '@/hooks/useCategories'
import { FALLBACK_SERVICES, serviceMeta } from '@/features/services/serviceMeta'

export default function CustomerHomePage() {
  const name = useAuthStore((s) => s.profile?.full_name)
  const { data } = useCategories()
  const services = data && data.length > 0 ? data : FALLBACK_SERVICES

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Hello, {name?.split(' ')[0] || 'there'}</h1>
        <p className="mt-2 text-sage-700">What do you need help with?</p>
      </div>

      <div className="flex gap-3 rounded-lg border border-gold-400/50 bg-gold-300/20 p-4 text-sm">
        <Info className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden />
        <p>Booking opens soon. We are onboarding verified providers in Narok first, so you can see what will be available.</p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((s) => {
          const { icon: Icon, blurb } = serviceMeta(s.slug)
          return (
            <li key={s.id} className="rounded-xl border border-ivory-200 bg-white p-5">
              <span className="grid size-11 place-items-center rounded-lg bg-sage-100"><Icon className="size-5" aria-hidden /></span>
              <h2 className="mt-4 text-lg font-bold">{s.name}</h2>
              {blurb && <p className="mt-1 text-sm text-sage-700">{blurb}</p>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}