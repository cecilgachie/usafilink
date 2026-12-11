/** SAMPLE DATA ONLY. Ratings and reviews arrive with the reviews feature. */
export interface SampleReview { id: string; customerFirstName: string; rating: number; comment: string }

export const sampleProviderStats = {
  rating: 4.8,
  reviewCount: 12,
  completionRate: 0.94,
}

export const sampleReviews: SampleReview[] = [
  { id: 'R-1', customerFirstName: 'Daniel', rating: 5, comment: 'Thorough and on time.' },
  { id: 'R-2', customerFirstName: 'Joyce', rating: 5, comment: 'My clothes came back perfectly folded.' },
]