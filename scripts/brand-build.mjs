// Render the brand SVGs to the PNGs the site publishes.
//   npm run og     docs/brand/og/og-image.svg → public/og-image.png (2400×1260: 1200×630 at 2× for sharp text)
//   npm run icons  app/icon.svg → app/apple-icon.png (180), public/icons/icon-192.png and icon-512.png
// Re-run after editing an SVG (app/icon.svg comes from docs/brand/logo/build_logos.py).
// Uses Playwright's Chromium (a devDependency already) instead of sharp, because the OG image
// loads the site's self-hosted fonts, which librsvg can't use. Screenshots carry no EXIF data.
// Needs the browser once: `npx playwright install chromium`.
import { chromium } from "@playwright/test"
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

const icon = (output, size) => ({ input: "app/icon.svg", output, width: size, height: size, scale: 1, fonts: [] })

const TARGETS = {
  og: [
    {
      input: "docs/brand/og/og-image.svg",
      output: "public/og-image.png",
      width: 1200,
      height: 630,
      scale: 2,
      // [CSS font shorthand, weight] for every face the SVG uses.
      fonts: [
        ["800 80px 'Bricolage Grotesque'", 800],
        ["400 19px 'Geist Mono'", 400],
      ],
    },
  ],
  icons: [
    icon("app/apple-icon.png", 180),
    icon("public/icons/icon-192.png", 192),
    icon("public/icons/icon-512.png", 512),
  ],
}

const target = process.argv[2]
if (!TARGETS[target]) {
  console.error(`Usage: node scripts/brand-build.mjs <${Object.keys(TARGETS).join("|")}>`)
  process.exit(1)
}

const browser = await chromium.launch()
try {
  for (const { input, output, width, height, scale, fonts } of TARGETS[target]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale })
    // Opened as a file (the OG image's @import of the font CSS needs the file URL), then sized to
    // the target, so the 32 px favicon scales up as vectors instead of being screenshotted small.
    await page.goto(pathToFileURL(path.resolve(input)).href, { waitUntil: "load" })
    await page.evaluate(
      ([w, h]) => {
        document.documentElement.setAttribute("width", w)
        document.documentElement.setAttribute("height", h)
      },
      [width, height],
    )
    await page.evaluate(() => document.fonts.ready)
    // document.fonts.check() returns true when no font face is declared at all (e.g. the font
    // stylesheet failed to load), and load() can return a different weight than asked for.
    // So require a loaded face whose weight range covers the requested one.
    const missing = await page.evaluate(async fonts => {
      const covers = (face, weight) => {
        const [min, max = min] = face.weight
          .split(/\s+/)
          .map(w => (w === "normal" ? 400 : w === "bold" ? 700 : Number(w)))
        return face.status === "loaded" && min <= weight && weight <= max
      }
      const loaded = await Promise.all(fonts.map(([font]) => document.fonts.load(font).catch(() => [])))
      return fonts.filter(([, weight], i) => !loaded[i].some(face => covers(face, weight))).map(([font]) => font)
    }, fonts)
    if (missing.length) throw new Error(`${input}: fonts not loaded: ${missing.join(", ")}`)
    await page.screenshot({ path: output, clip: { x: 0, y: 0, width, height } })
    await page.close()
    console.log(`✓ ${output} (${(fs.statSync(output).size / 1024).toFixed(1)}KB)`)
  }
} finally {
  await browser.close()
}
