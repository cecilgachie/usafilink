import { Brush, CookingPot, PackageOpen, PartyPopper, Shirt, Sparkles, TreePine, WashingMachine, type LucideIcon } from 'lucide-react'

interface ServiceMeta { icon: LucideIcon; blurb: string }

/** Icons and one-line descriptions, keyed by the category slug stored in the database. */
const META: Record<string, ServiceMeta> = {
  'laundry':            { icon: WashingMachine, blurb: 'Washed, dried and folded.' },
  'house-cleaning':     { icon: Sparkles,       blurb: 'Regular tidy-ups that keep home fresh.' },
  'ironing':            { icon: Shirt,          blurb: 'Crisp clothes, ready to wear.' },
  'kitchen-assistance': { icon: CookingPot,     blurb: 'Help with prep, cooking and clean-up.' },
  'compound-garden':    { icon: TreePine,       blurb: 'Compound sweeping and garden care.' },
  'deep-cleaning':      { icon: Brush,          blurb: 'A thorough clean, top to bottom.' },
  'move-in-out':        { icon: PackageOpen,    blurb: 'Spotless handovers when you move.' },
  'post-event':         { icon: PartyPopper,    blurb: 'We clear up after the celebration.' },
}

export const serviceMeta = (slug: string): ServiceMeta => META[slug] ?? { icon: Sparkles, blurb: '' }

/** Shown if the API cannot be reached, so the public page is never empty. */
export const FALLBACK_SERVICES = [
  { id: 'laundry', slug: 'laundry', name: 'Laundry' },
  { id: 'house-cleaning', slug: 'house-cleaning', name: 'House cleaning' },
  { id: 'ironing', slug: 'ironing', name: 'Ironing' },
  { id: 'kitchen-assistance', slug: 'kitchen-assistance', name: 'Kitchen assistance' },
  { id: 'compound-garden', slug: 'compound-garden', name: 'Compound and garden care' },
  { id: 'deep-cleaning', slug: 'deep-cleaning', name: 'Deep cleaning' },
  { id: 'move-in-out', slug: 'move-in-out', name: 'Move-in and move-out cleaning' },
  { id: 'post-event', slug: 'post-event', name: 'Post-event cleaning' },
]