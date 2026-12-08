import { forwardRef, useId, type InputHTMLAttributes } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, Props>(function Input({ label, error, hint, className = '', ...rest }, ref) {
  const id = useId()
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <input
        id={id}
        ref={ref}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        className={`min-h-11 w-full rounded-lg border bg-white px-3.5 text-base outline-none transition-colors placeholder:text-sage-500/60 focus:border-sage-500 ${error ? 'border-danger' : 'border-sage-300'} ${className}`}
        {...rest}
      />
      {error ? (
        <p id={`${id}-err`} className="text-sm text-danger">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-sage-700">{hint}</p>
      ) : null}
    </div>
  )
})
