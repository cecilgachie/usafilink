import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, Info } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { usePreferences, useSavePreferences } from '../hooks/usePreferences'
import type { CustomerPreferences } from '../types'

function PreferencesForm({ initial }: { initial: CustomerPreferences }) {
  const save = useSavePreferences()
  const [prefs, setPrefs] = useState(initial)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const change = (patch: Partial<CustomerPreferences>) => {
    setPrefs((p) => ({ ...p, ...patch }))
    setSaved(false)
  }

  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    if (prefs.defaultAddress.length > 200) return setError('Keep the address under 200 characters.')
    setError('')
    save.mutate({ ...prefs, defaultAddress: prefs.defaultAddress.trim() }, { onSuccess: () => setSaved(true) })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <Card className="space-y-4">
        <h2 className="text-xl font-bold">Default address</h2>
        <div className="space-y-1.5">
          <label htmlFor="pref-address" className="block text-sm font-medium">Where do you usually need help?</label>
          <textarea
            id="pref-address" rows={3} value={prefs.defaultAddress} onChange={(e) => change({ defaultAddress: e.target.value })}
            aria-invalid={!!error} aria-describedby={error ? 'pref-address-error' : 'pref-address-hint'}
            className={`min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-base outline-none focus:border-sage-500 ${error ? 'border-danger' : 'border-sage-300'}`}
          />
          {error ? <p id="pref-address-error" className="text-sm text-danger">{error}</p> : <p id="pref-address-hint" className="text-sm text-sage-700">We fill this in on the booking form. You can change it for each booking.</p>}
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-xl font-bold">Notifications</h2>
        <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
          <input type="checkbox" className="size-5 accent-forest-900" checked={prefs.notifyBySms} onChange={(e) => change({ notifyBySms: e.target.checked })} />
          Text me about my bookings
        </label>
        <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
          <input type="checkbox" className="size-5 accent-forest-900" checked={prefs.notifyByPush} onChange={(e) => change({ notifyByPush: e.target.checked })} />
          App notifications
        </label>
        <div className="flex gap-3 rounded-lg border border-gold-400/50 bg-gold-300/20 p-3 text-sm">
          <Info className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden />
          <p>We save your choice now. Notifications start when bookings go live.</p>
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" variant="accent" loading={save.isPending}>Save preferences</Button>
        {saved && <p role="status" className="text-sm font-semibold text-sage-700">Saved.</p>}
        {save.isError && <p role="alert" className="text-sm text-danger">{save.error instanceof Error ? save.error.message : 'We could not save. Try again.'}</p>}
      </div>
    </form>
  )
}

// Route: /app/customer/preferences
export default function PreferencesPage() {
  const { data, isPending, isError } = usePreferences()

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link to="/app/customer" className="inline-flex items-center gap-1 text-sm text-sage-700 hover:underline">
          <ChevronLeft className="size-4" aria-hidden /> Home
        </Link>
        <h1 className="mt-2 text-3xl font-bold">Preferences</h1>
      </div>

      {isPending && <p className="text-sage-700" aria-busy="true">Loading…</p>}
      {isError && <p role="alert" className="text-danger">We could not load your preferences. Refresh the page.</p>}
      {data && <PreferencesForm initial={data} />}
    </section>
  )
}