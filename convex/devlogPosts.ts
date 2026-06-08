import { mutation, query } from './_generated/server'
import { v } from 'convex/values'

import { adminTokenArg, requireAdmin } from './lib/adminAuth'
import { pickDefined } from './lib/object'

const STATUS_VALIDATOR = v.union(v.literal('draft'), v.literal('published'))
const CONFIDENCE_VALIDATOR = v.union(
  v.literal('experimental'),
  v.literal('emerging'),
  v.literal('validated'),
)
const BODY_SECTION_VALIDATOR = v.object({
  heading: v.string(),
  paragraphs: v.array(v.string()),
})

type BodySectionInput = {
  heading: string
  paragraphs: string[]
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function normalizeString(value: string) {
  return value.trim().replace(/\s+/g, ' ')
}

function normalizeOptionalString(value: string | undefined) {
  if (value === undefined) {
    return undefined
  }

  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

function normalizeStringList(values: string[]) {
  return values
    .map(normalizeString)
    .filter(Boolean)
}

function normalizeBody(body: BodySectionInput[]) {
  return body
    .map((section) => ({
      heading: normalizeString(section.heading),
      paragraphs: section.paragraphs
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
    }))
    .filter((section) => section.heading.length > 0 && section.paragraphs.length > 0)
}

function validateRequiredPostFields(args: {
  slug: string
  title: string
  subtitle: string
  summary: string
  publishedAt: string
  readingTime: string
  themes: string[]
  body: BodySectionInput[]
}) {
  const slug = args.slug.trim()
  if (!SLUG_PATTERN.test(slug)) {
    throw new Error('Slug must use lowercase letters, numbers, and hyphens.')
  }

  if (!DATE_PATTERN.test(args.publishedAt.trim())) {
    throw new Error('Published date must use YYYY-MM-DD format.')
  }

  const themes = normalizeStringList(args.themes)
  if (themes.length === 0) {
    throw new Error('Add at least one theme.')
  }

  const body = normalizeBody(args.body)
  if (body.length === 0) {
    throw new Error('Add at least one body section with paragraphs.')
  }

  return {
    slug,
    title: normalizeString(args.title),
    subtitle: args.subtitle.trim(),
    summary: args.summary.trim(),
    publishedAt: args.publishedAt.trim(),
    readingTime: normalizeString(args.readingTime),
    themes,
    body,
  }
}

export const listPublished = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query('devlogPosts')
      .withIndex('by_status_order', (q) => q.eq('status', 'published'))
      .order('asc')
      .collect()
  },
})

export const getPublishedBySlug = query({
  args: {
    slug: v.string(),
  },
  handler: async (ctx, args) => {
    const post = await ctx.db
      .query('devlogPosts')
      .withIndex('by_slug', (q) => q.eq('slug', args.slug))
      .first()

    if (!post || post.status !== 'published') {
      return null
    }

    return post
  },
})

export const adminList = query({
  args: adminTokenArg,
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.adminToken)
    return await ctx.db.query('devlogPosts').withIndex('by_order').order('asc').collect()
  },
})

export const create = mutation({
  args: {
    ...adminTokenArg,
    slug: v.string(),
    title: v.string(),
    subtitle: v.string(),
    summary: v.string(),
    publishedAt: v.string(),
    readingTime: v.string(),
    status: STATUS_VALIDATOR,
    confidence: CONFIDENCE_VALIDATOR,
    themes: v.array(v.string()),
    sourceAadrs: v.array(v.string()),
    body: v.array(BODY_SECTION_VALIDATOR),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.adminToken)

    const normalized = validateRequiredPostFields(args)
    const existing = await ctx.db
      .query('devlogPosts')
      .withIndex('by_slug', (q) => q.eq('slug', normalized.slug))
      .first()

    if (existing) {
      throw new Error('Devlog slug already exists.')
    }

    let order = args.order
    if (order === undefined) {
      const lastPost = await ctx.db
        .query('devlogPosts')
        .withIndex('by_order')
        .order('desc')
        .first()
      order = (lastPost?.order ?? 0) + 1
    }

    const now = Date.now()
    return await ctx.db.insert('devlogPosts', {
      ...normalized,
      sourceAadrs: normalizeStringList(args.sourceAadrs),
      status: args.status,
      confidence: args.confidence,
      order,
      createdAt: now,
      updatedAt: now,
    })
  },
})

