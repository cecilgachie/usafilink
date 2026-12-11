/**
 * All money is integer MINOR units (e.g. cents) plus a currency code.
 * Never store or compute with floats. Display is locale-aware via Intl.
 */
export function minorUnitDigits(currency: string, locale = 'en'): number {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2
}

export function formatMoney(amountMinor: number, currency: string, locale = 'en'): string {
  const digits = minorUnitDigits(currency, locale)
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amountMinor / 10 ** digits)
}

/** What a person types ("1,250.50") to minor units (125050). Null if it is not a positive amount. */
export function toMinor(input: string | number, currency: string, locale = 'en'): number | null {
  const n = typeof input === 'number' ? input : Number(input.replace(/[,\s]/g, ''))
  if (!Number.isFinite(n) || n <= 0) return null
  return Math.round(n * 10 ** minorUnitDigits(currency, locale))
}

/** Minor units to a plain number for an input box (125050 -> 1250.5). */
export function fromMinor(minor: number, currency: string, locale = 'en'): number {
  return minor / 10 ** minorUnitDigits(currency, locale)
}