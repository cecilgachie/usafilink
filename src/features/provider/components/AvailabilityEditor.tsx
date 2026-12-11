import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { MAX_WINDOWS_PER_DAY, WEEKDAYS } from '../constants'
import { useApplication, useSaveAvailability } from '../hooks/useProvider'
import { SaveBar, errorMessage } from './SaveBar'

interface Win { start: string; end: string }
type Week = Record<number, Win[]>

const toHHMM = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const toMin = (s: string) => { const [h, m] = s.split(':').map(Number); return (h ?? 0) * 60 + (m ?? 0) }
const emptyWeek = (): Week => Object.fromEntries(WEEKDAYS.map((d) => [d.value, [] as Win[]]))

/** First problem in the schedule, in plain words, or null. */
function problem(week: Week): string | null {
  for (const d of WEEKDAYS) {
    const list = [...week[d.value]!].sort((a, b) => toMin(a.start) - toMin(b.start))
    for (let i = 0; i < list.length; i++) {
      const w = list[i]!
      if (!w.start || !w.end) return `${d.label}: fill in both times`
      if (toMin(w.end) <= toMin(w.start)) return `${d.label}: each window must end after it starts`
      if (i > 0 && toMin(w.start) < toMin(list[i - 1]!.end)) return `${d.label}: time windows must not overlap`
    }
  }
  return null
}

export function AvailabilityEditor({ onSaved, saveLabel = 'Save availability' }: { onSaved?: () => void; saveLabel?: string }) {
  const { data: app } = useApplication()
  const save = useSaveAvailability()
  const [week, setWeek] = useState<Week>(emptyWeek())
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const sig = JSON.stringify(app?.availability)
  useEffect(() => {
    if (!app) return
    const w = emptyWeek()
    for (const a of app.availability) w[a.weekday]!.push({ start: toHHMM(a.startMinute), end: toHHMM(a.endMinute) })
    setWeek(w)
  }, [sig]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!app) return <p className="text-sage-700">Loading availability…</p>

  const edit = (fn: (w: Week) => Week) => { setSaved(false); setError(null); setWeek((w) => fn(structuredClone(w))) }
  const setDay = (day: number, list: Win[]) => edit((w) => { w[day] = list; return w })

  const weekdaysNineToFive = () => edit((w) => { for (const d of [1, 2, 3, 4, 5]) w[d] = [{ start: '08:00', end: '17:00' }]; return w })

  const onSave = async () => {
    const p = problem(week)
    if (p) return setError(p)
    try {
      await save.mutateAsync(WEEKDAYS.flatMap((d) => week[d.value]!.map((x) => ({ weekday: d.value, startMinute: toMin(x.start), endMinute: toMin(x.end) }))))
      setSaved(true)
      onSaved?.()
    } catch (e) { setError(errorMessage(e)) }
  }

  const inputCls = 'min-h-11 rounded-lg border border-sage-300 bg-white px-3 outline-none focus:border-sage-500'

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-sage-700">Set the hours you are usually free each week. Customers can only book you inside these times.</p>
        <Button variant="ghost" onClick={weekdaysNineToFive}>Fill Mon–Fri, 8:00–17:00</Button>
      </div>
      <ul className="divide-y divide-ivory-200 overflow-hidden rounded-xl border border-ivory-200 bg-white">
        {WEEKDAYS.map((d) => {
          const list = week[d.value]!
          return (
            <li key={d.value} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
              <label className="flex min-h-11 w-44 shrink-0 cursor-pointer items-center gap-3">
                <input type="checkbox" className="size-5 accent-forest-900" checked={list.length > 0}
                  onChange={(e) => setDay(d.value, e.target.checked ? [{ start: '08:00', end: '17:00' }] : [])} />
                <span className="font-semibold">{d.label}</span>
              </label>
              <div className="flex-1 space-y-2">
                {list.length === 0 && <p className="flex min-h-11 items-center text-sm text-sage-700">Not available</p>}
                {list.map((w, i) => (
                  <div key={i} className="flex flex-wrap items-center gap-2">
                    <input type="time" step={900} aria-label={`${d.label} start time`} className={inputCls} value={w.start}
                      onChange={(e) => setDay(d.value, list.map((x, j) => (j === i ? { ...x, start: e.target.value } : x)))} />
                    <span aria-hidden>to</span>
                    <input type="time" step={900} aria-label={`${d.label} end time`} className={inputCls} value={w.end}
                      onChange={(e) => setDay(d.value, list.map((x, j) => (j === i ? { ...x, end: e.target.value } : x)))} />
                    <button aria-label={`Remove ${d.label} window`} className="grid size-11 place-items-center rounded-lg hover:bg-sage-100"
                      onClick={() => setDay(d.value, list.filter((_, j) => j !== i))}><Trash2 className="size-4" aria-hidden /></button>
                  </div>
                ))}
                {list.length > 0 && list.length < MAX_WINDOWS_PER_DAY && (
                  <button className="inline-flex min-h-11 items-center gap-1 text-sm font-medium underline underline-offset-4"
                    onClick={() => setDay(d.value, [...list, { start: '', end: '' }])}><Plus className="size-4" aria-hidden /> Add another time</button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
      <SaveBar onClick={onSave} saving={save.isPending} saved={saved} error={error} label={saveLabel} />
    </div>
  )
}