import { Fragment, useState } from 'react'
import { Search } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Pagination } from '@/components/ui/Pagination'
import { useAuthStore } from '@/features/auth/authStore'
import { useDebounced } from '@/hooks/useDebounced'
import { useMarket } from '@/hooks/useMarket'
import { formatDate } from '@/utils/date'
import type { UserRole } from '@/types'
import { useAdminUsers, useSetSuspension } from '../hooks/useAdmin'

const TABS: { key: UserRole | 'all'; label: string }[] = [
  { key: 'customer', label: 'Customers' }, { key: 'provider', label: 'Providers' }, { key: 'admin', label: 'Admins' }, { key: 'all', label: 'Everyone' },
]
const ROLE_LABEL: Record<UserRole, string> = { customer: 'Customer', provider: 'Provider', admin: 'Admin' }

export default function ManageCustomers() {
  const me = useAuthStore((s) => s.profile?.id)
  const [tab, setTab] = useState<UserRole | 'all'>('customer')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const q = useDebounced(search.trim())
  const { data, isLoading, isError, isFetching } = useAdminUsers(tab, q, page)
  const { data: market } = useMarket()
  const setSuspension = useSetSuspension()
  const [acting, setActing] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)

  const submit = async (id: string, suspended: boolean) => {
    setError(null)
    try {
      await setSuspension.mutateAsync({ id, suspended, reason: reason.trim() })
      setActing(null); setReason('')
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not update the account.') }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Customers and accounts</h1>
        <p className="mt-2 text-sage-700">Find an account, and suspend or reinstate it. A reason is always recorded.</p>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div role="tablist" aria-label="Account type" className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => { setTab(t.key); setPage(1) }}
              className={`min-h-11 rounded-full px-4 text-sm font-semibold ${tab === t.key ? 'bg-forest-900 text-ivory' : 'bg-white hover:bg-sage-100'}`}>{t.label}</button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-sage-500" aria-hidden />
          <input type="search" aria-label="Search by name or phone" placeholder="Search name or phone" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="min-h-11 w-full rounded-lg border border-sage-300 bg-white pl-9 pr-3 outline-none focus:border-sage-500" />
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-danger">{error}</p>}

      <Card className={`relative overflow-x-auto p-0 ${isFetching ? 'opacity-70' : ''}`}>
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="bg-sage-100"><tr><th className="p-4">Name</th><th className="p-4">Phone</th><th className="p-4">Type</th><th className="p-4">Joined</th><th className="p-4">Status</th><th className="p-4"><span className="sr-only">Action</span></th></tr></thead>
          <tbody>
            {data?.data.map((u) => (
              <Fragment key={u.id}>
                <tr className="border-t border-ivory-200">
                  <td className="p-4 font-semibold">{u.full_name || '—'}</td>
                  <td className="p-4">{u.phone ?? '—'}</td>
                  <td className="p-4">{ROLE_LABEL[u.role]}</td>
                  <td className="p-4">{formatDate(u.created_at, market?.default_locale)}</td>
                  <td className="p-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${u.is_suspended ? 'bg-danger/10 text-danger' : 'bg-sage-100 text-sage-700'}`}>{u.is_suspended ? 'Suspended' : 'Active'}</span></td>
                  <td className="p-4 text-right">
                    {u.id !== me && <button onClick={() => { setActing(acting === u.id ? null : u.id); setReason(''); setError(null) }} className="font-medium underline underline-offset-4">{u.is_suspended ? 'Reinstate' : 'Suspend'}</button>}
                  </td>
                </tr>
                {acting === u.id && (
                  <tr className="bg-ivory">
                    <td colSpan={6} className="p-4">
                      <div className="flex flex-wrap items-end gap-3">
                        <div className="min-w-60 flex-1"><Input label={`Reason to ${u.is_suspended ? 'reinstate' : 'suspend'} ${u.full_name || 'this account'}`} value={reason} onChange={(e) => setReason(e.target.value)} /></div>
                        <Button onClick={() => submit(u.id, !u.is_suspended)} loading={setSuspension.isPending} disabled={reason.trim().length < 3}>{u.is_suspended ? 'Reinstate account' : 'Suspend account'}</Button>
                        <Button variant="ghost" onClick={() => setActing(null)}>Cancel</Button>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
            {isLoading && <tr><td colSpan={6} className="p-8 text-center text-sage-700">Loading…</td></tr>}
            {isError && <tr><td colSpan={6} role="alert" className="p-8 text-center text-danger">Could not load accounts.</td></tr>}
            {data && data.data.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-sage-700">{q ? 'No one matches that search.' : 'No accounts yet.'}</td></tr>}
          </tbody>
        </table>
      </Card>
      {data && <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPage={setPage} />}
    </div>
  )
}