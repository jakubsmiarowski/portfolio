import { describe, expect, it } from 'vitest'

import {
  normalizeAnalyticsEvent,
  normalizeContactMessage,
} from './publicValidation'

describe('public input validation', () => {
  it('normalizes valid contact messages', () => {
    expect(
      normalizeContactMessage({
        senderName: '  Ada   Lovelace  ',
        senderEmail: ' ADA@Example.COM ',
        content: '  Hello portfolio team.  ',
        sessionId: 'session-12345',
      }),
    ).toEqual({
      senderName: 'Ada Lovelace',
      senderEmail: 'ada@example.com',
      content: 'Hello portfolio team.',
      sessionId: 'session-12345',
    })
  })

  it('rejects oversized contact payloads', () => {
    expect(() =>
      normalizeContactMessage({
        senderName: 'Ada',
        senderEmail: 'ada@example.com',
        content: 'x'.repeat(4_001),
      }),
    ).toThrow(/Message must be 4000 characters or fewer/)
  })

  it('rejects invalid contact emails', () => {
    expect(() =>
      normalizeContactMessage({
        senderName: 'Ada',
        senderEmail: 'not-an-email',
        content: 'Hello',
      }),
    ).toThrow(/Email is invalid/)
  })

  it('normalizes valid analytics events', () => {
    expect(
      normalizeAnalyticsEvent({
        eventType: 'project_open',
        path: 'projects/demo',
        projectSlug: 'demo-project',
        sessionId: 'session-12345',
        meta: {
          target: '  live   site  ',
          rank: 1,
          featured: true,
        },
      }),
    ).toEqual({
      eventType: 'project_open',
      path: '/projects/demo',
      projectSlug: 'demo-project',
      sessionId: 'session-12345',
      meta: {
        target: 'live site',
        rank: 1,
        featured: true,
      },
    })
  })

  it('rejects oversized analytics meta', () => {
    expect(() =>
      normalizeAnalyticsEvent({
        eventType: 'cta_click',
        path: '/',
        sessionId: 'session-12345',
        meta: Object.fromEntries(
          Array.from({ length: 21 }, (_, index) => [`key-${index}`, true]),
        ),
      }),
    ).toThrow(/at most 20 entries/)
  })
})
