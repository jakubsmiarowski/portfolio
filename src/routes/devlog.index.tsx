import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowLeft, ArrowUpRight, FlaskConical } from 'lucide-react'

import { ThemeSwitcher } from '@/components/theme-switcher'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDevlogDate } from '@/lib/devlog'
import { getDevlogPageData } from '@/lib/public-content'
import {
  buildCanonicalLinks,
  buildSeoMeta,
  getSitePersonName,
} from '@/lib/seo'

export const Route = createFileRoute('/devlog/')({
  loader: () => getDevlogPageData(),
  head: (() => ({
    meta: buildSeoMeta({
      title: `Panteon OS Lab Devlog · ${getSitePersonName()}`,
      description:
        'Notes from building Panteon OS as an internal automation lab and extracting a methodology for custom AI automation systems.',
      pathname: '/devlog',
    }),
    links: buildCanonicalLinks('/devlog'),
  })) as never,
  component: DevlogPage,
})

function DevlogPage() {
  const { posts } = Route.useLoaderData()

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto w-full max-w-4xl px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
        <div className="mb-8 flex items-center justify-between gap-4">
          <Button variant="outline" className="rounded-xl" asChild>
            <Link to="/">
              <ArrowLeft className="h-4 w-4" />
              Back home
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

        <section className="space-y-7">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <FlaskConical className="h-4 w-4" />
            Panteon OS Lab
          </div>
          <div className="space-y-5">
            <h1 className="max-w-3xl text-balance text-3xl font-semibold leading-tight tracking-tight text-foreground/90 sm:text-5xl">
              A working notebook for custom AI automation systems.
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              I am building Panteon OS for my own workflows first. The devlog
              tracks what I learn while turning private decision records into a
              reusable method for client automation work.
            </p>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Panteon OS is built on{' '}
              <a
                href="https://hermes-agent.nousresearch.com/"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-foreground/70"
              >
                Hermes Agent by Nous Research
              </a>
              .
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {['AADR-informed', 'Manual curation', 'Methodology in progress'].map(
              (item) => (
                <div key={item}>
                  <p className="text-sm font-medium text-foreground/90">{item}</p>
                </div>
              ),
            )}
          </div>
        </section>

        <section className="mt-16 space-y-5">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground/90 sm:text-4xl">
            Published notes
          </h2>
          <div className="space-y-0">
            {posts.length > 0 ? (
              posts.map((post, index) => (
                <Link
                  key={post.slug}
                  to="/devlog/$slug"
                  params={{ slug: post.slug }}
                  className="group block"
                >
                  <article
                    className={
                      index === 0
                        ? 'py-5'
                        : 'border-t border-border/70 py-5'
                    }
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1 space-y-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span>{formatDevlogDate(post.publishedAt)}</span>
                          <span>/</span>
                          <span>{post.readingTime}</span>
                          <Badge variant="secondary" className="rounded-full">
                            {post.confidence}
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-lg font-medium tracking-tight text-foreground">
                            <span className="relative">
                              {post.title}
                              <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-foreground transition-all duration-300 group-hover:w-full" />
                            </span>
                          </h3>
                          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground transition-colors duration-300 group-hover:text-foreground/70">
                            {post.summary}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {post.themes.map((theme) => (
                            <Badge key={theme} variant="outline" className="rounded-full">
                              {theme}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <ArrowUpRight className="mt-1 h-4 w-4 text-muted-foreground opacity-0 transition-all duration-300 group-hover:opacity-100" />
                    </div>
                  </article>
                </Link>
              ))
            ) : (
              <p className="py-5 text-sm text-muted-foreground">
                No devlog notes published yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
