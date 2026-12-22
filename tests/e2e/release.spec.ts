import { expect, test, type Page } from "@playwright/test"
import type { AxeResults } from "axe-core"
import { readFile } from "node:fs/promises"

const disciplines = ["Software Engineering", "Data Science", "Cognitive Neuroscience"]
async function ready(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      [...document.querySelectorAll<HTMLImageElement>("img")]
        // Selected work's preview images have no source on screens without a preview.
        .filter(image => {
          const source = image.parentElement!.querySelector("source[media]")
          return !source || matchMedia(source.getAttribute("media")!).matches
        })
        .map(image => {
          image.loading = "eager"
          return image.decode()
        }),
    )
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
  })
}
async function allDetails(page: Page) {
  for (const title of disciplines) await page.getByRole("button", { name: `Details: ${title}`, exact: true }).click()
  // Another Journey chapter than the one shown at first.
  await page.getByRole("tab", { name: "2010–2015 The Origin", exact: true }).click()
}
async function audit(page: Page): Promise<AxeResults> {
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") })
  return page.evaluate(async () => {
    const engine = (window as typeof window & { axe: typeof import("axe-core") }).axe
    return engine.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
    })
  })
}

for (const width of [320, 390, 900, 1440]) {
  test(`accessibility audit covers overview, expanded content and copy fallback at ${width}px`, async ({
    page,
  }, info) => {
    test.setTimeout(60000)
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/")
    await ready(page)
    for (const state of ["initial", "expanded", "copy-fallback"] as const) {
      if (state === "expanded") await allDetails(page)
      if (state === "copy-fallback") {
        await page.evaluate(() =>
          Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true }),
        )
        await page.locator("#contact button").click()
      }
      const result = await audit(page)
      await info.attach(`axe-${width}-${state}`, {
        body: JSON.stringify({
          width,
          state,
          axeVersion: result.testEngine.version,
          violations: result.violations,
          incomplete: result.incomplete,
          passes: result.passes.map(rule => rule.id),
        }),
        contentType: "application/json",
      })
      expect(
        result.violations.map(rule => ({
          id: rule.id,
          impact: rule.impact,
          nodes: rule.nodes.map(node => ({ target: node.target, summary: node.failureSummary })),
        })),
      ).toEqual([])
    }
  })
}

