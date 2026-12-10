import { Circle } from 'lucide-react'
import { useAuthStore } from '@/features/auth/authStore'

const STEPS = [
  { title: 'Choose your services and set your prices', body: 'Pick what you offer and what you charge.' },
  { title: 'Choose the areas you cover', body: 'Narok Town, Maasai Mara University area and more.' },
  { title: 'Upload your verification documents', body: 'ID and references, kept private and seen only by our team.' },
  { title: 'Get verified', body: 'Our team reviews your application. Once approved, you can receive bookings.' },
]

export default function ProviderHomePage() {
  const name = useAuthStore((s) => s.profile?.full_name)
  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Welcome, {name?.split(' ')[0] || 'there'}</h1>
        <p className="mt-2 max-w-xl text-sage-700">Your provider account is created. This is what happens next. The application steps open in our next release, and we will notify you.</p>
      </div>
      <ol className="max-w-2xl divide-y divide-ivory-200 overflow-hidden rounded-xl border border-ivory-200 bg-white">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-4 p-5">
            <Circle className="mt-1 size-5 shrink-0 text-sage-300" aria-hidden />
            <div>
              <h2 className="font-bold">{i + 1}. {s.title}</h2>
              <p className="mt-1 text-sm text-sage-700">{s.body}</p>
            </div>
            <span className="ml-auto self-start whitespace-nowrap rounded-full bg-sage-100 px-3 py-1 text-xs font-semibold text-sage-700">Coming soon</span>
          </li>
        ))}
      </ol>
    </section>
  )
}