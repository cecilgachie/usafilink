import { Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Avatar } from '../components/ProviderCard'
import { useCircle, useRemoveFromCircle } from '../hooks/useCircle'

// Route: /app/customer/circle
export default function CirclePage() {
  const { data, isPending } = useCircle()
  const remove = useRemoveFromCircle()

  return (
    <section className="space-y-6">
      <div>
        <Link to="/app/customer" className="inline-flex items-center gap-1 text-sm text-sage-700 hover:underline">
          <ChevronLeft className="size-4" aria-hidden /> Home
        </Link>
        <h1 className="mt-2 text-3xl font-bold">My Circle</h1>
        <p className="mt-2 text-sage-700">Helpers you trust, saved so you can book them again in a few taps.</p>
      </div>

      <div aria-live="polite">
        {isPending && <p className="text-sage-700" aria-busy="true">Loading your Circle…</p>}

        {data && data.length === 0 && (
          <Card className="space-y-3 text-center">
            <p className="text-lg font-bold">Your Circle is empty</p>
            <p className="text-sage-700">Open a helper&apos;s profile and choose Save to my Circle.</p>
            <div><Link to="/app/customer/services/all" className="font-semibold underline">Find a helper</Link></div>
          </Card>
        )}

        {data && data.length > 0 && (
          <ul className="space-y-3">
            {data.map((e) => (
              <li key={e.providerId}>
                <Card className="flex flex-wrap items-center gap-4">
                  <Avatar name={e.displayName} url={null} />
                  <div className="min-w-0 flex-1">
                    <Link to={`/app/customer/providers/${e.providerId}`} className="text-lg font-bold hover:underline">{e.displayName}</Link>
                    {e.area && <p className="text-sm text-sage-700">{e.area}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/app/customer/book/${e.providerId}`}
                      className="inline-flex min-h-11 items-center justify-center rounded-lg bg-gold-400 px-5 text-sm font-semibold text-forest-900 transition-colors hover:bg-gold-300"
                    >
                      Book again
                    </Link>
                    <Button variant="ghost" disabled={remove.isPending} aria-label={`Remove ${e.displayName} from your Circle`} onClick={() => remove.mutate(e.providerId)}>
                      Remove
                    </Button>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}

        {remove.isError && <p role="alert" className="mt-3 text-sm text-danger">We could not remove her. Try again.</p>}
      </div>
    </section>
  )
}