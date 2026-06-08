import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, FlaskConical } from 'lucide-react'

import type { DevlogPost } from '@/lib/devlog'
import { formatDevlogDate } from '@/lib/devlog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

type LandingDevlogSectionProps = {
  posts: DevlogPost[]
}

const DEVLOG_PREVIEW_IMAGE = '/panteon-hermes-hover.png'

export function LandingDevlogSection({ posts }: LandingDevlogSectionProps) {
  const latestPost = posts[0]
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [smoothPosition, setSmoothPosition] = useState({ x: 0, y: 0 })
  const [isPreviewVisible, setIsPreviewVisible] = useState(false)
  const containerRef = useRef<HTMLElement>(null)
  const animationRef = useRef<number | null>(null)

  useEffect(() => {
    const lerp = (start: number, end: number, factor: number) => {
      return start + (end - start) * factor
    }

    const animate = () => {
      setSmoothPosition((prev) => ({
        x: lerp(prev.x, mousePosition.x, 0.15),
        y: lerp(prev.y, mousePosition.y, 0.15),
      }))
      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [mousePosition])

  const handleMouseMove = (event: React.MouseEvent) => {
    if (!containerRef.current) {
      return
    }

    const rect = containerRef.current.getBoundingClientRect()
    setMousePosition({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    })
  }

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative space-y-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <FlaskConical className="h-4 w-4" />
            Panteon OS Lab
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground/90 sm:text-4xl">
              Devlog
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Notes from building an internal automation lab and extracting a
              repeatable method for custom AI automation systems.
            </p>
          </div>
        </div>
        <Button variant="outline" className="w-fit rounded-xl" asChild>
          <Link to="/devlog">
            Open devlog
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      {latestPost ? (
        <>
          <div
            className="pointer-events-none fixed z-50 overflow-hidden rounded-xl border border-border/70 bg-card shadow-2xl"
            style={{
              left: containerRef.current?.getBoundingClientRect().left ?? 0,
              top: containerRef.current?.getBoundingClientRect().top ?? 0,
              transform: `translate3d(${smoothPosition.x + 20}px, ${smoothPosition.y - 100}px, 0)`,
              opacity: isPreviewVisible ? 1 : 0,
              scale: isPreviewVisible ? 1 : 0.8,
              transition:
                'opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), scale 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            <div className="relative h-[180px] w-[280px] overflow-hidden rounded-xl bg-secondary">
              {isPreviewVisible ? (
                <img
                  src={DEVLOG_PREVIEW_IMAGE}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-out"
                  style={{
                    scale: isPreviewVisible ? 1 : 1.1,
                    filter: isPreviewVisible ? 'none' : 'blur(10px)',
                  }}
                  aria-hidden
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent" />
            </div>
          </div>

          <Link
            to="/devlog/$slug"
            params={{ slug: latestPost.slug }}
            className="group block"
            onMouseEnter={() => setIsPreviewVisible(true)}
            onMouseLeave={() => setIsPreviewVisible(false)}
          >
          <article className="relative border-t border-border py-5 transition-all duration-300 ease-out">
            <div
              className={`
                absolute inset-0 -mx-4 rounded-lg bg-secondary/50 px-4
                transition-all duration-300 ease-out
                ${isPreviewVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}
              `}
            />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span>{formatDevlogDate(latestPost.publishedAt)}</span>
                  <span>/</span>
                  <span>{latestPost.readingTime}</span>
                  <Badge variant="secondary" className="rounded-full">
                    {latestPost.confidence}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-medium tracking-tight text-foreground">
                    <span className="relative">
                      {latestPost.title}
                      <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-foreground transition-all duration-300 group-hover:w-full" />
                    </span>
                  </h3>
                  <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground transition-colors duration-300 group-hover:text-foreground/70">
                    {latestPost.summary}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {latestPost.themes.map((theme) => (
                    <Badge key={theme} variant="outline" className="rounded-full">
                      {theme}
                    </Badge>
                  ))}
                </div>
              </div>
              <ArrowUpRight
                className={`
                  mt-1 h-4 w-4 text-muted-foreground
                  transition-all duration-300 ease-out
                  ${
                    isPreviewVisible
                      ? 'translate-x-0 translate-y-0 opacity-100'
                      : '-translate-x-2 translate-y-2 opacity-0'
                  }
                `}
              />
            </div>
          </article>
          </Link>
        </>
      ) : (
        <p className="border-t border-border py-5 text-sm text-muted-foreground">
          Devlog notes will appear here once published.
        </p>
      )}
    </section>
  )
}
