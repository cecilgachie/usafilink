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
