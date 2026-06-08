import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowLeft, FlaskConical } from 'lucide-react'

import { ThemeSwitcher } from '@/components/theme-switcher'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { formatDevlogDate } from '@/lib/devlog'
import {
  getDevlogPostPageData,
  type DevlogPostPageData,
} from '@/lib/public-content'
import {
  buildCanonicalLinks,
  buildSeoMeta,
  getSitePersonName,
} from '@/lib/seo'

export const Route = createFileRoute('/devlog/$slug')({
  loader: ({ params }) => getDevlogPostPageData({ data: { slug: params.slug } }),
  head: (({ loaderData, params }: {
    loaderData?: DevlogPostPageData
    params: { slug: string }
  }) => {
    if (!loaderData?.post) {
      return {
        meta: buildSeoMeta({
          title: `Devlog note not found · ${getSitePersonName()}`,
          description: 'Requested devlog note does not exist or is not published.',
          pathname: `/devlog/${params.slug}`,
          robots: 'noindex, nofollow',
        }),
      }
    }

    return {
      meta: buildSeoMeta({
        title: `${loaderData.post.title} · ${getSitePersonName()}`,
        description: loaderData.post.summary,
        pathname: `/devlog/${loaderData.post.slug}`,
        type: 'article',
      }),
      links: buildCanonicalLinks(`/devlog/${loaderData.post.slug}`),
    }
  }) as never,
  component: DevlogPostPage,
})

function DevlogPostPage() {
  const { post } = Route.useLoaderData() as DevlogPostPageData

  if (!post) {
    return (
      <main className="min-h-screen bg-background text-foreground">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
          <Button variant="outline" className="w-fit rounded-xl" asChild>
            <Link to="/devlog">
              <ArrowLeft className="h-4 w-4" />
              Back to devlog
            </Link>
          </Button>
          <div className="rounded-3xl border bg-card p-8 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground/90">
              Devlog note not found
            </h1>
            <p className="mt-2 text-muted-foreground">
              This note does not exist or has not been published yet.
            </p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto w-full max-w-4xl px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
        <div className="mb-8 flex items-center justify-between gap-4">
          <Button variant="outline" className="rounded-xl" asChild>
            <Link to="/devlog">
              <ArrowLeft className="h-4 w-4" />
              Back to devlog
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            <Avatar size="lg" className="rounded-xl border border-border/70 shadow-xs">
              <AvatarImage
                src="/kuba.jpeg"
                alt="Kuba Śmiarowski"
                className="scale-[1.25] object-cover object-[50%_22%]"
              />
              <AvatarFallback className="rounded-xl">KS</AvatarFallback>
            </Avatar>
            <ThemeSwitcher />
          </div>
        </div>

        <article>
          <header className="space-y-6">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <FlaskConical className="h-4 w-4" />
              Panteon OS Lab
            </div>
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{formatDevlogDate(post.publishedAt)}</span>
                <span>/</span>
                <span>{post.readingTime}</span>
                <Badge variant="secondary" className="rounded-full">
                  {post.confidence}
                </Badge>
              </div>
              <h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight text-foreground/90 sm:text-5xl">
                {post.title}
              </h1>
              <p className="text-lg leading-relaxed text-muted-foreground sm:text-xl">
                {post.subtitle}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {post.themes.map((theme) => (
                <Badge key={theme} variant="outline" className="rounded-full">
                  {theme}
                </Badge>
              ))}
            </div>
          </header>

          <Separator className="my-10" />

          <div className="space-y-9">
            {post.body.map((section) => (
              <section key={section.heading} className="space-y-3">
                <h2 className="text-2xl font-semibold tracking-tight text-foreground/90">
                  {section.heading}
                </h2>
                <div className="space-y-4">
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-base leading-8 text-muted-foreground"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <Separator className="my-10" />

          <aside className="space-y-3 border-t border-border pt-5">
            <p className="text-sm font-medium text-foreground/90">
              Source boundary
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              This note is manually curated from private Panteon OS decision
              records. The AADR documents remain the source of truth, while the
              devlog extracts public methodology notes.
            </p>
            <div className="flex flex-wrap gap-2">
              {post.sourceAadrs.map((source) => (
                <Badge key={source} variant="secondary" className="rounded-full">
                  {source}
                </Badge>
              ))}
            </div>
          </aside>
        </article>
      </div>
    </main>
  )
}
