import { expect, test, type Page } from "@playwright/test"
import type { AxeResults } from "axe-core"

// The NeuroLab page and its door on the homepage (docs/implementation/design-amendments.md, 22 December 2026).
const RED = "rgb(255, 77, 109)"
const PROJECTS = [
  ["NeuroGaze", "Where did the gaze marker go?", "01 · Experimental tool"],
  ["NeuroToolkit", "Can someone else reproduce this brain signal figure?", "02 · Data analysis"],
  ["NeuroVision", "What makes a visual search trial usable?", "03 · Experimental tool"],
  ["NeuroAtlas", "Can you locate a cortical region from another angle?", "04 · Educational model"],
  ["NeuroDecide", "Would waiting change your mind?", "05 · Simulation"],
] as const

const doors = (page: Page) => page.locator("#projects").getByRole("region", { name: "Pages of their own" })
const door = (page: Page) => doors(page).locator("> div")
const doorLink = (page: Page) => doors(page).getByRole("link", { name: "NeuroLab", exact: true })
const box = async (locator: ReturnType<Page["locator"]>) => (await locator.boundingBox())!

async function noOverflow(page: Page) {
  // The page clips horizontal overflow: check each element's box too.
  const outside = await page.evaluate(() => {
    const width = document.documentElement.clientWidth
    return [...document.querySelectorAll<HTMLElement>("header a, main *:not(svg *), footer *")]
      .filter(element => {
        const text = document.createRange()
        text.selectNodeContents(element)
        const boxes = element.closest("svg") ? [] : [...text.getClientRects()]
        return [element.getBoundingClientRect(), ...boxes].some(
          rect => rect.width > 0 && (rect.left < -1 || rect.right > width + 1),
        )
      })
      .map(element => `${element.tagName} ${element.textContent?.slice(0, 40)}`)
  })
  expect(outside).toEqual([])
}

test("the door opens the page, and every way back leads to Selected work", async ({ page }) => {
  await page.goto("/")
  await expect(doors(page).getByRole("link")).toHaveCount(1)
  await expect(door(page)).toContainText("5 projects in progress")
  // The whole door is the link: click far from the title, on the disc.
  const area = await box(door(page))
  await door(page).click({ position: { x: area.width - 80, y: area.height / 2 } })
  await expect(page).toHaveURL(/\/neurolab\/$/)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("NeuroLab")
  await page.reload()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("NeuroLab")
  for (const name of ["Selected work", "Back to Selected work"]) {
    await page.goto("/neurolab/")
    await page.getByRole("main").getByRole("link", { name, exact: true }).click()
    await expect(page).toHaveURL(/\/#projects$/)
    await expect(page.getByRole("heading", { name: "Selected work" })).toBeInViewport()
  }
})

test("the header links open the homepage and its sections", async ({ page }) => {
  await page.goto("/neurolab/")
  const nav = page.getByRole("navigation")
  const targets = [
    ["develysverse home", "/"],
    ["Work", "/#projects"],
    ["Expertise", "/#expertise"],
    ["Journey", "/#journey"],
    ["Contact", "/#contact"],
  ] as const
  await expect(nav.getByRole("link")).toHaveCount(targets.length)
  for (const [name, href] of targets)
    await expect(nav.getByRole("link", { name, exact: true })).toHaveAttribute("href", href)
  await nav.getByRole("link", { name: "Journey", exact: true }).click()
  await expect(page).toHaveURL(/\/#journey$/)
  await expect(page.locator("#journey")).toBeInViewport()
})

test("the page names its projects, their kinds and their limits, and links none of them", async ({ page }) => {
  await page.goto("/neurolab/")
  await expect(page.getByText("5 projects · all in progress", { exact: true })).toBeVisible()
  await expect(
    page.getByText("Experimental tools · Data analyses · Educational models · Simulations", { exact: true }),
  ).toBeVisible()
  const rows = page.getByRole("article")
  await expect(rows).toHaveCount(PROJECTS.length)
  for (const [index, [name, question, kind]] of PROJECTS.entries()) {
    const row = rows.nth(index)
    await expect(row.getByRole("heading", { level: 2, name: `${name} ${question}`, exact: true })).toBeVisible()
    await expect(row.getByText(kind, { exact: true })).toBeVisible()
    await expect(row.getByRole("term")).toHaveText(["Shows", "Doesn’t show"])
    await expect(row.getByRole("img", { name: /.+/ })).toHaveCount(1)
    await expect(row.getByRole("link")).toHaveCount(0)
  }
  // Every link of the page stays on this site.
  const origin = new URL(page.url()).origin
  for (const link of await page.getByRole("link").all())
    expect(await link.evaluate(a => (a as HTMLAnchorElement).origin)).toBe(origin)
})

test("the page has its own metadata and sitemap entry", async ({ page, request }) => {
  await page.goto("/neurolab/")
  await expect(page).toHaveTitle("NeuroLab — Elisa Battistoni")
  const url = "https://develysverse.com/neurolab/"
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", url)
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", url)
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "NeuroLab — Elisa Battistoni")
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og-image\.png$/)
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1)
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`<loc>${url}</loc>`)
})

