import type { MetadataRoute } from "next"
import { NEUROLAB } from "@/lib/data/neurolab"
import { notePath, NOTES } from "@/lib/data/notes"
import { getNotes } from "@/lib/notes"
import { SITE_URL } from "@/lib/site"

export const dynamic = "force-static"

// lastModified is the build date: every deploy rebuilds the site.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()
  const notes = getNotes()
  // A page behind a closed door isn't listed.
  const pages = [
    ...(NEUROLAB.doorOpen ? [NEUROLAB.path] : []),
    ...(notes.length > 0 ? [NOTES.path] : []),
    ...notes.map(notePath),
  ]
  return [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: "monthly", priority: 1 },
    ...pages.map(path => ({
      url: `${SITE_URL}${path}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ]
}
