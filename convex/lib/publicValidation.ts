export type ContactMessageInput = {
  senderName: string
  senderEmail: string
  content: string
  sessionId?: string
}

export type AnalyticsEventInput = {
  eventType:
    | 'page_view'
    | 'project_open'
    | 'project_link_click'
    | 'cta_click'
    | 'testimonial_switch'
    | 'contact_submit'
    | 'wall_submit'
  path: string
  projectSlug?: string
  sessionId: string
  meta?: Record<string, string | number | boolean>
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const CONTACT_NAME_MAX = 80
const CONTACT_EMAIL_MAX = 254
const CONTACT_CONTENT_MAX = 4_000

const PATH_MAX = 200
const PROJECT_SLUG_MAX = 120
const SESSION_ID_MIN = 8
const SESSION_ID_MAX = 200
const META_KEY_MAX = 64
const META_STRING_MAX = 200
const META_ENTRIES_MAX = 20

function compactWhitespace(value: string) {
  return value.trim().replace(/\s+/g, ' ')
}

function requireBoundedString(
  value: string,
  fieldName: string,
  maxLength: number,
  options?: { compact?: boolean },
) {
  const normalized = options?.compact === false ? value.trim() : compactWhitespace(value)
  if (!normalized) {
    throw new Error(`${fieldName} is required.`)
  }

  if (normalized.length > maxLength) {
    throw new Error(`${fieldName} must be ${maxLength} characters or fewer.`)
  }

  return normalized
}

function normalizeSessionId(value: string | undefined) {
  if (value === undefined) {
    return undefined
  }

  const sessionId = value.trim()
  if (!sessionId) {
    return undefined
  }

  if (sessionId.length < SESSION_ID_MIN || sessionId.length > SESSION_ID_MAX) {
    throw new Error('Invalid session.')
  }

  return sessionId
}

export function normalizeContactMessage(input: ContactMessageInput) {
  const senderName = requireBoundedString(
    input.senderName,
    'Name',
    CONTACT_NAME_MAX,
  )
  const senderEmail = requireBoundedString(
    input.senderEmail,
    'Email',
    CONTACT_EMAIL_MAX,
    { compact: false },
  ).toLowerCase()
  const content = requireBoundedString(
    input.content,
    'Message',
    CONTACT_CONTENT_MAX,
    { compact: false },
  )

  if (!EMAIL_PATTERN.test(senderEmail)) {
    throw new Error('Email is invalid.')
  }

  return {
    senderName,
    senderEmail,
    content,
    sessionId: normalizeSessionId(input.sessionId),
  }
}

function normalizePath(value: string) {
  const path = requireBoundedString(value, 'Path', PATH_MAX, { compact: false })
  return path.startsWith('/') ? path : `/${path}`
}

function normalizeProjectSlug(value: string | undefined) {
  if (value === undefined) {
    return undefined
  }

  const slug = value.trim()
  if (!slug) {
    return undefined
  }

  if (slug.length > PROJECT_SLUG_MAX || !SLUG_PATTERN.test(slug)) {
    throw new Error('Project slug is invalid.')
  }

  return slug
}

function normalizeMeta(meta: AnalyticsEventInput['meta']) {
  if (!meta) {
    return undefined
  }

  const entries = Object.entries(meta)
  if (entries.length > META_ENTRIES_MAX) {
    throw new Error(`Analytics meta can include at most ${META_ENTRIES_MAX} entries.`)
  }

  const normalized: Record<string, string | number | boolean> = {}
  for (const [rawKey, rawValue] of entries) {
    const key = compactWhitespace(rawKey)
    if (!key || key.length > META_KEY_MAX) {
      throw new Error(`Analytics meta keys must be ${META_KEY_MAX} characters or fewer.`)
    }

    if (typeof rawValue === 'string') {
      normalized[key] = requireBoundedString(rawValue, 'Analytics meta value', META_STRING_MAX)
      continue
    }

    if (typeof rawValue === 'number') {
      if (!Number.isFinite(rawValue)) {
        throw new Error('Analytics meta numbers must be finite.')
      }
      normalized[key] = rawValue
      continue
    }

    normalized[key] = rawValue
  }

  return normalized
}

export function normalizeAnalyticsEvent(input: AnalyticsEventInput) {
  return {
    eventType: input.eventType,
    path: normalizePath(input.path),
    projectSlug: normalizeProjectSlug(input.projectSlug),
    sessionId: normalizeSessionId(input.sessionId) ?? 'anonymous-session',
    meta: normalizeMeta(input.meta),
  }
}
