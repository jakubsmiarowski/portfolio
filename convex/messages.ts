import { mutation, query } from './_generated/server'
import { v } from 'convex/values'

import { adminTokenArg, requireAdmin } from './lib/adminAuth'
import { normalizeContactMessage } from './lib/publicValidation'

const SUBMIT_COOLDOWN_MS = 60 * 1000
const MAX_ADMIN_MESSAGES = 200

export const submit = mutation({
  args: {
    senderName: v.string(),
    senderEmail: v.string(),
    content: v.string(),
    sessionId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const payload = normalizeContactMessage(args)
    const now = Date.now()
    const previous = payload.sessionId
      ? await ctx.db
          .query('messages')
          .withIndex('by_sessionId_createdAt', (q) =>
            q.eq('sessionId', payload.sessionId),
          )
          .order('desc')
          .first()
      : await ctx.db
          .query('messages')
          .withIndex('by_senderEmail_createdAt', (q) =>
            q.eq('senderEmail', payload.senderEmail),
          )
          .order('desc')
          .first()

    if (previous && now - previous.createdAt < SUBMIT_COOLDOWN_MS) {
      throw new Error('Please wait before sending another message.')
    }

    return await ctx.db.insert('messages', {
      senderName: payload.senderName,
      senderEmail: payload.senderEmail,
      content: payload.content,
      sessionId: payload.sessionId,
      status: 'new',
      createdAt: now,
    })
  },
})

export const adminList = query({
  args: adminTokenArg,
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.adminToken)

    return await ctx.db
      .query('messages')
      .withIndex('by_createdAt')
      .order('desc')
      .take(MAX_ADMIN_MESSAGES)
  },
})

export const updateStatus = mutation({
  args: {
    ...adminTokenArg,
    id: v.id('messages'),
    status: v.union(v.literal('new'), v.literal('read'), v.literal('archived')),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.adminToken)

    const message = await ctx.db.get(args.id)
    if (!message) {
      throw new Error('Message not found')
    }

    await ctx.db.patch(args.id, { status: args.status })
    return { success: true }
  },
})
