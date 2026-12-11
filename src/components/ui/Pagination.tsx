import { Button } from './Button'

interface Props { page: number; pageSize: number; total: number; onPage: (p: number) => void }

export function Pagination({ page, pageSize, total, onPage }: Props) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  if (total <= pageSize) return null
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-3 pt-2">
      <p className="text-sm text-sage-700">Page {page} of {pages} · {total} results</p>
      <div className="flex gap-2">
        <Button variant="ghost" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</Button>
        <Button variant="ghost" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</Button>
      </div>
    </nav>
  )
}