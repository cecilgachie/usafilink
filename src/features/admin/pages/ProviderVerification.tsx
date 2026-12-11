import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { Pagination } from '@/components/ui/Pagination'
import { StatusBadge } from '@/features/provider/components/StatusBadge'
import type { ProviderStatus } from '@/features/provider/types'
import { useMarket } from '@/hooks/useMarket'
import { formatDate } from '@/utils/date'
import { useAdminStats, useApplications } from '../hooks/useAdmin'

const TABS: { key: ProviderStatus | 'all'; label: string }[] = [
  { key: 'pending', label: 'Pending' }, { key: 'approved', label: 'Approved' }, { key: 'rejected', label: 'Rejected' },
  { key: 'suspended', label: 'Suspended' }, { key: 'all', label: 'All' },
]

export default function ProviderVerification() {
  const [tab, setTab] = useState<ProviderStatus | 'all'>('pending')
  const [page, setPage] = useState(1)
  const { data, isLoading, isError, isFetching } = useApplications(tab, page)
  const { data: stats } = useAdminStats()
  const { data: market } = useMarket()
  const locale = market?.default_locale

  const countFor = (k: ProviderStatus | 'all') => stats ? (k === 'all' ? Object.values(stats.providers).reduce((a, b) => a + b, 0) : stats.providers[k]) : undefined

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Provider verification</h1>
        <p className="mt-2 text-sage-700">Review each application, check the documents, then approve or send it back with feedback.</p>
      </div>

      <div role="tablist" aria-label="Application status" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => { setTab(t.key); setPage(1) }}
            className={`min-h-11 rounded-full px-4 text-sm font-semibold ${tab === t.key ? 'bg-forest-900 text-ivory' : 'bg-white hover:bg-sage-100'}`}>
            {t.label}{countFor(t.key) !== undefined && <span className="ml-2 opacity-70">{countFor(t.key)}</span>}
          </button>
        ))}
      </div>

      <Card className={`relative overflow-x-auto p-0 ${isFetching ? 'opacity-70' : ''}`}>
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-sage-100"><tr><th className="p-4">Provider</th><th className="p-4">Phone</th><th className="p-4">Submitted</th><th className="p-4">Status</th><th className="p-4"><span className="sr-only">Action</span></th></tr></thead>
          <tbody>
            {data?.data.map((a) => (
              <tr key={a.id} className="border-t border-ivory-200">
                <td className="p-4"><span className="font-semibold">{a.displayName || a.fullName}</span>{a.displayName && a.fullName && a.displayName !== a.fullName && <><br /><span className="text-sage-700">{a.fullName}</span></>}</td>
                <td className="p-4">{a.phone ?? '—'}</td>
                <td className="p-4">{formatDate(a.submittedAt, locale)}</td>
                <td className="p-4"><StatusBadge status={a.status} /></td>
                <td className="p-4 text-right"><Link to={`/app/admin/providers/${a.id}`} className="font-medium underline underline-offset-4">{a.status === 'pending' ? 'Review' : 'View'}</Link></td>
              </tr>
            ))}
            {isLoading && <tr><td colSpan={5} className="p-8 text-center text-sage-700">Loading…</td></tr>}
            {isError && <tr><td colSpan={5} role="alert" className="p-8 text-center text-danger">Could not load applications.</td></tr>}
            {data && data.data.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-sage-700">Nothing here.</td></tr>}
          </tbody>
        </table>
      </Card>
      {data && <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPage={setPage} />}
    </div>
  )
}