import { forwardRef, useId, type SelectHTMLAttributes } from 'react'

interface Props extends SelectHTMLAttributes<HTMLSelectElement> { label: string; error?: string }

export const Select = forwardRef<HTMLSelectElement, Props>(function Select({ label, error, className = '', children, ...rest }, ref) {
  const id = useId()
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <select id={id} ref={ref} aria-invalid={!!error} className={`min-h-11 w-full rounded-lg border bg-white px-3 text-base outline-none focus:border-sage-500 ${error ? 'border-danger' : 'border-sage-300'} ${className}`} {...rest}>
        {children}
      </select>
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  )
})