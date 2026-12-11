import { bpsToPercent } from '@/utils/commission'
import { useCommissionRate } from '../hooks/useProvider'
import { ServicesEditor } from '../components/ServicesEditor'

export default function ProviderServices() {
  const { data: rate } = useCommissionRate()
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Services</h1>
        <p className="mt-2 max-w-2xl text-sage-700">
          Choose the services you offer and set your own price for each. Pick how you charge: a fixed price per job, or per hour, per kg or per item.
          {rate?.rateBps != null && <> The platform keeps {bpsToPercent(rate.rateBps)} of each completed booking; the price you set here is what the customer pays.</>}
        </p>
      </div>
      <ServicesEditor />
    </div>
  )
}