test("the page is complete without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL })
  const page = await context.newPage()
  await page.goto("/neurolab/")
  await expect(page.getByRole("navigation").getByRole("link")).toHaveCount(5)
  await expect(page.getByRole("main").getByRole("link")).toHaveText([/Selected work$/, /Back to Selected work$/])
  for (const [index, [, question]] of PROJECTS.entries()) {
    const row = page.getByRole("article").nth(index)
    await expect(row.getByText(question, { exact: true })).toBeVisible()
    await expect(row.getByRole("img")).toBeVisible()
    // The kind, what it does and the status, then the two texts of the evidence.
    await expect(row.locator("p")).toHaveCount(3)
    await expect(row.getByRole("definition")).toHaveCount(2)
    for (const text of await row.locator("p, dd").all()) {
      await expect(text).toBeVisible()
      await expect(text).toHaveText(/\S/)
    }
  }
  await context.close()
})

for (const [width, layout] of [
  [1440, "wide"],
  [901, "wide"],
  [900, "middle"],
  [641, "middle"],
  [640, "narrow"],
  [390, "narrow"],
  [320, "narrow"],
] as const) {
  test(`page layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto("/neurolab/")
    await page.evaluate(() => document.fonts.ready)
    const row = page.getByRole("article").first()
    const lens = await box(row.getByRole("img"))
    const heading = await box(row.getByRole("heading"))
    const evidence = await box(row.locator("dl"))
    // The drawing is inside the lens's 1.5px ring.
    const size = { wide: 220, middle: 140, narrow: 112 }[layout]
    expect(Math.abs(lens.width - size)).toBeLessThanOrEqual(3)
    if (layout === "wide") expect(evidence.x).toBeGreaterThan(heading.x + 100)
    else expect(evidence.x).toBeCloseTo(heading.x, 0)
    if (layout === "narrow") expect(heading.y).toBeGreaterThan(lens.y + lens.height)
    else expect(heading.x).toBeGreaterThan(lens.x + lens.width)
    await noOverflow(page)
    for (const link of await page.locator(":is(header, main, footer) a").all())
      expect((await box(link)).height, (await link.textContent())!).toBeGreaterThanOrEqual(43.9)
  })
}

test("enlarged text at 320px stays inside the screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 1000 })
  await page.goto("/neurolab/")
  await page.evaluate(() => {
    const elements = [...document.querySelectorAll<HTMLElement>("body, body *:not(svg):not(svg *)")]
    const sizes = elements.map(element => parseFloat(getComputedStyle(element).fontSize))
    elements.forEach((element, index) => (element.style.fontSize = `${sizes[index] * 2}px`))
  })
  await page.evaluate(() => document.fonts.ready)
  await noOverflow(page)
})

for (const [width, disc, padding] of [
  [1440, 176, 40],
  [820, 176, 40],
  [641, 176, 40],
  [640, 80, 24],
  [390, 80, 24],
] as const) {
  test(`the door is alone at full width at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/")
    await page.evaluate(() => document.fonts.ready)
    const area = await box(door(page))
    const section = await box(page.locator("#projects"))
    const circle = await box(door(page).locator("> [aria-hidden='true']"))
    const title = await box(doors(page).getByRole("heading"))
    expect(area.width).toBeCloseTo(section.width, 0)
    expect(circle.width).toBeCloseTo(disc, 0)
    expect(title.x - area.x).toBeCloseTo(padding + 1, 0)
    // Up to 640px the disc is above the text, otherwise on the right.
    if (width <= 640) expect(circle.y + circle.height).toBeLessThan(title.y)
    else expect(circle.x).toBeGreaterThan(title.x + title.width)
  })
}

test("keyboard focus rings the whole door and turns its title red", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await page.keyboard.press("Shift")
  await doorLink(page).focus()
  await expect(doorLink(page)).toHaveCSS("color", RED)
  const ring = await doorLink(page).evaluate(link => {
    const style = getComputedStyle(link, "::after")
    return [style.outlineStyle, style.outlineWidth, style.outlineOffset, style.outlineColor, style.width]
  })
  const area = await box(door(page))
  expect(ring.slice(0, 4)).toEqual(["solid", "2px", "4px", RED])
  expect(parseFloat(ring[4])).toBeCloseTo(area.width, 0)
  await expect(door(page).locator("> [aria-hidden='true']")).toHaveCSS("transform", "matrix(1.06, 0, 0, 1.06, 0, 0)")
})

for (const width of [320, 820, 1440]) {
  test(`accessibility audit of the NeuroLab page at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/neurolab/")
    await page.evaluate(() => document.fonts.ready)
    await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") })
    const result: AxeResults = await page.evaluate(() =>
      (window as typeof window & { axe: typeof import("axe-core") }).axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
      }),
    )
    expect(result.violations.map(rule => [rule.id, rule.nodes.map(node => node.target)])).toEqual([])
    for (const selector of ["main", "nav", "footer", "h1", "#top", "#main"])
      await expect(page.locator(selector)).toHaveCount(1)
  })
}
