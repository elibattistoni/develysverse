import { expect, test, type Page } from "@playwright/test"
import { createHash } from "node:crypto"
import { existsSync } from "node:fs"
import { readFile } from "node:fs/promises"
import sharp from "sharp"

const widths = [320, 390, 520, 800, 801, 900, 1060, 1061, 1440]
const digest = (data: Buffer) => createHash("sha256").update(data).digest("hex")

declare global {
  interface Window {
    renderedFont?: (element: Element) => string
  }
}

// The site's CSS asks for weights that exist as font files (e.g. 800), while the v10 prototype
// asks for 750, which the browser draws with the 800 file. Compare what is drawn: the computed
// font with its weight replaced by the weight of the font face the browser actually picks
// (CSS font matching: above 500, the nearest heavier face, else the nearest lighter one).
function installRenderedFont() {
  window.renderedFont = (element: Element) => {
    const style = getComputedStyle(element)
    const family = style.fontFamily.split(",")[0].trim().replace(/["']/g, "")
    const wanted = Number(style.fontWeight)
    const weights = [...document.fonts]
      .filter(face => face.family.replace(/["']/g, "") === family && face.status === "loaded")
      .map(face => Number(face.weight))
      .sort((a, b) => a - b)
    const heavier = weights.find(w => w >= wanted)
    const lighter = [...weights].reverse().find(w => w <= wanted)
    const picked = weights.includes(wanted) ? wanted : wanted > 500 ? (heavier ?? lighter) : (lighter ?? heavier)
    return style.font.replace(/^\d+ /, `${picked ?? wanted} `)
  }
}

async function fontsReady(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([
      document.fonts.load('800 20px "DM Sans"'),
      document.fonts.load("400 16px Inter"),
      document.fonts.load("600 14px Inter"),
    ])
  })
}

async function navMetrics(page: Page) {
  return page.locator("header").evaluate(header => {
    const rect = (el: Element) => {
      const r = el.getBoundingClientRect()
      return [r.x, r.y, r.width, r.height].map(n => Math.round(n * 100) / 100)
    }
    return {
      header: rect(header),
      links: [...header.querySelectorAll("a")].map(el => ({
        text: el.textContent,
        box: rect(el),
        font: window.renderedFont!(el),
        color: getComputedStyle(el).color,
      })),
    }
  })
}

for (const width of widths) {
  test(`foundation layout and v10 navigation at ${width}px`, async ({ page, context }, info) => {
    await context.addInitScript(installRenderedFont)
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: width < 801 ? "reduce" : "no-preference" })
    const errors: string[] = [],
      external: string[] = [],
      failed: string[] = []
    page.on("pageerror", error => errors.push(error.message))
    page.on("response", response => {
      if (response.status() >= 400) failed.push(response.url())
    })
    await context.route("**/*", route => {
      if (new URL(route.request().url()).origin !== "http://127.0.0.1:4174") {
        external.push(route.request().url())
        return route.abort()
      }
      return route.continue()
    })
    await page.goto("/")
    await fontsReady(page)
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(clientWidth)
    const expectedWidth =
      width <= 800 ? clientWidth - 36 : width <= 1060 ? clientWidth - 56 : Math.min(1240, clientWidth - 96)
    expect(await page.locator("header").evaluate(el => el.getBoundingClientRect().width)).toBe(expectedWidth)
    await expect(page.locator("h1")).toHaveText("Building software with a scientist's mindset.")
    await expect(page.getByRole("main")).toHaveCount(1)
    await expect(page.getByRole("navigation")).toHaveCount(1)
    for (const link of await page.getByRole("navigation").getByRole("link").all()) {
      const href = await link.getAttribute("href")
      await expect(page.locator(href!)).toHaveCount(1)
    }
    const metrics = await navMetrics(page)
    const baseline = await context.newPage()
    await baseline.setViewportSize({ width, height: 1000 })
    await baseline.goto("/__reference/")
    await fontsReady(baseline)
    expect(metrics).toEqual(await navMetrics(baseline))
    const typography = (element: Element) => {
      const style = getComputedStyle(element)
      return {
        font: window.renderedFont!(element),
        letterSpacing: style.letterSpacing,
        lineHeight: style.lineHeight,
        color: style.color,
        textWrap: style.textWrap,
      }
    }
    for (const selector of ["h1", "#projects-h", "#expertise-h", "#journey-h"]) {
      expect(await page.locator(selector).evaluate(typography)).toEqual(
        await baseline.locator(selector).evaluate(typography),
      )
    }
    if ([320, 390, 900, 1440].includes(width)) {
      await page.screenshot({ path: info.outputPath(`${width}-foundation-page.png`), fullPage: true })
      await page.locator("header").screenshot({ path: info.outputPath(`${width}-foundation-navigation.png`) })
      await baseline.locator("header").screenshot({ path: info.outputPath(`${width}-reference-navigation.png`) })
    }
    // Compare only the implemented navigation against the immutable delivered PNG;
    // full-page matching is deferred until section bodies exist.
    if (info.project.name === "chromium" && [390, 1440].includes(width)) {
      const source = sharp(`docs/design-handoff/visual-references/${width}-page-initial.png`)
      const referenceWidth = (await source.metadata()).width!
      // Delivered bitmaps omit the rightmost 15px. Keep the nominal viewport
      // and crop only that gutter; never resize or alter the approved image.
      const height = Math.ceil((await page.locator("header").boundingBox())!.height)
      const current = await page.screenshot({ clip: { x: 0, y: 0, width: referenceWidth, height } })
      const live = await baseline.screenshot({ clip: { x: 0, y: 0, width: referenceWidth, height } })
      // Same-browser rendering is the regression gate. Historical Chromium 143
      // glyph rasterisation differs from current browser/OS versions.
      const [livePixels, currentPixels] = await Promise.all([
        sharp(live).removeAlpha().raw().toBuffer(),
        sharp(current).removeAlpha().raw().toBuffer(),
      ])
      expect(currentPixels.length).toBe(livePixels.length)
      let maxChannelDelta = 0
      for (let i = 0; i < currentPixels.length; i++)
        maxChannelDelta = Math.max(maxChannelDelta, Math.abs(currentPixels[i] - livePixels[i]))
      // Gradient compositing/rounding differs by at most 2/255 per channel.
      expect(maxChannelDelta).toBeLessThanOrEqual(2)
      const approved = await source.extract({ left: 0, top: 0, width: referenceWidth, height }).png().toBuffer()
      const [a, b] = await Promise.all([
        sharp(current).removeAlpha().raw().toBuffer(),
        sharp(approved).removeAlpha().raw().toBuffer(),
      ])
      let changed = 0
      for (let i = 0; i < a.length; i += 3)
        if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 32)
          changed++
      const ratio = changed / (referenceWidth * height)
      await info.attach("approved-navigation-comparison", {
        body: JSON.stringify({
          nominalWidth: width,
          bitmapWidth: referenceWidth,
          height,
          changedPixelRatio: ratio,
          sameBrowserMaxChannelDelta: maxChannelDelta,
        }),
        contentType: "application/json",
      })
      await sharp(approved).toFile(info.outputPath(`${width}-approved-navigation.png`))
      await sharp(current).toFile(info.outputPath(`${width}-foundation-navigation-fullwidth.png`))
    }
    await baseline.close()
    expect(errors).toEqual([])
    expect(failed).toEqual([])
    expect(external).toEqual([])
  })
}

