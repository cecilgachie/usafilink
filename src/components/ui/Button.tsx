import { forwardRef, type ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'accent' | 'ghost'

const styles: Record<Variant, string> = {
  primary: 'bg-forest-900 text-ivory hover:bg-forest-800',
  accent: 'bg-gold-400 text-forest-900 hover:bg-gold-300',
  ghost: 'bg-transparent text-forest-900 hover:bg-sage-100',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'primary', loading, disabled, className = '', children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}
      {...rest}
    >
      {loading ? 'Please wait…' : children}
    </button>
  )
})
