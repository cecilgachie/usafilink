import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { SampleBanner } from '@/features/provider/components/SampleBanner'
import { useMarket } from '@/hooks/useMarket'
import { formatDateTime } from '@/utils/date'
import { formatMoney } from '@/utils/money'
import { sampleAdminBookings, type SampleStatus } from '../data/mockAdminBookings'

const LABEL: Record<SampleStatus, string> = { REQUESTED: 'Requested', ASSIGNED: 'Offered', CONFIRMED: 'Confirmed', IN_PROGRESS: 'In progress', COMPLETED: 'Completed', CANCELLED: 'Cancelled', DISPUTED: 'Disputed' }
const FILTERS: (SampleStatus | 'ALL')[] = ['ALL', 'ASSIGNED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'DISPUTED', 'CANCELLED']

export default function ManageBookings() {
  const [filter, setFilter] = useState<SampleStatus | 'ALL'>('ALL')
  const { data: market } = useMarket()
  const rows = sampleAdminBookings.filter((b) => filter === 'ALL' || b.status === filter)

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Bookings</h1>
      <SampleBanner>This table shows sample bookings so you can see the layout. Real bookings, reassigning providers and resolving disputes arrive with the booking engine.</SampleBanner>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Booking status">
        {FILTERS.map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className={`min-h-11 rounded-full px-4 text-sm font-semibold ${filter === f ? 'bg-forest-900 text-ivory' : 'bg-white hover:bg-sage-100'}`}>{f === 'ALL' ? 'All' : LABEL[f]}</button>
        ))}
      </div>
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[46rem] text-left text-sm">
          <thead className="bg-sage-100"><tr><th className="p-4">Booking</th><th className="p-4">Customer</th><th className="p-4">Provider</th><th className="p-4">When</th><th className="p-4">Amount</th><th className="p-4">Status</th></tr></thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id} className="border-t border-ivory-200">
                <td className="p-4"><span className="font-semibold">{b.service}</span><br /><span className="text-sage-700">{b.id}</span></td>
                <td className="p-4">{b.customer}</td><td className="p-4">{b.provider}</td>
                <td className="p-4">{formatDateTime(b.startsAt, market?.default_locale)}</td>
                <td className="p-4">{formatMoney(b.amountMinor, b.currencyCode, market?.default_locale)}</td>
                <td className="p-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${b.status === 'DISPUTED' ? 'bg-danger/10 text-danger' : 'bg-sage-100 text-sage-700'}`}>{LABEL[b.status]}</span></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-sage-700">No sample bookings with this status.</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  )
}