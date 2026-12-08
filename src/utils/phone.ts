/** Normalises a Kenyan number (07.., 01.., +254..) to E.164. Extend per market later. */
export function normaliseKenyanPhone(input: string): string {
  const digits = input.replace(/[\s-]/g, '')
  if (digits.startsWith('+254')) return digits
  if (digits.startsWith('254')) return `+${digits}`
  if (digits.startsWith('0')) return `+254${digits.slice(1)}`
  return digits
}

export const KENYAN_PHONE_REGEX = /^(?:\+254|254|0)[17]\d{8}$/
