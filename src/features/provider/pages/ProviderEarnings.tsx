import { BadgeDollarSign, CheckCheck, Percent, Wallet } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { bpsToPercent, previewCommission } from '@/utils/commission'
import { formatMoney } from '@/utils/money'
import { useMarket } from '@/hooks/useMarket'
import { useCommissionRate } from '../hooks/useProvider'
import { StatCard } from '../components/StatCard'
import { SampleBanner } from '../components/SampleBanner'
import { useSampleBookings } from '../data/sampleBookingsStore'

export default function ProviderEarnings() {
  const completed = useSampleBookings((s) => s.bookings).filter((b) => b.status === 'COMPLETED')
  const { data: rate } = useCommissionRate()
  const { data: market } = useMarket()
  const currency = market?.currency_code ?? 'KES'
  const locale = market?.default_locale ?? 'en-KE'
  const bps = rate?.rateBps ?? null
  const money = (m: number) => formatMoney(m, currency, locale)

  const rows = completed.map((b) => ({ b, ...(bps === null ? { commissionMinor: 0, providerEarningsMinor: b.amountMinor } : previewCommission(b.amountMinor, bps)) }))
  const gross = rows.reduce((s, r) => s + r.b.amountMinor, 0)
  const commission = rows.reduce((s, r) => s + r.commissionMinor, 0)
  const net = gross - commission

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Earnings</h1>
      <SampleBanner>These figures come from sample bookings. The commission rate is the real rate set by the platform.</SampleBanner>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={BadgeDollarSign} sample label="Total charged" value={money(gross)} />
        <StatCard icon={Percent} sample label="Platform commission" value={money(commission)} hint={bps !== null ? `${bpsToPercent(bps)} of each job` : undefined} />
        <StatCard icon={Wallet} sample label="Your earnings" value={money(net)} />
        <StatCard icon={CheckCheck} sample label="Jobs completed" value={String(completed.length)} />
      </div>
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead className="bg-sage-100"><tr><th className="p-4">Job</th><th className="p-4">Charged</th><th className="p-4">Commission</th><th className="p-4">You earn</th></tr></thead>
          <tbody>
            {rows.map(({ b, commissionMinor, providerEarningsMinor }) => (
              <tr key={b.id} className="border-t border-ivory-200">
                <td className="p-4"><span className="font-medium">{b.service}</span><br /><span className="text-sage-700">{b.customerFirstName}</span></td>
                <td className="p-4">{money(b.amountMinor)}</td><td className="p-4">{money(commissionMinor)}</td><td className="p-4 font-semibold">{money(providerEarningsMinor)}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-sage-700">No completed jobs yet.</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  )
}