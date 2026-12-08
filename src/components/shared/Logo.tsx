import { APP_NAME } from '@/lib/constants'

export function Logo({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-xl font-bold ${tone === 'light' ? 'text-ivory' : 'text-forest-900'}`}>
      <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-gold-400 text-forest-900">U</span>
      {APP_NAME}
    </span>
  )
}
