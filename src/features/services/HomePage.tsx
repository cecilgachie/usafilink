import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, Check, MapPin, Wallet } from 'lucide-react'
import { Logo } from '@/components/shared/Logo'
import { APP_NAME, APP_TAGLINE } from '@/lib/constants'
import { useAuthStore } from '@/features/auth/authStore'
import { roleHome } from '@/features/auth/roleHome'
import { useCategories } from '@/hooks/useCategories'
import { FALLBACK_SERVICES, serviceMeta } from './serviceMeta'

const gold = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-gold-400 px-6 font-semibold text-forest-900 transition-colors hover:bg-gold-300'
const outline = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-sage-300/50 px-6 font-semibold text-ivory transition-colors hover:bg-forest-800'

function SiteHeader() {
  const profile = useAuthStore((s) => s.profile)
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
      <Link to="/" aria-label={`${APP_NAME} home`}><Logo tone="light" /></Link>
      <nav className="hidden items-center gap-7 text-sm font-medium text-sage-300 md:flex" aria-label="Sections">
        <a href="#services" className="hover:text-ivory">Services</a>
        <a href="#how" className="hover:text-ivory">How it works</a>
        <a href="#providers" className="hover:text-ivory">For providers</a>
      </nav>
      <div className="flex items-center gap-2 text-sm font-semibold">
        {profile ? (
          <Link to={roleHome[profile.role]} className="rounded-lg bg-gold-400 px-4 py-3 text-forest-900 hover:bg-gold-300">Open dashboard</Link>
        ) : (
          <>
            <Link to="/login" className="rounded-lg px-4 py-3 text-ivory hover:bg-forest-800">Sign in</Link>
            <Link to="/register" className="rounded-lg bg-gold-400 px-4 py-3 text-forest-900 hover:bg-gold-300">Get started</Link>
          </>
        )}
      </div>
    </header>
  )
}

/** Illustration of what a booking looks like. Clearly labelled as a sample. */
function SampleBooking() {
  const steps = [
    { label: 'Requested', done: true },
    { label: 'Provider matched', done: true },
    { label: 'Confirmed', done: true, current: true },
    { label: 'Completed', done: false },
  ]
  return (
    <figure className="relative mx-auto w-full max-w-sm lg:ml-auto" aria-label="Sample booking">
      <div aria-hidden className="absolute -inset-3 rotate-2 rounded-2xl bg-forest-800" />
      <div className="relative rounded-2xl bg-white p-6 text-forest-900 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">Sample booking</p>
            <p className="mt-1 font-display text-xl font-bold">House cleaning</p>
          </div>
          <span className="rounded-full bg-sage-100 px-3 py-1 text-xs font-semibold text-sage-700">Confirmed</span>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-sage-700">When</dt><dd className="font-medium">Tomorrow, 9:00 am</dd></div>
          <div><dt className="text-sage-700">Where</dt><dd className="font-medium">Narok Town</dd></div>
        </dl>
        <ol className="mt-5 space-y-3 border-t border-ivory-200 pt-5">
          {steps.map((s) => (
            <li key={s.label} className="flex items-center gap-3 text-sm">
              <span className={`grid size-5 place-items-center rounded-full ${s.done ? 'bg-forest-900 text-ivory' : 'border border-sage-300'}`}>
                {s.done && <Check className="size-3" aria-hidden />}
              </span>
              <span className={s.current ? 'font-semibold' : s.done ? '' : 'text-sage-700'}>{s.label}</span>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  )
}

const STEPS = [
  { n: '1', title: 'Tell us what you need', body: 'Pick a service, choose a time and say where. Add any instructions.' },
  { n: '2', title: 'We match a verified provider', body: 'Providers near you who are free at that time get your request. The first to accept gets the job.' },
  { n: '3', title: 'Relax, then rate', body: 'Your provider arrives, does the work, and you rate the service. Something wrong? Our team steps in.' },
]

const TRUST = [
  { icon: BadgeCheck, title: 'Verified providers', body: 'Our team checks identity and references before a provider can accept bookings.' },
  { icon: MapPin, title: 'Local to you', body: 'Starting in Narok and around Maasai Mara University, so help is close by.' },
  { icon: Wallet, title: 'Clear, simple payment', body: 'Cash during our pilot. M-Pesa is coming soon.' },
]

export default function HomePage() {
  const { data } = useCategories()
  const services = data && data.length > 0 ? data : FALLBACK_SERVICES

  return (
    <div className="bg-ivory">
      {/* Hero */}
      <div className="relative overflow-hidden bg-forest-900 text-ivory">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(var(--color-ivory) 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
        <div className="relative">
          <SiteHeader />
          <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-24 pt-14 lg:grid-cols-[1.15fr_0.85fr] lg:pt-20">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-sage-300/30 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-300">
                <MapPin className="size-3.5" aria-hidden /> Now piloting in Narok
              </p>
              <h1 className="mt-6 max-w-xl text-5xl font-bold leading-[1.04] sm:text-6xl">{APP_TAGLINE}</h1>
              <p className="mt-6 max-w-lg text-lg text-sage-300">
                Laundry, cleaning, ironing and more, from verified providers around Narok and Maasai Mara University.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link to="/register" className={gold}>Find help at home <ArrowRight className="size-4" aria-hidden /></Link>
                <Link to="/register?type=provider" className={outline}>I offer services</Link>
              </div>
            </div>
            <SampleBooking />
          </section>
        </div>
      </div>

      {/* Services */}
      <section id="services" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-20">
        <h2 className="max-w-md text-3xl font-bold sm:text-4xl">Everything your home needs</h2>
        <p className="mt-3 max-w-xl text-sage-700">One place to book the everyday help that keeps life running smoothly.</p>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => {
            const { icon: Icon, blurb } = serviceMeta(s.slug)
            return (
              <li key={s.id} className="rounded-xl border border-ivory-200 bg-white p-5 transition-colors hover:border-sage-300">
                <span className="grid size-11 place-items-center rounded-lg bg-sage-100 text-forest-900"><Icon className="size-5" aria-hidden /></span>
                <h3 className="mt-4 text-lg font-bold">{s.name}</h3>
                {blurb && <p className="mt-1 text-sm text-sage-700">{blurb}</p>}
              </li>
            )
          })}
        </ul>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-6 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="text-3xl font-bold sm:text-4xl">How it works</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n}>
                <span className="font-display text-5xl font-bold text-gold-400">{s.n}</span>
                <h3 className="mt-2 text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-sage-700">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Trust */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="grid gap-6 md:grid-cols-3">
          {TRUST.map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex gap-4">
              <Icon className="mt-1 size-6 shrink-0 text-sage-500" aria-hidden />
              <div>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-1 text-sage-700">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Providers */}
      <section id="providers" className="mx-auto max-w-6xl scroll-mt-6 px-5 pb-20">
        <div className="rounded-2xl bg-forest-900 px-8 py-14 text-ivory sm:px-14">
          <h2 className="max-w-xl text-3xl font-bold sm:text-4xl">Turn your skills into steady work</h2>
          <p className="mt-4 max-w-xl text-sage-300">
            Set your own prices and the areas you cover. We bring you customers, handle bookings and keep a record of your earnings.
          </p>
          <Link to="/register?type=provider" className={`${gold} mt-8`}>Apply as a provider <ArrowRight className="size-4" aria-hidden /></Link>
        </div>
      </section>

      <footer className="border-t border-ivory-200">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-sage-700 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <p>© {new Date().getFullYear()} {APP_NAME}. Narok, Kenya.</p>
        </div>
      </footer>
    </div>
  )
}