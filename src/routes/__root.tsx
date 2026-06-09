import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router'

import { Toaster } from '@/components/ui/sonner'
import { ThemeProvider } from '@/components/theme-provider'
import { getPublicConvexUrl } from '@/lib/convex-config'
import { getSitePersonName } from '@/lib/seo'

import ConvexProvider from '../integrations/convex/provider'

import appCss from '../styles.css?url'

function serializePublicEnv() {
  return JSON.stringify({
    VITE_CONVEX_URL: getPublicConvexUrl(),
  }).replace(/</g, '\\u003c')
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: `${getSitePersonName()} · Portfolio`,
      },
    ],
    links: [
      {
        rel: 'manifest',
        href: '/manifest.json',
      },
      {
        rel: 'icon',
        type: 'image/svg+xml',
        href: '/favicon.svg',
      },
      {
        rel: 'icon',
        type: 'image/jpeg',
        href: '/kuba.jpeg',
      },
      {
        rel: 'apple-touch-icon',
        href: '/kuba.jpeg',
      },
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),

  component: RootComponent,
  shellComponent: RootDocument,
})

function RootComponent() {
  return <Outlet />
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `window.__PUBLIC_ENV__=${serializePublicEnv()};`,
          }}
        />
        <ThemeProvider>
          <ConvexProvider>
            {children}
            <Toaster />
          </ConvexProvider>
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  )
}
