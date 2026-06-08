import type { Doc } from '../../convex/_generated/dataModel'

export type DevlogStatus = 'published' | 'draft'
export type DevlogConfidence = 'experimental' | 'emerging' | 'validated'

export type DevlogPost = Doc<'devlogPosts'>

export const upcomingDevlogTopics = [
  {
    title: 'Guardrails Are Where Automation Becomes Operational',
    summary:
      'A note on treating guardrails as runtime boundaries instead of prompt decoration.',
    themes: ['guardrails', 'risk', 'human-in-the-loop'],
  },
  {
    title: 'Telemetry Is How Automation Learns',
    summary:
      'A note on measuring whether an automation system is saving time, creating review burden, or silently failing.',
    themes: ['telemetry', 'feedback loops', 'measurement'],
  },
  {
    title: 'Human-in-the-Loop Is a Product Design Problem',
    summary:
      'A note on deciding where judgment belongs when agents do the execution work.',
    themes: ['workflow design', 'review loops', 'control'],
  },
]

export function formatDevlogDate(value: string) {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00Z`))
}