for (const width of [320, 640, 720]) {
  test(`reflow and enlarged text keep complete content usable at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/")
    await ready(page)
    await allDetails(page)
    const measure = () =>
      page.evaluate(() => ({
        width: document.documentElement.clientWidth,
        scroll: document.documentElement.scrollWidth,
      }))
    let dimensions = await measure()
    expect(dimensions.scroll).toBe(dimensions.width)
    await expect(page.locator("#expertise a[href^='https://doi.org/']")).toHaveCount(4)
    for (const link of await page.locator("#expertise a[href^='https://doi.org/']").all()) {
      await link.scrollIntoViewIfNeeded()
      await expect(link).toBeInViewport()
    }
    // Browser text-only enlargement analogue: double every computed font size,
    // keeping the CSS viewport fixed, then check expanded faces and disclosures.
    // Actual browser zoom / real-device testing remains separately recorded.
    if (width === 720) {
      await page.evaluate(() => {
        const elements = [...document.querySelectorAll<HTMLElement>("body, body *:not(svg):not(svg *)")]
        const sizes = elements.map(element => parseFloat(getComputedStyle(element).fontSize))
        elements.forEach((element, index) => (element.style.fontSize = `${sizes[index] * 2}px`))
      })
      dimensions = await measure()
      expect(dimensions.scroll).toBe(dimensions.width)
    }
    await page.locator("#contact button").scrollIntoViewIfNeeded()
    await page.screenshot({
      path: info.outputPath(`${width}-expanded-reflow${width === 720 ? "-text-200" : ""}.png`),
      fullPage: true,
    })
    await expect(page.getByRole("link", { name: "Back to top" })).toBeVisible()
    const clipped = (selector: string) =>
      page
        .locator(selector)
        .evaluate(root =>
          [...root.querySelectorAll<HTMLElement>("p, strong, a, button")]
            .filter(
              element =>
                element.scrollWidth > element.clientWidth + 1 && getComputedStyle(element).overflowX === "hidden",
            )
            .map(element => element.textContent),
        )
    // Every Journey chapter, one tab at a time.
    for (const tab of await page.locator("#journey [role=tab]").all()) {
      await tab.click()
      expect(await clipped("#journey")).toEqual([])
    }
    expect(await clipped("#contact")).toEqual([])
  })
}

test("enlarged text at 320px keeps Selected work, Expertise and Contact inside the screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 1000 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await ready(page)
  for (const title of disciplines) await page.getByRole("button", { name: `Details: ${title}`, exact: true }).click()
  // The page wrapper clips overflow, so the page never gets wider: check each element's box and the
  // boxes of its text lines (a word can spill out of a box that itself stays inside the screen).
  await page.evaluate(() => {
    const elements = [...document.querySelectorAll<HTMLElement>("body, body *:not(svg):not(svg *)")]
    const sizes = elements.map(element => parseFloat(getComputedStyle(element).fontSize))
    elements.forEach((element, index) => (element.style.fontSize = `${sizes[index] * 2}px`))
  })
  await page.evaluate(() => document.fonts.ready)
  const outside = await page.evaluate(() => {
    const width = document.documentElement.clientWidth
    return [
      ...document.querySelectorAll<HTMLElement>(
        ":is(#projects, #expertise, #contact) :is(h2, h3, h4, p, a, li, strong, button)",
      ),
    ]
      .filter(element => {
        const text = document.createRange()
        text.selectNodeContents(element)
        return [element.getBoundingClientRect(), ...text.getClientRects()].some(
          box => box.width > 0 && (box.left < -1 || box.right > width + 1),
        )
      })
      .map(element => `${element.tagName} ${element.textContent?.slice(0, 40)}`)
  })
  expect(outside).toEqual([])
})

test("production metadata, original branding and static delivery are internally consistent", async ({
  page,
  request,
}) => {
  await page.goto("/")
  await expect(page).toHaveTitle("Elisa Battistoni — Software Engineer")
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  const description = "Software Engineer with a PhD in Cognitive Neuroscience and a background in Data Science."
  for (const selector of [
    'meta[name="description"]',
    'meta[property="og:description"]',
    'meta[name="twitter:description"]',
  ])
    await expect(page.locator(selector)).toHaveAttribute("content", description)
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", "https://develysverse.com/")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://develysverse.com/")
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute("content", /width=device-width/)
  expect(await page.locator('meta[name="viewport"]').getAttribute("content")).not.toMatch(
    /user-scalable=no|maximum-scale=1(?:,|$)/,
  )
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0)
  // Brand files: follow the URLs the page links to (not fixed paths), so a broken link fails too.
  // A link must point where it is published from: the page's own origin, or the canonical domain for
  // the social preview (scrapers fetch it from there). The file is then requested from the local
  // preview server by its path and query.
  const href = async (selector: string, attribute = "href", origin = new URL(page.url()).origin) => {
    const value = await page.locator(selector).getAttribute(attribute)
    expect(value, selector).toBeTruthy()
    const url = new URL(value as string, page.url())
    expect(url.origin, selector).toBe(origin)
    return url.pathname + url.search
  }
  const manifestResponse = await request.get(await href('link[rel="manifest"]'))
  expect(manifestResponse.ok()).toBeTruthy()
  expect(manifestResponse.headers()["content-type"]).toBe("application/manifest+json")
  expect((await manifestResponse.json()).icons).toEqual([
    { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
  ])
  // Every PNG must be served as a PNG and decode in the browser at its exact size (a truncated or
  // wrong-sized file fails here, whatever its header or the manifest says).
  const pngs: [string, number, number][] = [
    [await href('meta[property="og:image"]', "content", "https://develysverse.com"), 2400, 1260],
    [await href('link[rel="apple-touch-icon"]'), 180, 180],
    ["/icons/icon-192.png", 192, 192],
    ["/icons/icon-512.png", 512, 512],
  ]
  for (const [src, width, height] of pngs) {
    const response = await request.get(src)
    expect(response.ok(), src).toBeTruthy()
    expect(response.headers()["content-type"], src).toBe("image/png")
    const size = await page.evaluate(async url => {
      const image = new Image()
      image.src = url
      await image.decode()
      return [image.naturalWidth, image.naturalHeight]
    }, src)
    expect(size, src).toEqual([width, height])
  }
  // The favicon draws its letter as a path: a standalone SVG can't load the site's fonts.
  const icon = await request.get(await href('link[rel="icon"]'))
  expect(icon.ok()).toBeTruthy()
  expect(icon.headers()["content-type"]).toBe("image/svg+xml")
  const iconSvg = await icon.text()
  expect(iconSvg).not.toMatch(/@font-face|@import|url\(/)
  const parsed = await page.evaluate(text => {
    const svg = new DOMParser().parseFromString(text, "image/svg+xml")
    return {
      valid: svg.documentElement.localName === "svg" && !svg.querySelector("parsererror"),
      textOrImages: svg.querySelectorAll("text, image, foreignObject").length,
      longestPath: Math.max(0, ...[...svg.querySelectorAll("path")].map(path => path.getAttribute("d")?.length ?? 0)),
    }
  }, iconSvg)
  expect(parsed).toEqual({ valid: true, textOrImages: 0, longestPath: expect.any(Number) })
  expect(parsed.longestPath, "the glyph path of the favicon").toBeGreaterThan(200)
  expect((await readFile("out/CNAME", "utf8")).trim()).toBe("develysverse.com")
  for (const selector of ["main", "nav", "footer", "h1"]) await expect(page.locator(selector)).toHaveCount(1)
})

test("screen-reader structure exposes only the face that is shown", async ({ page, context, browserName }) => {
  await page.goto("/")
  await ready(page)
  const accessibility = browserName === "chromium" ? await context.newCDPSession(page) : null
  for (const title of disciplines) {
    const button = page.getByRole("button", { name: `Details: ${title}`, exact: true })
    await button.click()
    await expect(button).toHaveAttribute("aria-expanded", "true")
    // Safari doesn't focus a button on click.
    if (browserName !== "webkit") await expect(button).toBeFocused()
    const card = page.getByRole("article", { name: title, exact: true })
    await expect(card.locator("[inert]")).toHaveCount(1)
    await expect(card.locator("[inert] h3")).toHaveText(title)
    await expect(card.getByRole("group", { name: `${title} details`, exact: true })).toBeVisible()
    if (accessibility) {
      const tree = await accessibility.send("Accessibility.getFullAXTree")
      const exposed = (role: string, name: string) =>
        tree.nodes.filter(node => !node.ignored && node.role?.value === role && node.name?.value === name)
      expect(exposed("heading", title)).toHaveLength(0)
      expect(exposed("group", `${title} details`)).toHaveLength(1)
    }
    await button.click()
    await expect(button).toHaveAttribute("aria-expanded", "false")
    if (browserName !== "webkit") await expect(button).toBeFocused()
    await expect(card.locator("[inert]")).toHaveCount(1)
    await expect(card.getByRole("heading", { name: title, exact: true })).toBeVisible()
    if (accessibility) {
      const tree = await accessibility.send("Accessibility.getFullAXTree")
      expect(
        tree.nodes.filter(
          node => !node.ignored && node.role?.value === "group" && node.name?.value === `${title} details`,
        ),
      ).toHaveLength(0)
    }
  }
  await expect(page.getByRole("status")).toHaveCount(1)
})
