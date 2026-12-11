import { useEffect, useState } from 'react'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { useCategories } from '@/hooks/useCategories'
import { fromMinor, toMinor } from '@/utils/money'
import { serviceMeta } from '@/features/services/serviceMeta'
import { PRICING_UNIT_LABEL } from '../constants'
import type { PricingUnit } from '../types'
import { useApplication, useDeleteService, useSaveService } from '../hooks/useProvider'
import { SaveBar, errorMessage } from './SaveBar'

interface Row { enabled: boolean; unit: PricingUnit; price: string; description: string }

export function ServicesEditor({ onSaved, saveLabel = 'Save services' }: { onSaved?: () => void; saveLabel?: string }) {
  const { data: app } = useApplication()
  const { data: categories } = useCategories()
  const saveService = useSaveService()
  const deleteService = useDeleteService()
  const [rows, setRows] = useState<Record<string, Row>>({})
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  const sig = JSON.stringify([categories?.map((c) => c.id), app?.services])
  useEffect(() => {
    if (!app || !categories) return
    const next: Record<string, Row> = {}
    for (const c of categories) {
      const s = app.services.find((x) => x.categoryId === c.id)
      next[c.id] = s
        ? { enabled: true, unit: s.pricingUnit, price: String(fromMinor(s.priceMinor, s.currencyCode)), description: s.description }
        : { enabled: false, unit: 'fixed', price: '', description: '' }
    }
    setRows(next)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig])

  if (!app || !categories) return <p className="text-sage-700">Loading services…</p>
  const currency = app.currencyCode
  const patch = (id: string, p: Partial<Row>) => { setSaved(false); setRows((r) => ({ ...r, [id]: { ...r[id]!, ...p } })) }

  const save = async () => {
    setError(null); setSaved(false)
    const errs: Record<string, string> = {}
    for (const c of categories) {
      const r = rows[c.id]
      if (r?.enabled && toMinor(r.price, currency) === null) errs[c.id] = 'Enter a price above zero'
    }
    setRowErrors(errs)
    if (Object.keys(errs).length > 0) return

    setSaving(true)
    try {
      for (const c of categories) {
        const r = rows[c.id]!
        const existing = app.services.some((s) => s.categoryId === c.id)
        if (r.enabled) await saveService.mutateAsync({ categoryId: c.id, pricingUnit: r.unit, priceMinor: toMinor(r.price, currency)!, description: r.description.trim() })
        else if (existing) await deleteService.mutateAsync(c.id)
      }
      setSaved(true)
      onSaved?.()
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <ul className="space-y-3">
        {categories.map((c) => {
          const r = rows[c.id]
          if (!r) return null
          const { icon: Icon } = serviceMeta(c.slug)
          return (
            <li key={c.id} className={`rounded-xl border bg-white p-4 transition-colors ${r.enabled ? 'border-sage-500' : 'border-ivory-200'}`}>
              <label className="flex min-h-11 cursor-pointer items-center gap-3">
                <input type="checkbox" checked={r.enabled} onChange={(e) => patch(c.id, { enabled: e.target.checked })} className="size-5 accent-forest-900" />
                <Icon className="size-5 text-sage-500" aria-hidden />
                <span className="font-semibold">{c.name}</span>
              </label>
              {r.enabled && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Select label="How do you charge?" value={r.unit} onChange={(e) => patch(c.id, { unit: e.target.value as PricingUnit })}>
                    {(Object.keys(PRICING_UNIT_LABEL) as PricingUnit[]).map((u) => <option key={u} value={u}>{PRICING_UNIT_LABEL[u]}</option>)}
                  </Select>
                  <Input label={`Price (${currency})`} inputMode="decimal" value={r.price} onChange={(e) => patch(c.id, { price: e.target.value })} error={rowErrors[c.id]} />
                  <div className="sm:col-span-2">
                    <Input label="Note for customers (optional)" maxLength={300} value={r.description} onChange={(e) => patch(c.id, { description: e.target.value })} />
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <SaveBar onClick={save} saving={saving} saved={saved} error={error} label={saveLabel} />
    </div>
  )
}