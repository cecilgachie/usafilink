import { Link } from 'react-router-dom'
import { BadgeCheck } from 'lucide-react'
import { formatMoney } from '@/utils/money'
import { PRICE_UNIT_LABEL, type ProviderSummary } from '../types'

export function Avatar({ name, url, className = 'size-14 text-lg' }: { name: string; url: string | null; className?: string }) {
  if (url) return <img src={url} alt="" className={`${className} shrink-0 rounded-full object-cover`} />
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('')
  return (
    <span aria-hidden className={`${className} grid shrink-0 place-items-center rounded-full bg-forest-900 font-bold text-gold-300`}>
      {initials}
    </span>
  )
}

export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-sage-100 px-2.5 py-1 text-xs font-semibold text-sage-700">
      <BadgeCheck className="size-3.5" aria-hidden /> Verified
    </span>
  )
}

export function ProviderCard({ provider: p }: { provider: ProviderSummary }) {
  const area = p.zones.map((z) => z.name).join(', ')
  return (
    <li>
      <Link
        to={`/app/customer/providers/${p.id}`}
        className="flex h-full gap-4 rounded-xl border border-ivory-200 bg-white p-5 transition-shadow hover:shadow-md"
      >
        <Avatar name={p.displayName} url={p.avatarUrl} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold">{p.displayName}</h2>
            <VerifiedBadge />
          </div>
          {area && <p className="mt-0.5 text-sm text-sage-700">{area}</p>}
          {p.bio && <p className="mt-2 line-clamp-2 text-sm text-sage-700">{p.bio}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            {p.startingPriceMinor !== null && p.startingPriceUnit && p.currencyCode && (
              <span className="font-semibold">
                From {formatMoney(p.startingPriceMinor, p.currencyCode)} {PRICE_UNIT_LABEL[p.startingPriceUnit]}
              </span>
            )}
            {p.yearsExperience ? <span className="text-sage-700">{p.yearsExperience} years experience</span> : null}
            {p.worksToday && <span className="rounded-full bg-gold-300/30 px-2.5 py-0.5 text-xs font-semibold text-gold-600">Works today</span>}
          </div>
        </div>
      </Link>
    </li>
  )
}