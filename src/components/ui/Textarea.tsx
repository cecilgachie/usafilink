import { forwardRef, useId, type TextareaHTMLAttributes } from 'react'

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> { label: string; error?: string; hint?: string }

export const Textarea = forwardRef<HTMLTextAreaElement, Props>(function Textarea({ label, error, hint, className = '', ...rest }, ref) {
  const id = useId()
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <textarea
        id={id}
        ref={ref}
        rows={4}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-base outline-none focus:border-sage-500 ${error ? 'border-danger' : 'border-sage-300'} ${className}`}
        {...rest}
      />
      {error ? <p id={`${id}-err`} className="text-sm text-danger">{error}</p> : hint ? <p id={`${id}-hint`} className="text-sm text-sage-700">{hint}</p> : null}
    </div>
  )
})