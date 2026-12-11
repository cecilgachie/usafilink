import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { useCommissionRules } from '@/hooks/useCommissionRules'
import { useMarket } from '@/hooks/useMarket'
import { bpsToPercent } from '@/utils/commission'
import { formatDate } from '@/utils/date'
import { useAdminCategories, useCategoryMutations, useCreateCommissionRule } from '../hooks/useAdmin'

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Try again.')

function Categories() {
  const { data: categories, isLoading } = useAdminCategories()
  const { create, update } = useCategoryMutations()
  const [name, setName] = useState('')
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Shown instantly while a toggle is being saved; dropped when the save finishes (or fails and rolls back).
  const [pendingActive, setPendingActive] = useState<Record<string, boolean>>({})

  const toggleActive = (id: string, isActive: boolean) => {
    setPendingActive((p) => ({ ...p, [id]: isActive }))
    void run(() => update.mutateAsync({ id, isActive })).finally(() => setPendingActive((p) => { const { [id]: _drop, ...rest } = p; return rest }))
  }

  const run = async (fn: () => Promise<unknown>, after?: () => void) => {
    setError(null)
    try { await fn(); after?.() } catch (e) { setError(msg(e)) }
  }

  return (
    <Card>
      <h2 className="text-xl font-bold">Service categories</h2>
      <p className="mt-1 text-sm text-sage-700">Turning a service off hides it from customers and new provider setups. Existing provider prices are kept.</p>
      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
      <ul className="mt-4 divide-y divide-ivory-200">
        {isLoading && <li className="py-3 text-sage-700">Loading…</li>}
        {categories?.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            {editing?.id === c.id ? (
              <form className="flex flex-1 flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); void run(() => update.mutateAsync({ id: c.id, name: editing.name.trim() }), () => setEditing(null)) }}>
                <div className="min-w-48 flex-1"><Input label="Service name" value={editing.name} onChange={(e) => setEditing({ id: c.id, name: e.target.value })} /></div>
                <Button type="submit" loading={update.isPending} disabled={editing.name.trim().length < 2}>Save</Button>
                <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
              </form>
            ) : (
              <>
                <div className={(pendingActive[c.id] ?? c.isActive) ? '' : 'text-sage-700'}>
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-xs">{c.slug}{c.isActive ? '' : ' · hidden'}</p>
                </div>
                <div className="flex items-center gap-4">
                  <button onClick={() => setEditing({ id: c.id, name: c.name })} className="text-sm font-medium underline underline-offset-4">Rename</button>
                  <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium">
                    <input type="checkbox" className="size-5 accent-forest-900" checked={pendingActive[c.id] ?? c.isActive} onChange={(e) => toggleActive(c.id, e.target.checked)} />
                    Active
                  </label>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
      <form className="mt-4 flex flex-wrap items-end gap-3 border-t border-ivory-200 pt-4" onSubmit={(e) => { e.preventDefault(); void run(() => create.mutateAsync({ name: name.trim() }), () => setName('')) }}>
        <div className="min-w-48 flex-1"><Input label="Add a service" placeholder="e.g. Window cleaning" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <Button type="submit" loading={create.isPending} disabled={name.trim().length < 2}>Add service</Button>
      </form>
    </Card>
  )
}

function Commission() {
  const { data: rules, isLoading } = useCommissionRules()
  const { data: categories } = useAdminCategories()
  const { data: market } = useMarket()
  const create = useCreateCommissionRule()
  const [percent, setPercent] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [scopeMarket, setScopeMarket] = useState(false)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const pct = Number(percent)
  const valid = percent.trim() !== '' && Number.isFinite(pct) && pct >= 0 && pct <= 100
  const scopeLabel = (r: { market_id: string | null; service_category_id: string | null }) => {
    const cat = r.service_category_id ? categories?.find((c) => c.id === r.service_category_id)?.name ?? 'One service' : 'All services'
    const where = r.market_id ? (r.market_id === market?.id ? market.name : 'One market') : 'all markets'
    return `${cat} · ${where}`
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(null); setSaved(false)
    try {
      await create.mutateAsync({ rateBps: Math.round(pct * 100), marketId: scopeMarket && market ? market.id : null, serviceCategoryId: categoryId || null, notes: notes.trim() || undefined })
      setPercent(''); setNotes(''); setSaved(true)
    } catch (err) { setError(msg(err)) }
  }

  return (
    <Card>
      <h2 className="text-xl font-bold">Commission</h2>
      <p className="mt-1 text-sm text-sage-700">The platform keeps this share of each completed booking. A new rule applies to future bookings only. The most specific rule wins: a service in a market, then a service, then a market, then the default. Rules are never edited, only added, so there is always a history.</p>

      <div className="mt-4 overflow-x-auto rounded-lg border border-ivory-200">
        <table className="w-full min-w-[30rem] text-left text-sm">
          <thead className="bg-sage-100"><tr><th className="p-3">Applies to</th><th className="p-3">Rate</th><th className="p-3">From</th><th className="p-3">Note</th></tr></thead>
          <tbody>
            {isLoading && <tr><td colSpan={4} className="p-4 text-sage-700">Loading…</td></tr>}
            {rules?.map((r, i) => (
              <tr key={r.id} className="border-t border-ivory-200">
                <td className="p-3">{scopeLabel(r)}{i === 0 && <span className="ml-2 rounded-full bg-sage-100 px-2 py-0.5 text-xs font-semibold text-sage-700">Newest</span>}</td>
                <td className="p-3 font-semibold">{bpsToPercent(r.rate_bps)}</td>
                <td className="p-3">{formatDate(r.effective_from, market?.default_locale)}</td>
                <td className="p-3 text-sage-700">{r.notes ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form onSubmit={submit} className="mt-6 grid gap-4 border-t border-ivory-200 pt-5 sm:grid-cols-2">
        <h3 className="font-bold sm:col-span-2">Add a rule</h3>
        <Input label="Rate (%)" inputMode="decimal" placeholder="12" value={percent} onChange={(e) => { setPercent(e.target.value); setSaved(false) }} error={percent && !valid ? 'Enter a number from 0 to 100' : undefined} />
        <Select label="Service" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">All services</option>
          {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        <Select label="Market" value={scopeMarket ? 'one' : 'all'} onChange={(e) => setScopeMarket(e.target.value === 'one')}>
          <option value="all">All markets</option>
          {market && <option value="one">{market.name} only</option>}
        </Select>
        <Input label="Note (optional)" maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} />
        <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
          <Button type="submit" loading={create.isPending} disabled={!valid}>Add rule</Button>
          <p role="status" aria-live="polite" className={`text-sm ${error ? 'text-danger' : 'text-sage-700'}`}>{error ?? (saved ? 'Rule added' : '')}</p>
        </div>
      </form>
    </Card>
  )
}

export default function ManageServices() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Services and pricing</h1>
      <Categories />
      <Commission />
    </div>
  )
}