import { Info } from 'lucide-react'

export function SampleBanner({ children }: { children?: string }) {
  return (
    <div className="flex gap-3 rounded-lg border border-gold-400/50 bg-gold-300/20 p-4 text-sm">
      <Info className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden />
      <p>{children ?? 'This screen shows sample data so you can see how it will work. Real bookings arrive in a later release.'}</p>
    </div>
  )
}