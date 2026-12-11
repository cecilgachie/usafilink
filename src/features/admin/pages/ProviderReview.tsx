import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, FileText, RefreshCw } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { StatusBadge } from '@/features/provider/components/StatusBadge'
import { DOCUMENT_INFO, PRICING_UNIT_SUFFIX, WEEKDAYS } from '@/features/provider/constants'
import { useMarket } from '@/hooks/useMarket'
import { formatDate, formatDateTime, minutesToHHMM } from '@/utils/date'
import { formatMoney } from '@/utils/money'
import { useApplicationDetail, useReviewApplication } from '../hooks/useAdmin'
import type { ReviewDecision } from '../types'

const mb = (n: number) => `${(n / 1024 / 1024).toFixed(1)} MB`

export default function ProviderReview() {
  const { id = '' } = useParams()
  const { data: a, isLoading, isError, refetch, isFetching } = useApplicationDetail(id)
  const review = useReviewApplication(id)
  const { data: market } = useMarket()
  const locale = market?.default_locale ?? 'en-KE'
  const [note, setNote] = useState('')
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  if (isLoading) return <p className="text-sage-700">Loading application…</p>
  if (isError || !a) return <p role="alert" className="text-danger">We could not load this application. <Link to="/app/admin/providers" className="underline">Back to the list</Link></p>

  const decide = async (decision: ReviewDecision) => {
    setMessage(null)
    try {
      await review.mutateAsync({ decision, note: note.trim() })
      setNote('')
      setMessage({ ok: true, text: { approve: 'Application approved.', reject: 'Application sent back with your feedback.', suspend: 'Provider suspended.', reinstate: 'Provider reinstated.' }[decision] })
    } catch (e) {
      setMessage({ ok: false, text: e instanceof Error ? e.message : 'Could not save the decision.' })
    }
  }

  const needNote = note.trim().length < 3
  const requiredDocs = (['national_id', 'selfie'] as const).filter((t) => !a.documents.some((d) => d.type === t))
  const days = WEEKDAYS.map((d) => ({ ...d, windows: a.availability.filter((w) => w.weekday === d.value) })).filter((d) => d.windows.length > 0)

  return (
    <div className="space-y-6">
      <Link to="/app/admin/providers" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline"><ArrowLeft className="size-4" aria-hidden /> All applications</Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold">{a.displayName || a.fullName}</h1>
        <StatusBadge status={a.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0 space-y-6">
          <Card>
            <h2 className="text-xl font-bold">About</h2>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-sage-700">Account name</dt><dd className="font-medium">{a.fullName || '—'}</dd></div>
              <div><dt className="text-sage-700">Phone</dt><dd className="font-medium">{a.phone ?? '—'}</dd></div>
              <div><dt className="text-sage-700">Experience</dt><dd className="font-medium">{a.yearsExperience !== null ? `${a.yearsExperience} years` : '—'}</dd></div>
              <div><dt className="text-sage-700">Submitted</dt><dd className="font-medium">{formatDateTime(a.submittedAt, locale)}</dd></div>
            </dl>
            <p className="mt-4 whitespace-pre-wrap rounded-lg bg-ivory px-4 py-3 text-sm">{a.bio || 'No description.'}</p>
          </Card>

          <Card className="overflow-x-auto">
            <h2 className="text-xl font-bold">Services and prices</h2>
            {a.services.length === 0 ? <p className="mt-3 text-sage-700">None added.</p> : (
              <table className="mt-4 w-full min-w-[26rem] text-left text-sm">
                <thead><tr className="text-sage-700"><th className="pb-2 font-medium">Service</th><th className="pb-2 font-medium">Price</th><th className="pb-2 font-medium">Note</th></tr></thead>
                <tbody>{a.services.map((s) => (
                  <tr key={s.categoryName} className="border-t border-ivory-200"><td className="py-3 font-medium">{s.categoryName}</td><td className="py-3">{formatMoney(s.priceMinor, s.currencyCode, locale)} {PRICING_UNIT_SUFFIX[s.pricingUnit]}</td><td className="py-3 text-sage-700">{s.description || '—'}</td></tr>
                ))}</tbody>
              </table>
            )}
          </Card>

          <Card>
            <h2 className="text-xl font-bold">Areas and availability</h2>
            <p className="mt-3 text-sm">{a.zones.length ? a.zones.map((z) => z.name).join(', ') : 'No areas chosen.'}</p>
            <ul className="mt-3 space-y-1 text-sm">
              {days.map((d) => <li key={d.value}><span className="inline-block w-28 font-medium">{d.label}</span>{d.windows.map((w) => `${minutesToHHMM(w.startMinute)}–${minutesToHHMM(w.endMinute)}`).join(', ')}</li>)}
              {days.length === 0 && <li className="text-sage-700">No hours set.</li>}
            </ul>
          </Card>

          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">Documents</h2>
              <Button variant="ghost" onClick={() => void refetch()} loading={isFetching}><RefreshCw className="size-4" aria-hidden /> Refresh links</Button>
            </div>
            <p className="mt-1 text-sm text-sage-700">Links open the private file and expire after 2 minutes.</p>
            {requiredDocs.length > 0 && <p role="alert" className="mt-3 rounded-lg bg-danger/10 px-4 py-3 text-sm">Missing required: {requiredDocs.map((t) => DOCUMENT_INFO[t].label).join(', ')}</p>}
            <ul className="mt-4 space-y-3">
              {a.documents.map((d) => (
                <li key={d.type} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-ivory-200 p-4">
                  <div className="flex min-w-0 items-center gap-3"><FileText className="size-5 shrink-0 text-sage-500" aria-hidden />
                    <div className="min-w-0"><p className="font-medium">{DOCUMENT_INFO[d.type].label}</p><p className="truncate text-sm text-sage-700">{d.originalName} · {mb(d.sizeBytes)} · uploaded {formatDate(d.uploadedAt, locale)}</p></div></div>
                  {d.url ? <a href={d.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-forest-900 px-4 text-sm font-semibold text-ivory hover:bg-forest-800">Open <ExternalLink className="size-4" aria-hidden /></a> : <span className="text-sm text-danger">Link unavailable</span>}
                </li>
              ))}
              {a.documents.length === 0 && <li className="text-sage-700">No documents uploaded.</li>}
            </ul>
          </Card>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <Card>
            <h2 className="text-xl font-bold">Decision</h2>
            {a.reviewNote && <p className="mt-3 rounded-lg bg-ivory px-4 py-3 text-sm"><strong>Last note{a.reviewedAt ? ` (${formatDate(a.reviewedAt, locale)})` : ''}:</strong> {a.reviewNote}</p>}

            {(a.status === 'draft' || a.status === 'rejected') && <p className="mt-4 text-sm text-sage-700">{a.status === 'draft' ? 'The provider has not submitted this application yet.' : 'Waiting for the provider to make changes and resubmit.'}</p>}

            {a.status !== 'draft' && a.status !== 'rejected' && (
              <div className="mt-4 space-y-4">
                <Textarea label={a.status === 'pending' ? 'Note to the provider' : 'Note'} rows={4} value={note} onChange={(e) => setNote(e.target.value)}
                  hint={a.status === 'pending' ? 'Required when rejecting. The provider will see it.' : a.status === 'approved' ? 'Required to suspend. The provider will see it.' : 'Optional.'} />
                <div className="flex flex-wrap gap-2">
                  {a.status === 'pending' && <>
                    <Button onClick={() => decide('approve')} loading={review.isPending} disabled={requiredDocs.length > 0}>Approve</Button>
                    <Button variant="ghost" onClick={() => decide('reject')} disabled={needNote || review.isPending}>Reject</Button>
                  </>}
                  {a.status === 'approved' && <Button variant="ghost" onClick={() => decide('suspend')} disabled={needNote || review.isPending}>Suspend provider</Button>}
                  {a.status === 'suspended' && <Button onClick={() => decide('reinstate')} loading={review.isPending}>Reinstate provider</Button>}
                </div>
              </div>
            )}
            {message && <p role={message.ok ? 'status' : 'alert'} className={`mt-4 text-sm ${message.ok ? 'text-sage-700' : 'text-danger'}`}>{message.text}</p>}
          </Card>
        </aside>
      </div>
    </div>
  )
}