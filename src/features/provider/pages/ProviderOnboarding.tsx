import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useApplication, useSubmitApplication } from '../hooks/useProvider'
import { ProfileForm } from '../components/ProfileForm'
import { ServicesEditor } from '../components/ServicesEditor'
import { ZonesPicker } from '../components/ZonesPicker'
import { AvailabilityEditor } from '../components/AvailabilityEditor'
import { DocumentsUploader } from '../components/DocumentsUploader'
import { errorMessage } from '../components/SaveBar'
import { StatusBadge } from '../components/StatusBadge'

const TITLES = [
  { title: 'Your profile', help: 'Tell customers who you are.' },
  { title: 'Services and prices', help: 'Choose what you offer and what you charge.' },
  { title: 'Service areas', help: 'Where are you willing to work?' },
  { title: 'Availability', help: 'When are you usually free?' },
  { title: 'Documents', help: 'We verify every provider before they can accept bookings.' },
  { title: 'Review and submit', help: 'Check everything, then send it to our team.' },
]

export default function ProviderOnboarding() {
  const { data: app } = useApplication()
  const submit = useSubmitApplication()
  const [step, setStep] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Start at the first unfinished step (or the review step when everything is done).
  useEffect(() => {
    if (app && step === null) {
      const firstOpen = app.steps.findIndex((s) => !s.done)
      setStep(firstOpen === -1 ? 5 : firstOpen)
    }
  }, [app, step])

  if (!app || step === null) return <p className="text-sage-700">Loading…</p>

  if (app.status !== 'draft' && app.status !== 'rejected') {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Your application</h1>
        <Card>
          <StatusBadge status={app.status} />
          <p className="mt-4 text-sage-700">
            {app.status === 'pending' ? 'Your application is with our team. We will let you know the outcome.' : app.status === 'approved' ? 'You are verified. Nothing more to do here.' : 'Your account is suspended.'}
          </p>
          <Link to="/app/provider" className="mt-4 inline-block font-medium underline underline-offset-4">Back to overview</Link>
        </Card>
      </div>
    )
  }

  const next = () => setStep((s) => Math.min(5, (s ?? 0) + 1))
  const stepDone = (i: number) => (i < 5 ? app.steps[i]?.done ?? false : false)

  const onSubmit = async () => {
    setError(null)
    try { await submit.mutateAsync() } catch (e) { setError(errorMessage(e)) }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Set up your provider account</h1>
        <p className="mt-2 text-sage-700">Each step saves as you go, so you can leave and come back.</p>
      </div>

      <ol className="flex flex-wrap gap-2" aria-label="Setup steps">
        {TITLES.map((t, i) => (
          <li key={t.title}>
            <button
              onClick={() => setStep(i)}
              aria-current={i === step ? 'step' : undefined}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium ${i === step ? 'border-forest-900 bg-forest-900 text-ivory' : 'border-sage-300 bg-white hover:bg-sage-100'}`}
            >
              <span className={`grid size-5 place-items-center rounded-full text-xs ${stepDone(i) ? 'bg-sage-500 text-ivory' : i === step ? 'bg-ivory text-forest-900' : 'bg-ivory-200'}`}>
                {stepDone(i) ? <Check className="size-3" aria-hidden /> : i + 1}
              </span>
              {t.title}
            </button>
          </li>
        ))}
      </ol>

      <Card>
        <h2 className="text-xl font-bold">{TITLES[step]!.title}</h2>
        <p className="mb-6 mt-1 text-sage-700">{TITLES[step]!.help}</p>

        {app.status === 'rejected' && app.reviewNote && step === 5 && (
          <p className="mb-6 rounded-lg bg-danger/10 px-4 py-3 text-sm"><strong>Feedback from our team:</strong> {app.reviewNote}</p>
        )}

        {step === 0 && <ProfileForm onSaved={next} saveLabel="Save and continue" />}
        {step === 1 && <ServicesEditor onSaved={next} saveLabel="Save and continue" />}
        {step === 2 && <ZonesPicker onSaved={next} saveLabel="Save and continue" />}
        {step === 3 && <AvailabilityEditor onSaved={next} saveLabel="Save and continue" />}
        {step === 4 && <DocumentsUploader />}
        {step === 5 && (
          <div className="space-y-5">
            <ul className="space-y-2">
              {app.steps.map((s, i) => (
                <li key={s.key} className="flex items-center justify-between gap-3 rounded-lg bg-ivory px-4 py-3 text-sm">
                  <span className="flex items-center gap-2">{s.done ? <Check className="size-4 text-sage-500" aria-hidden /> : <span className="size-4 rounded-full border border-sage-300" aria-hidden />}{s.label}</span>
                  {!s.done && <button onClick={() => setStep(i)} className="font-medium underline underline-offset-4">Complete</button>}
                </li>
              ))}
            </ul>
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
            <Button onClick={onSubmit} loading={submit.isPending} disabled={!app.canSubmit}>Submit for review</Button>
            {!app.canSubmit && <p className="text-sm text-sage-700">Complete every step above to submit.</p>}
          </div>
        )}
      </Card>

      <div className="flex justify-between">
        <Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
        {step < 5 && <Button variant="ghost" disabled={!stepDone(step) && step !== 4} onClick={next}>{stepDone(step) || step === 4 ? 'Next' : 'Save this step first'}</Button>}
      </div>
    </div>
  )
}