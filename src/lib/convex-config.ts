declare global {
  interface Window {
    __PUBLIC_ENV__?: {
      VITE_CONVEX_URL?: string
    }
  }
}

export function getPublicConvexUrl() {
  const viteUrl =
    typeof import.meta !== 'undefined'
      ? import.meta.env.VITE_CONVEX_URL
      : undefined
  const processUrl =
    typeof process !== 'undefined'
      ? process.env.VITE_CONVEX_URL || process.env.CONVEX_URL
      : undefined
  const windowUrl =
    typeof window !== 'undefined'
      ? window.__PUBLIC_ENV__?.VITE_CONVEX_URL
      : undefined

  return (viteUrl || processUrl || windowUrl || '').trim()
}

export function isPublicConvexConfigured() {
  return getPublicConvexUrl().length > 0
}
