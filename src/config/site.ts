/** Site-level settings. Edit here only. */
export const SITE = {
  name: 'WhaleTwits AI Directory',
  /** Public canonical URL, set at build time by VITE_PUBLIC_URL (the GitHub Pages workflow). null in preview builds:
   *  share drafts then carry no link and the page stays noindex. */
  canonicalUrl: (import.meta.env?.VITE_PUBLIC_URL || null) as string | null,
  /** True for private previews (no public URL configured). */
  previewBuild: !import.meta.env?.VITE_PUBLIC_URL,
  /** Date the catalog was last reviewed as a whole (ISO, UTC). Shown in the footer. */
  lastReviewed: '2026-12-29',
  timezoneNote: 'UTC',
} as const;
