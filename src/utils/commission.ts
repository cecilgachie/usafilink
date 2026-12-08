/**
 * Commission rates are stored as basis points (1200 = 12.00%) in the database
 * (commission_rules) and resolved server-side per market and category.
 *
 * This helper is for DISPLAY and previews only. The booking's real commission
 * is calculated and frozen by the database when a booking is created/completed,
 * so a later rate change never rewrites history.
 */
export function bpsToPercent(bps: number): string {
  return `${(bps / 100).toFixed(bps % 100 === 0 ? 0 : 2)}%`
}

export function previewCommission(amountMinor: number, rateBps: number) {
  const commissionMinor = Math.round((amountMinor * rateBps) / 10_000)
  return { commissionMinor, providerEarningsMinor: amountMinor - commissionMinor }
}
