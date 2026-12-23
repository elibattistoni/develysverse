import { existsSync, readdirSync } from "node:fs"
import { networkInterfaces } from "node:os"

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ""
const development = process.env.NODE_ENV === "development"

// The pages of app/notes/ are called page.notes.tsx. That ending counts as a page only when there is
// something to show, so a build without notes has no /notes/ at all. Samples: see lib/notes.ts.
const notesFolder = new URL("content/notes/", import.meta.url)
const hasNotes = existsSync(notesFolder) && readdirSync(notesFolder).some(file => file.endsWith(".md"))
const samples = process.env.NOTES_SAMPLES ?? "3"
if (development && !/^[0-3]$/.test(samples)) throw new Error(`NOTES_SAMPLES must be 0, 1, 2 or 3, not "${samples}"`)
const hasSamples = development && samples !== "0"

// This computer's own addresses, so a phone on the same network can open the development site.
const ownAddresses = () =>
  Object.values(networkInterfaces())
    .flat()
    .filter(address => address.family === "IPv4" && !address.internal)
    .map(({ address }) => address)

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  // Pages are written as <route>/index.html: GitHub Pages serves /neurolab/ only from that file.
  trailingSlash: true,
  pageExtensions: ["tsx", "ts", "jsx", "js", ...(hasNotes || hasSamples ? ["notes.tsx"] : [])],
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
  images: { unoptimized: true },
  ...(development && { allowedDevOrigins: ownAddresses() }),
}

export default nextConfig
