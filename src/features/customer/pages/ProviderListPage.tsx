import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Select } from '@/components/ui/Select'
import { useCategories } from '@/hooks/useCategories'
import { useMarket } from '@/hooks/useMarket'
import { useZones } from '@/features/provider/hooks/useProvider'
import { toMinor } from '@/utils/money'
import { useProviders } from '../hooks/useProviders'
import { ProviderCard } from '../components/ProviderCard'
import type { ProviderQuery, ProviderSort, WorkLocation } from '../types'

const PAGE_SIZE = 12
const PRICE_STEPS = [500, 1000, 2000, 5000] // KES
const SORTS: ProviderSort[] = ['recommended', 'price_low', 'price_high']
const WHERE: Record<string, WorkLocation> = { home: 'at_customer_home', place: 'at_provider_place' }

/** Filters live in the URL: /app/customer/services/laundry?zone=narok-town&where=home&max=1000&today=1 */
function readQuery(slug: string | undefined, p: URLSearchParams): ProviderQuery {
  const max = Number(p.get('max'))
  const page = Number(p.get('page'))
  const sort = p.get('sort') as ProviderSort | null
  return {
    service: slug && slug !== 'all' ? slug : undefined,
    zone: p.get('zone') || undefined,
    where: WHERE[p.get('where') ?? ''],
    maxPriceMinor: Number.isInteger(max) && max > 0 ? toMinor(max, 'KES') ?? undefined : undefined,
    worksToday: p.get('today') === '1' || undefined,
    sort: sort && SORTS.includes(sort) ? sort : undefined,
    page: Number.isInteger(page) && page > 1 ? page : 1,
    pageSize: PAGE_SIZE,
  }
}

function writeParams(f: { zone?: string; where?: string; max?: string; today?: boolean; sort?: string; page?: number }): URLSearchParams {
  const p = new URLSearchParams()
  if (f.zone) p.set('zone', f.zone)
  if (f.where) p.set('where', f.where)
  if (f.max) p.set('max', f.max)
  if (f.today) p.set('today', '1')
  if (f.sort && f.sort !== 'recommended') p.set('sort', f.sort)
  if (f.page && f.page > 1) p.set('page', String(f.page))
  return p
}

export default function ProviderListPage() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const query = readQuery(slug, params)

  const categories = useCategories()
  const { data: market } = useMarket()
  const zones = useZones(market?.code)
  const results = useProviders(query)

  const category = categories.data?.find((c) => c.slug === slug)
  const unknownService = categories.isSuccess && slug !== 'all' && !category
  const title = slug === 'all' ? 'All helpers' : category?.name ?? 'Helpers'

  const current = {
    zone: params.get('zone') ?? '',
    where: params.get('where') ?? '',
    max: params.get('max') ?? '',
    today: params.get('today') === '1',
    sort: params.get('sort') ?? 'recommended',
  }
  const change = (patch: Partial<typeof current>) => setParams(writeParams({ ...current, ...patch, page: 1 }), { replace: true })
  const goToPage = (page: number) => setParams(writeParams({ ...current, page }))
  const clear = () => setParams(new URLSearchParams(), { replace: true })
  const filtered = Boolean(current.zone || current.where || current.max || current.today)

  if (unknownService) {
    return (
      <section className="space-y-4">
        <h1 className="text-3xl font-bold">We do not offer that service yet</h1>
        <Link to="/app/customer" className="font-semibold underline">See all services</Link>
      </section>
    )
  }

  const data = results.data
  const lastPage = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1

  return (
    <section className="space-y-6">
      <div>
        <Link to="/app/customer" className="inline-flex items-center gap-1 text-sm text-sage-700 hover:underline">
          <ChevronLeft className="size-4" aria-hidden /> All services
        </Link>
        <h1 className="mt-2 text-3xl font-bold">{title}</h1>
        <p className="mt-2 text-sage-700">Verified helpers, reviewed by our team.</p>
      </div>

      <Card>
        <form className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Filter helpers" onSubmit={(e) => e.preventDefault()}>
          <Select label="Area" value={current.zone} onChange={(e) => change({ zone: e.target.value })}>
            <option value="">Any area</option>
            {zones.data?.map((z) => <option key={z.id} value={z.slug}>{z.name}</option>)}
          </Select>
          <Select label="Where the work happens" value={current.where} onChange={(e) => change({ where: e.target.value })}>
            <option value="">Anywhere</option>
            <option value="home">At my home</option>
            <option value="place">At her place</option>
          </Select>
          <Select label="Price up to" value={current.max} onChange={(e) => change({ max: e.target.value })}>
            <option value="">Any price</option>
            {PRICE_STEPS.map((n) => <option key={n} value={n}>KES {n.toLocaleString('en-KE')}</option>)}
          </Select>
          <Select label="Sort by" value={current.sort} onChange={(e) => change({ sort: e.target.value })}>
            <option value="recommended">Recommended</option>
            <option value="price_low">Price: low to high</option>
            <option value="price_high">Price: high to low</option>
          </Select>
          <label className="flex min-h-11 items-center gap-3 text-sm font-medium sm:col-span-2 lg:col-span-4">
            <input type="checkbox" className="size-5 accent-forest-900" checked={current.today} onChange={(e) => change({ today: e.target.checked })} />
            Works today
          </label>
        </form>
      </Card>

      <div aria-live="polite" aria-busy={results.isFetching}>
        {results.isPending && <p className="text-sage-700">Finding helpers…</p>}

        {results.isError && (
          <Card role="alert" className="space-y-3">
            <p>{results.error instanceof Error ? results.error.message : 'We could not load helpers.'}</p>
            <Button variant="ghost" onClick={() => void results.refetch()}>Try again</Button>
          </Card>
        )}

        {data && (
          <>
            <p className="mb-4 text-sm text-sage-700">
              {data.total === 0 ? 'No helpers found' : `${data.total} ${data.total === 1 ? 'helper' : 'helpers'}`}
            </p>

            {data.data.length === 0 ? (
              <Card className="space-y-3 text-center">
                <p className="text-lg font-bold">No helpers match these filters</p>
                <p className="text-sage-700">Try another area or remove a filter.</p>
                {filtered && <div><Button variant="accent" onClick={clear}>Clear filters</Button></div>}
              </Card>
            ) : (
              <ul className="grid gap-4 xl:grid-cols-2">
                {data.data.map((p) => <ProviderCard key={p.id} provider={p} />)}
              </ul>
            )}

            {lastPage > 1 && (
              <nav aria-label="Pages" className="mt-8 flex items-center justify-between">
                <Button variant="ghost" disabled={data.page <= 1} onClick={() => goToPage(data.page - 1)}>Previous</Button>
                <span className="text-sm text-sage-700">Page {data.page} of {lastPage}</span>
                <Button variant="ghost" disabled={data.page >= lastPage} onClick={() => goToPage(data.page + 1)}>Next</Button>
              </nav>
            )}
          </>
        )}
      </div>
    </section>
  )
}