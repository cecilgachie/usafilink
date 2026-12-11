import { useEffect, useState } from 'react'
import { useMarket } from '@/hooks/useMarket'
import { useApplication, useSaveZones, useZones } from '../hooks/useProvider'
import { SaveBar, errorMessage } from './SaveBar'

export function ZonesPicker({ onSaved, saveLabel = 'Save areas' }: { onSaved?: () => void; saveLabel?: string }) {
  const { data: app } = useApplication()
  const { data: market } = useMarket()
  const { data: zones } = useZones(market?.code)
  const save = useSaveZones()
  const [selected, setSelected] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const sig = JSON.stringify(app?.zoneIds)
  useEffect(() => { if (app) setSelected(app.zoneIds) }, [sig]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!zones || !app) return <p className="text-sage-700">Loading areas…</p>

  const toggle = (id: string) => { setSaved(false); setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])) }
  const onSave = async () => {
    setError(null)
    try { await save.mutateAsync(selected); setSaved(true); onSaved?.() } catch (e) { setError(errorMessage(e)) }
  }

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="sr-only">Areas you serve</legend>
        <ul className="grid gap-3 sm:grid-cols-2">
          {zones.map((z) => (
            <li key={z.id}>
              <label className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border bg-white px-4 ${selected.includes(z.id) ? 'border-sage-500' : 'border-ivory-200'}`}>
                <input type="checkbox" className="size-5 accent-forest-900" checked={selected.includes(z.id)} onChange={() => toggle(z.id)} />
                <span className="font-medium">{z.name}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <SaveBar onClick={onSave} saving={save.isPending} saved={saved} error={error} label={saveLabel} />
    </div>
  )
}