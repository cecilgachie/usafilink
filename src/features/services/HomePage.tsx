import { Link } from 'react-router-dom'
import { Logo } from '@/components/shared/Logo'
import { APP_TAGLINE } from '@/lib/constants'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-forest-900 text-ivory">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo tone="light" />
        <nav className="flex items-center gap-2 text-sm font-semibold">
          <Link to="/login" className="rounded-lg px-4 py-3 hover:bg-forest-800">Sign in</Link>
          <Link to="/register" className="rounded-lg bg-gold-400 px-4 py-3 text-forest-900 hover:bg-gold-300">Get started</Link>
        </nav>
      </header>
      <section className="mx-auto max-w-6xl px-5 pb-24 pt-20">
        <h1 className="max-w-2xl text-5xl font-bold leading-[1.05] sm:text-6xl">{APP_TAGLINE}</h1>
        <p className="mt-6 max-w-xl text-lg text-sage-300">
          Laundry, cleaning, ironing and more, from vetted providers near you in Narok.
        </p>
        <Link to="/register" className="mt-10 inline-flex min-h-12 items-center rounded-lg bg-gold-400 px-6 font-semibold text-forest-900 hover:bg-gold-300">
          Create a free account
        </Link>
      </section>
    </div>
  )
}
