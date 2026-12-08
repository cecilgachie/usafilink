import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '@/components/shared/Logo'
import { APP_TAGLINE } from '@/lib/constants'

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="hidden flex-col justify-between bg-forest-900 p-12 text-ivory lg:flex">
        <Link to="/"><Logo tone="light" /></Link>
        <p className="max-w-sm font-display text-4xl font-bold leading-tight">{APP_TAGLINE}</p>
        <p className="max-w-sm text-sm text-sage-300">Every provider is vetted by our team before they can accept a booking.</p>
      </aside>
      <main className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="text-3xl font-bold">{title}</h1>
          {subtitle && <p className="mt-2 text-sage-700">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}
