import { createFileRoute } from '@tanstack/react-router'

import { api } from '../../convex/_generated/api'
import {
  createPublicConvexClient,
  fetchPublishedProjects,
  fetchPublishedDevlogPosts,
} from '@/lib/public-content'
import { isPublicConvexConfigured } from '@/lib/convex-config'
import { absoluteUrl } from '@/lib/seo'

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const client = isPublicConvexConfigured()
          ? createPublicConvexClient()
          : null
        const [projects, devlogPosts, siteSettings] = client
          ? await Promise.all([
              fetchPublishedProjects(client),
              fetchPublishedDevlogPosts(client),
              client.query(api.siteSettings.getPublic, {}),
            ])
          : [
              [],
              [],
              {
                updatedAt: Date.now(),
              },
            ]

        const homepageUpdatedAt = Math.max(
          siteSettings.updatedAt,
          ...projects.map((project) => project.updatedAt),
        )
        const urls = [
          {
            loc: absoluteUrl('/'),
            lastmod: new Date(homepageUpdatedAt).toISOString(),
          },
          {
            loc: absoluteUrl('/devlog'),
            lastmod: new Date(
              devlogPosts[0]?.publishedAt ?? homepageUpdatedAt,
            ).toISOString(),
          },
          ...projects.map((project) => ({
            loc: absoluteUrl(`/projects/${project.slug}`),
            lastmod: new Date(project.updatedAt).toISOString(),
          })),
          ...devlogPosts.map((post) => ({
            loc: absoluteUrl(`/devlog/${post.slug}`),
            lastmod: new Date(post.publishedAt).toISOString(),
          })),
        ]

        const body = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...urls.map(
            (url) =>
              `<url><loc>${escapeXml(url.loc)}</loc><lastmod>${url.lastmod}</lastmod></url>`,
          ),
          '</urlset>',
        ].join('')

        return new Response(body, {
          status: 200,
          headers: {
            'content-type': 'application/xml; charset=utf-8',
            'cache-control': 'public, max-age=3600',
          },
        })
      },
    },
  },
})