export const update = mutation({
  args: {
    ...adminTokenArg,
    id: v.id('devlogPosts'),
    slug: v.optional(v.string()),
    title: v.optional(v.string()),
    subtitle: v.optional(v.string()),
    summary: v.optional(v.string()),
    publishedAt: v.optional(v.string()),
    readingTime: v.optional(v.string()),
    status: v.optional(STATUS_VALIDATOR),
    confidence: v.optional(CONFIDENCE_VALIDATOR),
    themes: v.optional(v.array(v.string())),
    sourceAadrs: v.optional(v.array(v.string())),
    body: v.optional(v.array(BODY_SECTION_VALIDATOR)),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.adminToken)

    const existing = await ctx.db.get(args.id)
    if (!existing) {
      throw new Error('Devlog post not found.')
    }

    const nextSlug = args.slug === undefined ? existing.slug : args.slug.trim()
    if (!SLUG_PATTERN.test(nextSlug)) {
      throw new Error('Slug must use lowercase letters, numbers, and hyphens.')
    }

    if (nextSlug !== existing.slug) {
      const duplicate = await ctx.db
        .query('devlogPosts')
        .withIndex('by_slug', (q) => q.eq('slug', nextSlug))
        .first()
      if (duplicate) {
        throw new Error('Devlog slug already exists.')
      }
    }

    const publishedAt =
      args.publishedAt === undefined ? undefined : args.publishedAt.trim()
    if (publishedAt !== undefined && !DATE_PATTERN.test(publishedAt)) {
      throw new Error('Published date must use YYYY-MM-DD format.')
    }

    const body =
      args.body === undefined ? undefined : normalizeBody(args.body)
    if (body !== undefined && body.length === 0) {
      throw new Error('Add at least one body section with paragraphs.')
    }

    const themes =
      args.themes === undefined ? undefined : normalizeStringList(args.themes)
    if (themes !== undefined && themes.length === 0) {
      throw new Error('Add at least one theme.')
    }

    const patch = pickDefined({
      slug: nextSlug,
      title:
        args.title === undefined ? undefined : normalizeString(args.title),
      subtitle:
        args.subtitle === undefined ? undefined : args.subtitle.trim(),
      summary: args.summary === undefined ? undefined : args.summary.trim(),
      publishedAt,
      readingTime:
        args.readingTime === undefined
          ? undefined
          : normalizeString(args.readingTime),
      status: args.status,
      confidence: args.confidence,
      themes,
      sourceAadrs:
        args.sourceAadrs === undefined
          ? undefined
          : normalizeStringList(args.sourceAadrs),
      body,
      order: args.order,
      updatedAt: Date.now(),
    })

    await ctx.db.patch(args.id, patch)
    return { success: true }
  },
})

export const remove = mutation({
  args: {
    ...adminTokenArg,
    id: v.id('devlogPosts'),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.adminToken)

    const existing = await ctx.db.get(args.id)
    if (!existing) {
      throw new Error('Devlog post not found.')
    }

    await ctx.db.delete(args.id)
    return { success: true }
  },
})

export const reorder = mutation({
  args: {
    ...adminTokenArg,
    items: v.array(
      v.object({
        id: v.id('devlogPosts'),
        order: v.number(),
      }),
    ),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.adminToken)

    const now = Date.now()
    for (const item of args.items) {
      await ctx.db.patch(item.id, {
        order: item.order,
        updatedAt: now,
      })
    }

    return { success: true }
  },
})
