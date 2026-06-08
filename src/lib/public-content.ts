import { createServerFn } from '@tanstack/react-start'
import { ConvexHttpClient } from 'convex/browser'

import { api } from '../../convex/_generated/api'
import type { Doc } from '../../convex/_generated/dataModel'
import {
  defaultSiteSettings,
  dummyProjects,
  dummyTestimonials,
} from '../../convex/lib/dummyContent'
import {
  normalizeAnalyticsEvent,
  normalizeContactMessage,
} from '../../convex/lib/publicValidation'
import {
  getPublicConvexUrl,
  isPublicConvexConfigured,
} from '@/lib/convex-config'

type Project = Doc<'projects'>
type DevlogPost = Doc<'devlogPosts'>

export type AnalyticsEventType =
  | 'page_view'
  | 'project_open'
  | 'project_link_click'
  | 'cta_click'
  | 'testimonial_switch'
  | 'contact_submit'
  | 'wall_submit'

function getConvexUrl() {
  const convexUrl = getPublicConvexUrl()
  if (!convexUrl) {
    throw new Error('Missing Convex URL for public content')
  }

  return convexUrl
}

function createLocalProject(
  project: (typeof dummyProjects)[number],
  index: number,
) {
  const now = Date.now()
  return {
    _id: `local-project-${project.slug}`,
    _creationTime: now - index,
    createdAt: now - index,
    updatedAt: now - index,
    ...project,
  } as unknown as Project
}

function createLocalTestimonial(
  testimonial: (typeof dummyTestimonials)[number],
  index: number,
) {
  const now = Date.now()
  return {
    _id: `local-testimonial-${index + 1}`,
    _creationTime: now - index,
    createdAt: now - index,
    updatedAt: now - index,
    ...testimonial,
  } as unknown as Doc<'testimonials'>
}

function createLocalSiteSettings() {
  const currentYear = new Date().getUTCFullYear()
  const projects = dummyProjects.filter((project) => project.status === 'published')

  return {
    availabilityText: defaultSiteSettings.availabilityText,
    availabilityTimezone: defaultSiteSettings.availabilityTimezone,
    focusNote: defaultSiteSettings.focusNote,
    focusEmoji: defaultSiteSettings.focusEmoji,
    wallEnabled: defaultSiteSettings.wallEnabled,
    wallTickerDurationSec: defaultSiteSettings.wallTickerDurationSec,
    wallMaxVisibleEntries: defaultSiteSettings.wallMaxVisibleEntries,
    quickStats: {
      projectsShipped: projects.length,
      yearsExperience: Math.max(
        currentYear - defaultSiteSettings.careerStartYear,
        1,
      ),
    },
    updatedAt: Date.now(),
  }
}

function fetchLocalPortfolioPageData() {
  return {
    projects: dummyProjects
      .filter((project) => project.status === 'published')
      .sort((a, b) => a.order - b.order)
      .map(createLocalProject),
    testimonials: dummyTestimonials
      .filter((testimonial) => testimonial.isPublished)
      .sort((a, b) => a.order - b.order)
      .map(createLocalTestimonial),
    devlogPosts: [] as DevlogPost[],
    siteSettings: createLocalSiteSettings(),
  }
}

export function createPublicConvexClient() {
  return new ConvexHttpClient(getConvexUrl())
}

export async function fetchPublishedProjects(client = createPublicConvexClient()) {
  return client.query(api.projects.listPublished, {})
}

export async function fetchPublishedDevlogPosts(
  client = createPublicConvexClient(),
) {
  return client.query(api.devlogPosts.listPublished, {})
}

export async function fetchPortfolioPageData() {
  if (!isPublicConvexConfigured()) {
    return fetchLocalPortfolioPageData()
  }

  const client = createPublicConvexClient()
  const [projects, testimonials, devlogPosts, siteSettings] = await Promise.all([
    fetchPublishedProjects(client),
    client.query(api.testimonials.listPublished, {}),
    fetchPublishedDevlogPosts(client),
    client.query(api.siteSettings.getPublic, {}),
  ])

  return {
    projects,
    testimonials,
    devlogPosts,
    siteSettings,
  }
}

export async function fetchProjectBySlug(slug: string) {
  if (!isPublicConvexConfigured()) {
    return {
      project:
        fetchLocalPortfolioPageData().projects.find((item) => item.slug === slug) ??
        null,
    }
  }

  const client = createPublicConvexClient()
  try {
    return {
      project: await client.query(api.projects.getPublishedBySlug, { slug }),
    }
  } catch {
    return {
      project:
        (await fetchPublishedProjects(client)).find((item) => item.slug === slug) ??
        null,
    }
  }
}

export async function fetchDevlogPageData() {
  if (!isPublicConvexConfigured()) {
    return {
      posts: [] as DevlogPost[],
    }
  }

  return {
    posts: await fetchPublishedDevlogPosts(),
  }
}

export async function fetchDevlogPostBySlug(slug: string) {
  if (!isPublicConvexConfigured()) {
    return {
      post: null as DevlogPost | null,
    }
  }

  const client = createPublicConvexClient()
  return {
    post: await client.query(api.devlogPosts.getPublishedBySlug, { slug }),
  }
}

export const getPortfolioPageData = createServerFn({ method: 'GET' }).handler(
  async () => fetchPortfolioPageData(),
)

export const getProjectPageData = createServerFn({ method: 'GET' })
  .validator((data: { slug: string }) => data)
  .handler(async ({ data }) => fetchProjectBySlug(data.slug))

export const getDevlogPageData = createServerFn({ method: 'GET' }).handler(
  async () => fetchDevlogPageData(),
)

export const getDevlogPostPageData = createServerFn({ method: 'GET' })
  .validator((data: { slug: string }) => data)
  .handler(async ({ data }) => fetchDevlogPostBySlug(data.slug))

export const submitContactMessage = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      senderName: string
      senderEmail: string
      content: string
      sessionId?: string
    }) => normalizeContactMessage(data),
  )
  .handler(async ({ data }) => {
    if (!isPublicConvexConfigured()) {
      return { success: true, localOnly: true }
    }

    const client = createPublicConvexClient()
    return client.mutation(api.messages.submit, data)
  })

export const trackPortfolioEvent = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      eventType: AnalyticsEventType
      path: string
      projectSlug?: string
      sessionId: string
      meta?: Record<string, string | number | boolean>
    }) => normalizeAnalyticsEvent(data),
  )
  .handler(async ({ data }) => {
    if (!isPublicConvexConfigured()) {
      return { success: true, localOnly: true }
    }

    const client = createPublicConvexClient()
    return client.mutation(api.analytics.track, data)
  })

export type PortfolioPageData = Awaited<ReturnType<typeof getPortfolioPageData>>
export type ProjectPageData = Awaited<ReturnType<typeof getProjectPageData>>
export type DevlogPostPageData = Awaited<ReturnType<typeof getDevlogPostPageData>>
export type PublishedProject = Project
