import { FormEvent, useMemo, useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'

import { api } from '../../../convex/_generated/api'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { Doc, Id } from 'convex/_generated/dataModel'
import {
  cloneDevlogForm,
  createEmptyDevlogForm,
  parseDevlogBodySections,
  parseTags,
  type DevlogFormState,
} from './admin-shared'

type AdminDevlogTabProps = {
  adminToken: string
  onGlobalMessage: (message: string) => void
}

const confidenceOptions: DevlogFormState['confidence'][] = [
  'experimental',
  'emerging',
  'validated',
]

function bodyToFormSections(post: Doc<'devlogPosts'>) {
  return post.body.map((section) => ({
    heading: section.heading,
    paragraphsText: section.paragraphs.join('\n\n'),
  }))
}

export function AdminDevlogTab({
  adminToken,
  onGlobalMessage,
}: AdminDevlogTabProps) {
  const posts = useQuery(api.devlogPosts.adminList, { adminToken })
  const createPost = useMutation(api.devlogPosts.create)
  const updatePost = useMutation(api.devlogPosts.update)
  const removePost = useMutation(api.devlogPosts.remove)
  const reorderPosts = useMutation(api.devlogPosts.reorder)

  const [editingId, setEditingId] = useState<Id<'devlogPosts'> | null>(null)
  const [form, setForm] = useState(() => createEmptyDevlogForm())
  const rows = useMemo(() => posts ?? [], [posts])

  const resetForm = () => {
    setEditingId(null)
    setForm(createEmptyDevlogForm())
  }

  const loadPostToForm = (post: Doc<'devlogPosts'>) => {
    setEditingId(post._id)
    setForm({
      slug: post.slug,
      title: post.title,
      subtitle: post.subtitle,
      summary: post.summary,
      publishedAt: post.publishedAt,
      readingTime: post.readingTime,
      status: post.status,
      confidence: post.confidence,
      themes: post.themes.join(', '),
      sourceAadrs: post.sourceAadrs.join(', '),
      body: bodyToFormSections(post),
    })
  }

  const updateBodySection = (
    index: number,
    field: 'heading' | 'paragraphsText',
    value: string,
  ) => {
    setForm((prev) => {
      const next = cloneDevlogForm(prev)
      next.body[index] = {
        ...next.body[index],
        [field]: value,
      }
      return next
    })
  }

  const addBodySection = () => {
    setForm((prev) => ({
      ...prev,
      body: [...prev.body, { heading: '', paragraphsText: '' }],
    }))
  }

  const removeBodySection = (index: number) => {
    setForm((prev) => ({
      ...prev,
      body:
        prev.body.length > 1
          ? prev.body.filter((_, itemIndex) => itemIndex !== index)
          : prev.body,
    }))
  }

  const submitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const body = parseDevlogBodySections(form.body)
    if (body.length === 0) {
      onGlobalMessage('Add at least one devlog body section.')
      return
    }

    const payload = {
      adminToken,
      slug: form.slug.trim(),
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      summary: form.summary.trim(),
      publishedAt: form.publishedAt.trim(),
      readingTime: form.readingTime.trim(),
      status: form.status,
      confidence: form.confidence,
      themes: parseTags(form.themes),
      sourceAadrs: parseTags(form.sourceAadrs),
      body,
    }

    try {
      if (editingId) {
        await updatePost({
          ...payload,
          id: editingId,
        })
        onGlobalMessage('Devlog post updated successfully.')
      } else {
        await createPost(payload)
        onGlobalMessage('Devlog post created successfully.')
      }
      resetForm()
    } catch (error) {
      onGlobalMessage(
        error instanceof Error ? error.message : 'Devlog action failed.',
      )
    }
  }

  const movePost = async (index: number, direction: -1 | 1) => {
    if (!rows.length) return

    const target = index + direction
    if (target < 0 || target >= rows.length) return

    const next = [...rows]
    const [item] = next.splice(index, 1)
    next.splice(target, 0, item)

    await reorderPosts({
      adminToken,
      items: next.map((row, idx) => ({
        id: row._id,
        order: idx + 1,
      })),
    })
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <form
        onSubmit={submitForm}
        className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight">
            {editingId ? 'Edit devlog post' : 'Create devlog post'}
          </h2>
          {editingId ? (
            <Button variant="ghost" type="button" onClick={resetForm}>
              Cancel edit
            </Button>
          ) : null}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            placeholder="Slug, e.g. panteon-os-as-a-lab"
            value={form.slug}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, slug: event.target.value }))
            }
            required
          />
          <Input
            type="date"
            value={form.publishedAt}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, publishedAt: event.target.value }))
            }
            required
          />
        </div>

        <Input
          placeholder="Title"
          value={form.title}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, title: event.target.value }))
          }
          required
        />

        <Textarea
          placeholder="Subtitle"
          className="min-h-20"
          value={form.subtitle}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, subtitle: event.target.value }))
          }
          required
        />

        <Textarea
          placeholder="Summary for cards and SEO"
          className="min-h-24"
          value={form.summary}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, summary: event.target.value }))
          }
          required
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            placeholder="Reading time"
            value={form.readingTime}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, readingTime: event.target.value }))
            }
            required
          />
          <select
            className="h-9 rounded-xl border bg-background px-3 text-sm"
            value={form.status}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                status: event.target.value as DevlogFormState['status'],
              }))
            }
          >
            <option value="draft">draft</option>
            <option value="published">published</option>
          </select>
          <select
            className="h-9 rounded-xl border bg-background px-3 text-sm"
            value={form.confidence}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                confidence: event.target.value as DevlogFormState['confidence'],
              }))
            }
          >
            {confidenceOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <Input
          placeholder="Themes, comma separated"
          value={form.themes}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, themes: event.target.value }))
          }
          required
        />

        <Input
          placeholder="Source AADRs, comma separated"
          value={form.sourceAadrs}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, sourceAadrs: event.target.value }))
          }
        />

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold tracking-tight">Body sections</h3>
            <Button type="button" variant="outline" size="sm" onClick={addBodySection}>
              <Plus className="h-4 w-4" />
              Add section
            </Button>
          </div>

          {form.body.map((section, index) => (
            <div key={index} className="space-y-3 rounded-xl border p-3">
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Section heading"
                  value={section.heading}
                  onChange={(event) =>
                    updateBodySection(index, 'heading', event.target.value)
                  }
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={() => removeBodySection(index)}
                  disabled={form.body.length === 1}
                  aria-label="Remove section"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <Textarea
                placeholder="Paragraphs, separated by a blank line"
                className="min-h-36"
                value={section.paragraphsText}
                onChange={(event) =>
                  updateBodySection(index, 'paragraphsText', event.target.value)
                }
                required
              />
            </div>
          ))}
        </div>

        <Button type="submit" className="w-full">
          {editingId ? 'Update devlog post' : 'Create devlog post'}
        </Button>
      </form>

      <div className="rounded-2xl border bg-card p-5 sm:p-6">
        <h3 className="text-lg font-semibold tracking-tight">Current devlog posts</h3>
        <div className="mt-4 space-y-3">
          {rows.length > 0 ? (
            rows.map((item, index) => (
              <div key={item._id} className="space-y-2 rounded-xl border p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      /devlog/{item.slug} / {item.publishedAt}
                    </p>
                  </div>
                  <Badge variant={item.status === 'published' ? 'default' : 'secondary'}>
                    {item.status}
                  </Badge>
                </div>
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {item.summary}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => loadPostToForm(item)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      updatePost({
                        adminToken,
                        id: item._id,
                        status: item.status === 'published' ? 'draft' : 'published',
                      })
                    }
                  >
                    Toggle status
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => movePost(index, -1)}
                  >
                    <ArrowUp className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => movePost(index, 1)}
                  >
                    <ArrowDown className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removePost({ adminToken, id: item._id })}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">
              No devlog posts yet. Create a draft or publish the first note.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
