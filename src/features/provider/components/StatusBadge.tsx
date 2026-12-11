import type { ProviderStatus } from '../types'
import { STATUS_LABEL } from '../constants'

const STYLE: Record<ProviderStatus, string> = {
  draft: 'bg-ivory-200 text-forest-900',
  pending: 'bg-gold-300/50 text-forest-900',
  approved: 'bg-sage-100 text-sage-700',
  rejected: 'bg-danger/10 text-danger',
  suspended: 'bg-danger/10 text-danger',
}

export function StatusBadge({ status }: { status: ProviderStatus }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${STYLE[status]}`}>{STATUS_LABEL[status]}</span>
}