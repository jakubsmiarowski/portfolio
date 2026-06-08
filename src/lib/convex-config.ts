export function getPublicConvexUrl() {
  const viteUrl =
    typeof import.meta !== 'undefined'
      ? import.meta.env.VITE_CONVEX_URL
      : undefined
  const processUrl =
    typeof process !== 'undefined'
      ? process.env.VITE_CONVEX_URL || process.env.CONVEX_URL
      : undefined

  return (viteUrl || processUrl || '').trim()
}

export function isPublicConvexConfigured() {
  return getPublicConvexUrl().length > 0
}
