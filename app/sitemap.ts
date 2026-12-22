import type { MetadataRoute } from "next"
import { NEUROLAB } from "@/lib/data/neurolab"
import { SITE_URL } from "@/lib/site"

export const dynamic = "force-static"

// lastModified is the build date: every deploy rebuilds the site.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()
  return [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}${NEUROLAB.path}`, lastModified, changeFrequency: "monthly", priority: 0.8 },
  ]
}
