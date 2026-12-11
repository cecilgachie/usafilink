import type { LucideIcon } from 'lucide-react'
import { Card } from '@/components/ui/Card'

interface Props { label: string; value: string; hint?: string; icon: LucideIcon; sample?: boolean }

export function StatCard({ label, value, hint, icon: Icon, sample }: Props) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span className="grid size-10 place-items-center rounded-lg bg-sage-100"><Icon className="size-5" aria-hidden /></span>
        {sample && <span className="rounded-full bg-ivory-200 px-2.5 py-0.5 text-xs font-semibold text-sage-700">Sample</span>}
      </div>
      <p className="mt-4 font-display text-3xl font-bold">{value}</p>
      <p className="mt-1 text-sm font-medium">{label}</p>
      {hint && <p className="mt-0.5 text-sm text-sage-700">{hint}</p>}
    </Card>
  )
}