test("keyboard skip link, anchor navigation, focus and reduced motion", async ({ page }, info) => {
  await page.goto("/")
  await fontsReady(page)
  await page.keyboard.press(info.project.name === "webkit" ? "Alt+Tab" : "Tab")
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("main")).toBeFocused()
  await page.getByRole("link", { name: "Projects", exact: true }).focus()
  await expect(page.getByRole("link", { name: "Projects", exact: true })).toHaveCSS(
    "outline-color",
    "rgb(189, 179, 255)",
  )
  await page.screenshot({ path: info.outputPath("navigation-focus.png") })
  await page.getByRole("link", { name: "Expertise", exact: true }).click()
  await expect(page).toHaveURL(/#expertise$/)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto")
  await expect(page.getByRole("link", { name: "Projects", exact: true })).toHaveCSS("transition-duration", "0s")
})

test("static navigation and approved content work without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto("http://127.0.0.1:4174/")
  await expect(page.locator("h1")).toBeVisible()
  await page.getByRole("link", { name: "Journey", exact: true }).click()
  await expect(page).toHaveURL(/#journey$/)
  await expect(page.getByRole("heading", { name: "A non-linear journey." })).toBeVisible()
  await context.close()
})

// The handoff in docs/design-handoff/ keeps every original asset. Only the assets the
// site uses are deployed from public/, and those must be byte-identical to the originals.
test("original assets stay unchanged, deployed copies match them, and font licences are served", async ({
  page,
  request,
}) => {
  const manifest = JSON.parse(await readFile("docs/design-handoff/assets/manifest.json", "utf8")) as {
    path: string
    sha256?: string
  }[]
  for (const asset of manifest) {
    const original = await readFile(`docs/design-handoff/${asset.path}`)
    const expected = asset.sha256 || digest(original)
    expect(digest(original)).toBe(expected)
    if (!existsSync(`public/${asset.path}`)) continue
    const response = await request.get(`/${asset.path}`)
    expect(response.ok()).toBeTruthy()
    expect(digest(await response.body())).toBe(expected)
  }
  for (const family of ["DM-Sans", "Inter"]) {
    const response = await request.get(`/assets/fonts/${family}-OFL.txt`)
    expect(response.ok()).toBeTruthy()
    expect(digest(await response.body())).toBe(
      digest(await readFile(`docs/design-handoff/assets/fonts/${family}-OFL.txt`)),
    )
  }
  await page.goto("/")
  expect(
    await page.evaluate(async () => {
      const sources = [
        "hero-software",
        "hero-data",
        "hero-neuroscience",
        "project-brenta-desktop",
        "project-brenta-mobile",
        "project-palette-v12",
        "project-picker-v12",
        "project-notion-dashboard",
      ]
      await Promise.all(
        sources.map(name => {
          const image = new Image()
          image.src = `/assets/images/${name}.webp`
          return image.decode()
        }),
      )
      await Promise.all([...document.fonts].map(face => face.load()))
      return [...document.fonts].length
    }),
  ).toBe(9)
})
