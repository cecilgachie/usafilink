export const formatDate = (iso: string | null | undefined, locale = 'en-KE') =>
  iso ? new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso)) : '—'

export const formatDateTime = (iso: string | null | undefined, locale = 'en-KE') =>
  iso ? new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(iso)) : '—'

/** 510 -> "08:30" */
export const minutesToHHMM = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`