import { expect, test, type Locator, type Page } from "@playwright/test"

// L · Lens "Journey" (docs/implementation/design-amendments.md, 5 December 2026).
const CHAPTERS = [
  { tab: "2010–2015 The Origin", label: "01 · 2010–2015 · The Origin", role: "Cognitive Science" },
  { tab: "2015–2018 The Depth", label: "02 · 2015–2018 · The Depth", role: "PhD in Cognitive Neuroscience" },
  { tab: "2018–2021 The Bridge", label: "03 · 2018–2021 · The Bridge", role: "Data Scientist" },
  {
    tab: "2021–2023 The Crossing",
    label: "04 · 2021–2023 · The Crossing",
    role: "Frontend Developer & Data Scientist",
  },
  { tab: "2024–Present The Present", label: "05 · 2024–Present · The Present", role: "Software Engineer" },
] as const

const RED = "rgb(255, 77, 109)"
const LINE = "rgb(42, 39, 38)"
const section = (page: Page) => page.locator("#journey")
const tabs = (page: Page) => section(page).getByRole("tab")
const tab = (page: Page, index: number) => section(page).getByRole("tab", { name: CHAPTERS[index].tab, exact: true })
const panel = (page: Page) => section(page).getByRole("tabpanel")
const track = (page: Page) => section(page).locator("[aria-hidden='true']").filter({ hasText: "now" })
const segment = (page: Page) => track(page).locator("span[style]")
const tabKey = (browserName: string) => (browserName === "webkit" ? "Alt+Tab" : "Tab")

async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: 1000 })
  await page.goto("/")
  await page.evaluate(() => document.fonts.ready)
  await section(page).scrollIntoViewIfNeeded()
}

async function expectSelected(page: Page, index: number) {
  await expect(tab(page, index)).toHaveAttribute("aria-selected", "true")
  await expect(tabs(page).and(page.locator("[aria-selected='true']"))).toHaveCount(1)
  await expect(panel(page)).toHaveCount(1)
  await expect(panel(page)).toHaveAccessibleName(CHAPTERS[index].tab)
  await expect(panel(page).getByRole("heading", { level: 3 })).toHaveText(CHAPTERS[index].role)
  await expect(panel(page).getByText(CHAPTERS[index].label, { exact: true })).toBeVisible()
}

/** The red segment's ends as fractions of the track's width. */
async function segmentEnds(page: Page) {
  const [bar, part] = [(await track(page).locator("div").first().boundingBox())!, (await segment(page).boundingBox())!]
  return { start: (part.x - bar.x) / bar.width, end: (part.x + part.width - bar.x) / bar.width }
}

async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    await page.evaluate(() => document.documentElement.clientWidth),
  )
}

const box = async (locator: Locator) => (await locator.boundingBox())!

for (const width of [320, 390, 900, 901, 1440]) {
  test(`Journey layout at ${width}px: tabs beside the chapter on wide screens, a strip above it on narrow ones`, async ({
    page,
  }, info) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await open(page, width)
    await expect(section(page).getByRole("heading", { level: 2 })).toHaveText("A non-linear journey")
    await expect(section(page).locator("img")).toHaveCount(0)
    await expect(tabs(page)).toHaveText(CHAPTERS.map(chapter => chapter.tab))
    await expectSelected(page, 4)
    await expect(tab(page, 4)).toHaveCSS(width > 900 ? "border-left-color" : "border-bottom-color", RED)
    await expect(tab(page, 0)).toHaveCSS(width > 900 ? "border-left-color" : "border-bottom-color", LINE)
    await expect(panel(page).getByRole("listitem")).toHaveText(["Next.js", "React", "TypeScript", "Open Source"])
    await expect(panel(page).getByRole("listitem").first()).toHaveCSS("border-top-left-radius", "999px")

    const list = await box(section(page).getByRole("tablist"))
    const chapter = await box(panel(page))
    if (width > 900) {
      await expect(section(page).getByRole("tablist")).toHaveAttribute("aria-orientation", "vertical")
      expect(list.x + list.width).toBeLessThan(chapter.x)
      expect((await box(tab(page, 4))).x).toBe((await box(tab(page, 0))).x)
    } else {
      await expect(section(page).getByRole("tablist")).toHaveAttribute("aria-orientation", "horizontal")
      expect(list.y + list.height).toBeLessThan(chapter.y)
      expect((await box(tab(page, 4))).y).toBe((await box(tab(page, 0))).y)
      // The selected tab is the last one: the strip starts scrolled to it, and has no scrollbar.
      const present = await box(tab(page, 4))
      expect(present.x).toBeGreaterThanOrEqual(list.x - 0.5)
      expect(present.x + present.width).toBeLessThanOrEqual(list.x + list.width + 0.5)
      await expect(section(page).getByRole("tablist")).toHaveCSS("scrollbar-width", "none")
    }
    // "The Present" runs to "now", the end of the track.
    expect((await segmentEnds(page)).end).toBeCloseTo(1, 2)
    await noOverflow(page)
    if ([390, 900, 1440].includes(width))
      await section(page).screenshot({ path: info.outputPath(`${width}-journey.png`) })
  })
}

