import { useRef, useState } from 'react'
import { CheckCircle2, FileText, Upload } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { DOCUMENT_INFO } from '../constants'
import type { DocumentType } from '../types'
import { useApplication, useDeleteDocument, useUploadDocument } from '../hooks/useProvider'
import { errorMessage } from './SaveBar'

const MAX_BYTES = 5 * 1024 * 1024
const ORDER: DocumentType[] = ['national_id', 'selfie', 'reference_letter', 'good_conduct']

export function DocumentsUploader() {
  const { data: app } = useApplication()
  const upload = useUploadDocument()
  const remove = useDeleteDocument()
  const [busy, setBusy] = useState<DocumentType | null>(null)
  const [errors, setErrors] = useState<Partial<Record<DocumentType, string>>>({})
  const inputs = useRef<Partial<Record<DocumentType, HTMLInputElement | null>>>({})

  if (!app) return <p className="text-sage-700">Loading documents…</p>
  const locked = app.status !== 'draft' && app.status !== 'rejected'

  const setError = (t: DocumentType, msg: string | null) => setErrors((e) => ({ ...e, [t]: msg ?? undefined }))

  const onPick = async (type: DocumentType, file: File | undefined) => {
    if (!file) return
    setError(type, null)
    if (file.size > MAX_BYTES) return setError(type, 'That file is too large. The maximum is 5 MB.')
    setBusy(type)
    try { await upload.mutateAsync({ type, file }) } catch (e) { setError(type, errorMessage(e)) } finally { setBusy(null); if (inputs.current[type]) inputs.current[type]!.value = '' }
  }

  return (
    <div className="space-y-4">
      {locked && <p className="rounded-lg bg-ivory-200 px-4 py-3 text-sm">Documents are locked while your application is under review or approved. Contact support if something needs to change.</p>}
      <ul className="space-y-3">
        {ORDER.map((type) => {
          const info = DOCUMENT_INFO[type]
          const doc = app.documents.find((d) => d.type === type)
          return (
            <li key={type} className="rounded-xl border border-ivory-200 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{info.label} <span className={`ml-2 rounded-full px-2 py-0.5 text-xs font-semibold ${info.required ? 'bg-gold-300/50' : 'bg-ivory-200 text-sage-700'}`}>{info.required ? 'Required' : 'Optional'}</span></p>
                  <p className="mt-1 text-sm text-sage-700">{info.hint}</p>
                  {doc && (
                    <p className="mt-2 flex items-center gap-2 text-sm"><CheckCircle2 className="size-4 text-sage-500" aria-hidden /><FileText className="size-4" aria-hidden /><span className="truncate">{doc.originalName}</span></p>
                  )}
                </div>
                {!locked && (
                  <div className="flex gap-2">
                    <input ref={(el) => { inputs.current[type] = el }} type="file" className="sr-only" aria-label={`${doc ? 'Replace' : 'Upload'} ${info.label}`}
                      accept={info.imageOnly ? 'image/jpeg,image/png' : 'image/jpeg,image/png,application/pdf'} onChange={(e) => onPick(type, e.target.files?.[0])} />
                    <Button variant="ghost" loading={busy === type} onClick={() => inputs.current[type]?.click()}><Upload className="size-4" aria-hidden /> {doc ? 'Replace' : 'Upload'}</Button>
                    {doc && <Button variant="ghost" onClick={() => remove.mutate(type, { onError: (e) => setError(type, errorMessage(e)) })}>Remove</Button>}
                  </div>
                )}
              </div>
              {errors[type] && <p role="alert" className="mt-2 text-sm text-danger">{errors[type]}</p>}
            </li>
          )
        })}
      </ul>
      <p className="text-sm text-sage-700">Your documents are stored privately and only our verification team can see them.</p>
    </div>
  )
}