export const SITE_URL = "https://develysverse.com"

/** What a closed door on the homepage says, and a page that has nothing to show yet. */
export const COMING_SOON = "Coming soon"

/** Asks search engines not to list a page: for the pages behind a closed door (they're not in the sitemap either). */
export const UNLISTED = { index: false } as const

/** The social preview, the same for every page (source: docs/brand/og/og-image.svg). */
export const OG_IMAGE = {
  url: "/og-image.png",
  width: 2400,
  height: 1260,
  alt: "develysverse — Elisa Battistoni, Software Engineer — “Building software with a scientist's mindset.” A red lens over the headline reads “with an engineer's”.",
} as const
