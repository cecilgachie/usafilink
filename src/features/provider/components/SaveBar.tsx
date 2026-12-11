import { Button } from '@/components/ui/Button'

interface Props { onClick?: () => void; saving: boolean; saved: boolean; error: string | null; label?: string; disabled?: boolean; type?: 'button' | 'submit' }

/** Save button with its result message, shared by every editor. */
export function SaveBar({ onClick, saving, saved, error, label = 'Save', disabled, type = 'button' }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button type={type} onClick={onClick} loading={saving} disabled={disabled}>{label}</Button>
      <p role="status" aria-live="polite" className={`text-sm ${error ? 'text-danger' : 'text-sage-700'}`}>
        {error ?? (saved ? 'Saved' : '')}
      </p>
    </div>
  )
}

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Try again.')