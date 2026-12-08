import { useCommissionRules } from '@/hooks/useCommissionRules'
import { useMarket } from '@/hooks/useMarket'
import { bpsToPercent } from '@/utils/commission'

export default function AdminHomePage() {
  const market = useMarket()
  const rules = useCommissionRules()

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Admin</h1>
        {market.data && (
          <p className="mt-2 text-sage-700">
            Market: {market.data.name} · Currency: {market.data.currency_code} · Locale: {market.data.default_locale}
          </p>
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold">Commission rules</h2>
        <p className="mt-1 text-sm text-sage-700">Rates are data, not code. The most specific rule (category + market) wins.</p>
        {rules.isLoading && <p className="mt-4">Loading rules…</p>}
        {rules.isError && <p role="alert" className="mt-4 text-danger">Could not load commission rules.</p>}
        {rules.data && (
          <div className="mt-4 overflow-x-auto rounded-lg border border-sage-300 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-sage-100">
                <tr><th className="p-3">Scope</th><th className="p-3">Rate</th><th className="p-3">Effective from</th></tr>
              </thead>
              <tbody>
                {rules.data.map((r) => (
                  <tr key={r.id} className="border-t border-sage-100">
                    <td className="p-3">{r.market_id || r.service_category_id ? 'Specific' : 'Global default'}</td>
                    <td className="p-3 font-medium">{bpsToPercent(r.rate_bps)}</td>
                    <td className="p-3">{new Date(r.effective_from).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
