import { Heart } from 'lucide-react'
import { useCircle, useToggleCircle } from '../hooks/useCircle'
import type { ProviderSummary } from '../types'

export function SaveToCircleButton({ provider }: { provider: Pick<ProviderSummary, 'id' | 'displayName' | 'zones'> }) {
  const { data } = useCircle()
  const toggle = useToggleCircle()
  const saved = data?.some((e) => e.providerId === provider.id) ?? false

  return (
    <div className="space-y-1">
      <button
        type="button"
        aria-pressed={saved}
        disabled={toggle.isPending || data === undefined}
        onClick={() =>
          toggle.mutate({
            providerId: provider.id,
            displayName: provider.displayName,
            area: provider.zones.map((z) => z.name).join(', '),
          })
        }
        className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-sm font-semibold transition-colors disabled:opacity-60 ${
          saved ? 'border-forest-900 bg-forest-900 text-ivory' : 'border-sage-300 bg-white text-forest-900 hover:bg-sage-100'
        }`}
      >
        <Heart className={`size-4 ${saved ? 'fill-current' : ''}`} aria-hidden />
        {saved ? 'In your Circle' : 'Save to my Circle'}
      </button>
      {toggle.isError && <p role="alert" className="text-sm text-danger">We could not update your Circle. Try again.</p>}
    </div>
  )
}