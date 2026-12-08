import { useAuthStore } from '@/features/auth/authStore'

export default function CustomerHomePage() {
  const name = useAuthStore((s) => s.profile?.full_name)
  return (
    <section>
      <h1 className="text-3xl font-bold">Hello, {name?.split(' ')[0] || 'there'}</h1>
      <p className="mt-2 text-sage-700">Service discovery and booking arrive in Sprints 3 and 4.</p>
    </section>
  )
}