test("Journey tabs: pointer and keyboard select a chapter, the track follows, focus stays put", async ({
  page,
  browserName,
}) => {
  await open(page, 1440)
  // The segment slides in 0.4s, and not at all with reduced motion, which the measurements below use.
  await expect(segment(page)).toHaveCSS("transition-duration", "0.4s, 0.4s")
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(segment(page)).toHaveCSS("transition-duration", "0s")
  await tab(page, 0).click()
  await expectSelected(page, 0)
  expect((await segmentEnds(page)).start).toBeCloseTo(0, 2)
  await tab(page, 2).click()
  await expectSelected(page, 2)
  await expect(tab(page, 2).locator("span").first()).toHaveCSS("color", RED)

  // Arrow keys move the selection and the focus, wrapping around; Home and End jump.
  await tab(page, 2).focus()
  await page.keyboard.press("ArrowDown")
  await expectSelected(page, 3)
  await expect(tab(page, 3)).toBeFocused()
  await expect(tab(page, 3)).toHaveCSS("outline-color", RED)
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowDown")
  await expectSelected(page, 0)
  await expect(tab(page, 0)).toBeFocused()
  await page.keyboard.press("ArrowUp")
  await expectSelected(page, 4)
  await page.keyboard.press("Home")
  await expectSelected(page, 0)
  await page.keyboard.press("End")
  await expectSelected(page, 4)
  const scroll = await page.evaluate(() => window.scrollY)
  await page.keyboard.press("ArrowLeft")
  await expectSelected(page, 3)
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll)

  // Only the selected tab is in the Tab order; the panel comes next.
  await page.keyboard.press(tabKey(browserName))
  await expect(panel(page)).toBeFocused()
  await page.keyboard.press(browserName === "webkit" ? "Alt+Shift+Tab" : "Shift+Tab")
  await expect(tab(page, 3)).toBeFocused()

  // The red segment slides to the chapter's years, in order along the track.
  const ends = []
  for (let index = 0; index < CHAPTERS.length; index++) {
    await tab(page, index).click()
    ends.push(await segmentEnds(page))
  }
  for (let index = 1; index < ends.length; index++) expect(ends[index].start).toBeCloseTo(ends[index - 1].end, 2)
  expect(ends[0].start).toBeCloseTo(0, 2)
  expect(ends[4].end).toBeCloseTo(1, 2)
})

test("Journey strip: the selected tab scrolls into view inside the strip, not the page", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await open(page, 320)
  const list = section(page).getByRole("tablist")
  expect(await list.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true)
  // Start on the selected tab; from there only the keys move the selection.
  await tab(page, 4).focus()
  await expectSelected(page, 4)
  const scroll = await page.evaluate(() => window.scrollY)
  for (const [key, index] of [
    ["Home", 0],
    ["End", 4],
    ["Home", 0],
  ] as const) {
    await page.keyboard.press(key)
    await expectSelected(page, index)
    await expect(tab(page, index)).toBeFocused()
    const [strip, chosen] = [await box(list), await box(tab(page, index))]
    expect(chosen.x).toBeGreaterThanOrEqual(strip.x - 0.5)
    expect(chosen.x + chosen.width).toBeLessThanOrEqual(strip.x + strip.width + 0.5)
    expect(await page.evaluate(() => window.scrollY)).toBe(scroll)
  }
  // The focus ring is drawn inside the tab, so the strip's edge can't clip it.
  await expect(tab(page, 0)).toHaveCSS("outline-offset", "-4px")
  await noOverflow(page)
})

test("Journey strip: the selected tab stays in view when the strip narrows without a reload", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  // At 900px every tab fits; the strip is not scrolled.
  await open(page, 900)
  const list = section(page).getByRole("tablist")
  expect(await list.evaluate(element => element.scrollLeft)).toBe(0)
  // Like a phone turned to portrait: still the strip, just narrower, focus elsewhere.
  await page.setViewportSize({ width: 320, height: 1000 })
  await expect
    .poll(async () => {
      const [strip, present] = [await box(list), await box(tab(page, 4))]
      return present.x >= strip.x - 0.5 && present.x + present.width <= strip.x + strip.width + 0.5
    })
    .toBe(true)
  await expectSelected(page, 4)
})

test("Journey without JavaScript shows every chapter, without tabs", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  await page.goto(`${baseURL}/`)
  await expect(section(page).getByRole("tablist")).toBeHidden()
  await expect(track(page)).toBeHidden()
  const chapters = section(page).locator("[role=tabpanel]")
  await expect(chapters).toHaveCount(CHAPTERS.length)
  for (const [index, chapter] of CHAPTERS.entries()) {
    await expect(chapters.nth(index)).toBeVisible()
    await expect(chapters.nth(index).getByRole("heading", { level: 3 })).toHaveText(chapter.role)
    await expect(chapters.nth(index).getByText(chapter.label, { exact: true })).toBeVisible()
  }
  await context.close()
})
