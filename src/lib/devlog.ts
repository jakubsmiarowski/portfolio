import type { Doc } from '../../convex/_generated/dataModel'

export type DevlogStatus = 'published' | 'draft'
export type DevlogConfidence = 'experimental' | 'emerging' | 'validated'

export type DevlogPost = Doc<'devlogPosts'>

export function formatDevlogDate(value: string) {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00Z`))
}
