import { expect, test, type Locator, type Page } from "@playwright/test"
import { createHash } from "node:crypto"
import { existsSync } from "node:fs"
import { readFile, readdir } from "node:fs/promises"
import { MENU } from "./notes-sites"

// L · Lens foundations (design amendment of 5 December 2026): container, header, footer,
// tokens and self-hosted fonts.
const widths = [320, 390, 520, 640, 800, 900, 1060, 1280, 1440]
const digest = (data: Buffer) => createHash("sha256").update(data).digest("hex")
const RED = "rgb(255, 77, 109)"
const FONT_FACES = ['800 21px "Bricolage Grotesque"', "400 16px Geist", "600 16px Geist", '400 12px "Geist Mono"']

async function fontsReady(page: Page) {
  await page.evaluate(async faces => {
    await document.fonts.ready
    await Promise.all(faces.map(face => document.fonts.load(face)))
  }, FONT_FACES)
}

// Browsers serialise font-family differently (WebKit drops the quotes): compare the first name only.
const firstFamily = (locator: Locator) =>
  locator.evaluate(el => getComputedStyle(el).fontFamily.split(",")[0].trim().replace(/["']/g, ""))

for (const width of widths) {
  test(`Lens container, header and footer at ${width}px`, async ({ page, context, baseURL }, info) => {
    await page.setViewportSize({ width, height: 1000 })
    const errors: string[] = [],
      external: string[] = [],
      failed: string[] = []
    page.on("pageerror", error => errors.push(error.message))
    page.on("response", response => {
      if (response.status() >= 400) failed.push(response.url())
    })
    await context.route("**/*", route => {
      if (new URL(route.request().url()).origin !== new URL(baseURL!).origin) {
        external.push(route.request().url())
        return route.abort()
      }
      return route.continue()
    })
    await page.goto("/")
    await fontsReady(page)

    const { clientWidth, scrollWidth, innerWidth } = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }))
    expect(scrollWidth).toBe(clientWidth)
    // At most 1280px including a side padding of clamp(24px, 5vw, 72px).
    const gutter = Math.min(72, Math.max(24, innerWidth * 0.05))
    const expected = Math.min(clientWidth - 2 * gutter, 1280 - 2 * gutter)
    for (const selector of ["header", "body > div > footer"]) {
      const box = await page.locator(selector).evaluate(el => {
        const r = el.getBoundingClientRect()
        return { x: r.x, width: r.width }
      })
      expect(box.width).toBeCloseTo(expected, 0)
      expect(box.x).toBeCloseTo((clientWidth - expected) / 2, 0)
    }

    await expect(page.getByRole("main")).toHaveCount(1)
    await expect(page.getByRole("navigation")).toHaveCount(1)
    const nav = page.getByRole("navigation")
    await expect(nav.getByRole("link")).toHaveText(["develysverse.", ...MENU])
    for (const link of await nav.getByRole("link").all()) {
      const href = await link.getAttribute("href")
      if (href!.startsWith("#")) await expect(page.locator(href!)).toHaveCount(1)
      // Touch targets stay at least 44px high.
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    }
    // The page clips horizontal overflow, so "no horizontal scroll" alone can't catch a link
    // pushed off screen: every nav and footer link must fit inside the viewport.
    const footerLink = page.getByRole("contentinfo").getByRole("link", { name: "Back to top" })
    for (const link of [...(await nav.getByRole("link").all()), footerLink]) {
      const box = (await link.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(clientWidth)
      expect(box.height).toBeGreaterThanOrEqual(44)
    }
    // Narrow screens: the links wrap onto their own row below the wordmark.
    if (width <= 390) {
      const brand = (await nav.getByRole("link", { name: "develysverse home" }).boundingBox())!
      for (const name of MENU) {
        const link = (await nav.getByRole("link", { name, exact: true }).boundingBox())!
        expect(link.y, name).toBeGreaterThanOrEqual(brand.y + brand.height - 1)
      }
    }
    await expect(nav.getByRole("link", { name: "Work" })).toHaveAttribute("href", "#projects")
    expect(await firstFamily(nav.getByRole("link", { name: "Work" }))).toBe("Geist Mono")
    expect(await firstFamily(nav.getByRole("link", { name: "develysverse home" }))).toBe("Bricolage Grotesque")
    expect(await firstFamily(page.locator("body"))).toBe("Geist")
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(13, 12, 12)")
    await expect(page.locator("body")).toHaveCSS("color", "rgb(244, 241, 236)")

    if ([320, 390, 900, 1440].includes(width)) {
      await page.screenshot({ path: info.outputPath(`${width}-foundation-page.png`), fullPage: true })
      await page.locator("header").screenshot({ path: info.outputPath(`${width}-foundation-header.png`) })
    }
    expect(errors).toEqual([])
    expect(failed).toEqual([])
    expect(external).toEqual([])
  })
}

test("keyboard skip link, anchor navigation, red focus and reduced motion", async ({ page }, info) => {
  await page.goto("/")
  await fontsReady(page)
  await page.keyboard.press(info.project.name === "webkit" ? "Alt+Tab" : "Tab")
  const skip = page.getByRole("link", { name: "Skip to content" })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  await expect(skip).toHaveCSS("background-color", RED)
  // The ring is light on the red pill (a red ring would vanish there).
  await expect(skip).toHaveCSS("outline-style", "solid")
  await expect(skip).toHaveCSS("outline-width", "2px")
  await expect(skip).toHaveCSS("outline-color", "rgb(244, 241, 236)")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("main")).toBeFocused()
  const work = page.getByRole("link", { name: "Work", exact: true })
  await work.focus()
  await expect(work).toHaveCSS("outline-style", "solid")
  await expect(work).toHaveCSS("outline-width", "2px")
  await expect(work).toHaveCSS("outline-color", RED)
  await expect(work).toHaveCSS("color", RED)
  await page.screenshot({ path: info.outputPath("navigation-focus.png") })
  await page.getByRole("link", { name: "Expertise", exact: true }).click()
  await expect(page).toHaveURL(/#expertise$/)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto")
  await expect(work).toHaveCSS("transition-duration", "0s")
})

test("Back to top and the wordmark bring the header back into view", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    // Back to top: from the bottom of the page, the header comes fully into view.
    await page.goto("/")
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await page.getByRole("link", { name: "Back to top" }).click()
    await expect(page).toHaveURL(/#top$/)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    await expect(page.getByRole("banner")).toBeInViewport({ ratio: 1 })
    // The wordmark: start from another fragment, so the check proves the click changed it.
    await page.goto("/#projects")
    const wordmark = page.getByRole("link", { name: "develysverse home" })
    await expect(wordmark).toHaveAttribute("href", "#top")
    await wordmark.click()
    await expect(page).toHaveURL(/#top$/)
    await expect(page.getByRole("banner")).toBeInViewport({ ratio: 1 })
  }
})

test("static navigation works without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto(`${baseURL}/`)
  await expect(page.locator("h1")).toBeVisible()
  await page.getByRole("link", { name: "Journey", exact: true }).click()
  await expect(page).toHaveURL(/#journey$/)
  await expect(page.locator("#journey")).toBeVisible()
  await context.close()
})

// The fonts the browser loads (Next bundles them into /_next/static/media/) must be the ones
// recorded in docs/brand/fonts/woff2-manifest.json, with their licences published; no unused
// font copies in public/. The old v10 handoff in docs/design-handoff/ stays byte-identical.
test("loaded fonts match the manifest, licences are served, the v10 handoff is unchanged", async ({
  page,
  request,
}) => {
  const fonts = JSON.parse(await readFile("docs/brand/fonts/woff2-manifest.json", "utf8")) as {
    fonts: { target: string; targetSha256: string }[]
  }
  expect(fonts.fonts).toHaveLength(3)
  await page.goto("/")
  await fontsReady(page)
  const loaded = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .map(entry => entry.name)
      .filter(name => name.endsWith(".woff2")),
  )
  expect(loaded).toHaveLength(3)
  const hashes = await Promise.all(
    loaded.map(async url => {
      const response = await request.get(url)
      expect(response.ok()).toBeTruthy()
      return digest(await response.body())
    }),
  )
  expect(hashes.sort()).toEqual(fonts.fonts.map(font => font.targetSha256).sort())
  expect((await readdir("public", { recursive: true })).filter(file => /\.(woff2?|ttf|otf)$/.test(file))).toEqual([])
  for (const family of ["Bricolage-Grotesque", "Geist", "Geist-Mono"]) {
    const response = await request.get(`/assets/fonts/${family}-OFL.txt`)
    expect(response.ok()).toBeTruthy()
    expect(await response.text()).toContain("SIL OPEN FONT LICENSE Version 1.1")
  }

  const handoff = JSON.parse(await readFile("docs/design-handoff/assets/manifest.json", "utf8")) as {
    path: string
    sha256?: string
  }[]
  for (const asset of handoff) {
    const original = await readFile(`docs/design-handoff/${asset.path}`)
    const expected = asset.sha256 || digest(original)
    expect(digest(original)).toBe(expected)
    if (!existsSync(`public/${asset.path}`)) continue
    const response = await request.get(`/${asset.path}`)
    expect(response.ok()).toBeTruthy()
    expect(digest(await response.body())).toBe(expected)
  }

  expect(
    await page.evaluate(async () => {
      await Promise.all([...document.fonts].map(face => face.load()))
      return [...document.fonts].map(face => `${face.family.replace(/["']/g, "")} ${face.style} ${face.weight}`).sort()
    }),
  ).toEqual([
    "Bricolage Grotesque normal 800",
    // The first note's italic, under a name of its own: the homepage doesn't load it.
    "Geist Italic italic 400 600",
    "Geist Mono normal 400 500",
    "Geist normal 400 600",
  ])
})
