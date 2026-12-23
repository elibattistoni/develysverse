import { expect, test, type Page } from "@playwright/test"
import { MENU } from "./notes-sites"

// L · Lens hero with the "mirror" lens (design amendment of 5 December 2026).
const HEADLINE = "Building software with a scientist's mindset."
const MIRROR = ["Testing", "hypotheses", "with an", "engineer's", "discipline."]

// The lens stage stays display: none until its script marks <html> with data-lens-ready after
// hydration; on a slow machine (CI) that comes after the fonts.
async function ready(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator("html")).toHaveAttribute("data-lens-ready", "")
}

const stage = (page: Page) => page.locator("[data-hero-lens]")

// Lens centre and radius, read from the ring and the stage, relative to the viewport.
async function lens(page: Page) {
  return stage(page).evaluate(el => {
    const ring = el.lastElementChild!.getBoundingClientRect()
    return {
      x: ring.left + ring.width / 2,
      y: ring.top + ring.height / 2,
      styleX: el.style.getPropertyValue("--x"),
      styleY: el.style.getPropertyValue("--y"),
    }
  })
}

const frame = (page: Page) => page.evaluate(() => new Promise(requestAnimationFrame))

test("one headline, landmarks and copy; the lens copy is hidden from assistive technology", async ({ page }) => {
  await page.goto("/")
  await ready(page)
  await expect(page.locator("h1")).toHaveCount(1)
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(HEADLINE)
  await expect(page.getByRole("banner")).toHaveCount(1)
  await expect(page.getByRole("navigation")).toHaveCount(1)
  await expect(page.locator("#top")).toHaveCount(1)
  const hero = page.getByRole("region", { name: HEADLINE })
  await expect(hero).toContainText("Elisa Battistoni · Software Engineer")
  await expect(hero).toContainText(
    "Years of research on visual perception and attention taught me how people read a screen. Now I build what’s on it, end to end, and what runs behind it.",
  )
  // The decorative copy: hidden, not focusable, no ids that could clash with the real page.
  const copy = stage(page).locator("> div").first()
  await expect(copy).toHaveAttribute("aria-hidden", "true")
  await expect(copy).toHaveAttribute("inert", "")
  expect(await stage(page).locator("[id]").count()).toBe(0)
  expect(await stage(page).locator("a, button, h1, header, nav, section").count()).toBe(0)
  // The mirror headline is drawn but never read: it is absent from the accessibility tree.
  const tree = await page.locator("body").ariaSnapshot()
  for (const phrase of ["hypotheses", "engineer's", "discipline."]) expect(tree).not.toContain(phrase)
  expect(tree).toContain("mindset.")
  // The hints describe the visual effect only.
  for (const hint of ["Move the cursor: look closer.", "Drag the lens, or tap a word."])
    await expect(hero.locator('[aria-hidden="true"]', { hasText: hint })).toHaveCount(1)
})

for (const width of [320, 390, 640, 641, 900, 1440]) {
  test(`the lens copy lies line for line on the hero at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/")
    await ready(page)
    const result = await page.evaluate(() => {
      const A = [...document.querySelectorAll("#hero-headline [data-word]")]
      const stage = document.querySelector("[data-hero-lens]")!
      const B = [...stage.querySelectorAll("[data-word]")]
      const hero = document.querySelector("main > section")!.getBoundingClientRect()
      const container = document.querySelector("#hero-headline")!.getBoundingClientRect()
      // The header copy: wordmark and the four links, in the same order as the real ones.
      const nav = stage.firstElementChild!.firstElementChild!.firstElementChild!
      const navCopy = [nav.children[0], ...nav.children[1].children]
      const navReal = [...document.querySelectorAll("header nav a")]
      return {
        nav: navReal.map((a, i) => {
          const x = a.getBoundingClientRect(),
            y = navCopy[i].getBoundingClientRect()
          return [x.left, y.left, x.top, y.top, a.textContent, navCopy[i].textContent]
        }),
        navCount: [navReal.length, navCopy.length],
        count: [A.length, B.length],
        stageTop: stage.getBoundingClientRect().top,
        stageBottom: stage.getBoundingClientRect().bottom,
        heroBottom: hero.bottom,
        tops: A.map((a, i) => [a.getBoundingClientRect().top, B[i].getBoundingClientRect().top]),
        lefts: A.map(a => Math.round(a.getBoundingClientRect().left)),
        right: Math.max(...[...A, ...B].map(el => el.getBoundingClientRect().right)),
        containerRight: container.right,
        mirror: B.map(b => b.textContent),
      }
    })
    expect(result.count).toEqual([5, 5])
    expect(result.mirror).toEqual(MIRROR)
    expect(result.stageTop).toBe(0)
    expect(result.stageBottom).toBeCloseTo(result.heroBottom, 1)
    for (const [a, b] of result.tops) expect(b).toBeCloseTo(a, 1)
    expect(result.navCount).toEqual([1 + MENU.length, 1 + MENU.length])
    for (const [xa, xb, ya, yb, ta, tb] of result.nav) {
      expect(tb).toBe(ta)
      expect(xb as number).toBeCloseTo(xa as number, 1)
      expect(yb as number).toBeCloseTo(ya as number, 1)
    }
    // Three lines on wide screens, one word pair per line up to 640px; never wider than the text column.
    const lines = new Set(result.tops.map(([a]) => Math.round(a))).size
    expect(lines).toBe(width <= 640 ? 5 : 3)
    expect(result.right).toBeLessThanOrEqual(result.containerRight + 0.5)
    await page.screenshot({ path: info.outputPath(`${width}-hero.png`) })
  })
}

test("the lens follows the mouse over the hero, not below it, and a click on a word moves it there", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  await ready(page)
  await page.mouse.move(400, 300)
  await frame(page)
  await expect.poll(async () => (await lens(page)).x).toBeCloseTo(400, 0)
  expect((await lens(page)).y).toBeCloseTo(300, 0)
  // The copy is clipped to the same circle the ring draws.
  await expect(stage(page).locator("> div").first()).toHaveCSS("clip-path", /circle\(190px at 400px 300px\)/)

  // Below the header and hero the lens stays where it was.
  const bottom = await stage(page).evaluate(el => el.getBoundingClientRect().bottom)
  await page.mouse.move(700, bottom + 20)
  await frame(page)
  expect((await lens(page)).x).toBeCloseTo(400, 0)

  // Links under the lens stay usable: the copy ignores the pointer.
  const work = page.getByRole("link", { name: "Work", exact: true })
  const box = (await work.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await frame(page)
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await expect(page).toHaveURL(/#projects$/)
})

test("reduced motion: the lens does not follow the pointer, a click on a word still moves it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await ready(page)
  const rest = await lens(page)
  await page.mouse.move(300, 320)
  await frame(page)
  await page.mouse.move(320, 340)
  await frame(page)
  expect(await lens(page)).toEqual(rest)
  const word = page.locator("#hero-headline [data-lens-word]").nth(3)
  await word.click()
  await frame(page)
  const target = (await word.boundingBox())!
  await expect.poll(async () => (await lens(page)).x).toBeCloseTo(target.x + target.width / 2, 0)
  expect((await lens(page)).y).toBeCloseTo(target.y + target.height / 2, 0)
  await expect(page.locator("[data-hero-lens] > div").first()).toHaveCSS("transition-duration", "0s")
})

test("a new width puts the lens back at its resting place; a height-only resize does not", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/")
  await ready(page)
  await page.mouse.move(400, 300)
  await expect.poll(async () => (await lens(page)).styleX).toBe("400px")
  // Phones change only the height when the address bar hides or shows while scrolling.
  await page.setViewportSize({ width: 1440, height: 760 })
  await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 100)))
  expect((await lens(page)).styleX).toBe("400px")
  await page.setViewportSize({ width: 1200, height: 900 })
  await expect.poll(async () => (await lens(page)).styleX).toBe("")
})

test("without JavaScript the lens and its hints are hidden, so the headline is unobstructed", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 900 } })
  const page = await context.newPage()
  await page.goto(`${baseURL}/`)
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(HEADLINE)
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  await expect(page.locator("[data-hero-lens]")).toBeHidden()
  await expect(page.locator("#main").getByText("Move the cursor: look closer.")).toBeHidden()
  await expect(page.locator("#main").getByText("Drag the lens, or tap a word.")).toBeHidden()
  await context.close()
})

test("the lens hides while a header link has keyboard focus, so the focus ring stays visible", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  await ready(page)
  // Park the lens right on Work, then reach Work with the keyboard.
  const work = page.getByRole("link", { name: "Work", exact: true })
  const box = (await work.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  // WebKit moves the mouse in whole pixels.
  await expect.poll(async () => Math.abs((await lens(page)).x - (box.x + box.width / 2))).toBeLessThan(2)
  await expect(stage(page)).toBeVisible()
  const tab = info.project.name === "webkit" ? "Alt+Tab" : "Tab"
  for (let i = 0; i < 10 && !(await work.evaluate(el => el === document.activeElement)); i++)
    await page.keyboard.press(tab)
  await expect(work).toBeFocused()
  await expect(work).toHaveCSS("outline-style", "solid")
  await expect(stage(page)).toHaveCSS("visibility", "hidden")
  await page.screenshot({
    path: info.outputPath("lens-hidden-on-focus.png"),
    clip: { x: 0, y: 0, width: 1440, height: 200 },
  })
  // Focus moves into the page: the lens comes back.
  await page.locator("main").focus()
  await expect(stage(page)).toHaveCSS("visibility", "visible")
})

// Analogue of browser text-only zoom (as in release.spec.ts): scale every computed font size.
async function enlargeText(page: Page, factor: number) {
  await page.evaluate(factor => {
    const elements = [...document.querySelectorAll<HTMLElement>("body, body *:not(svg):not(svg *)")]
    const sizes = elements.map(element => parseFloat(getComputedStyle(element).fontSize))
    elements.forEach((element, index) => (element.style.fontSize = `${sizes[index] * factor}px`))
  }, factor)
}

for (const width of [320, 720]) {
  test(`with text enlarged to 200% the headline reflows instead of being clipped at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/")
    await ready(page)
    await enlargeText(page, 2)
    const result = await page.evaluate(() => {
      const words = [...document.querySelectorAll("#hero-headline [data-word]")].map(w => w.getBoundingClientRect())
      return {
        left: Math.min(...words.map(r => r.left)),
        right: Math.max(...words.map(r => r.right)),
        width: document.documentElement.clientWidth,
      }
    })
    expect(result.left).toBeGreaterThanOrEqual(0)
    expect(result.right).toBeLessThanOrEqual(result.width)
  })
}

test("the lens hides while the mirror headline wraps differently from the real one", async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 900 })
  await page.goto("/")
  await ready(page)
  await expect(stage(page)).toHaveCSS("visibility", "visible")
  const lineCounts = () =>
    page.evaluate(() => {
      const count = (words: Element[]) => new Set(words.map(w => Math.round(w.getBoundingClientRect().top))).size
      return [
        count([...document.querySelectorAll("#hero-headline [data-word]")]),
        count([...document.querySelectorAll("[data-hero-lens] [data-word]")]),
      ]
    })
  // Force the mirror headline to wrap: the lens hides; undo it: the lens is back.
  const copyHeadline = stage(page).locator("[data-word]").first().locator("xpath=../..")
  await copyHeadline.evaluate((el: HTMLElement) => (el.style.maxWidth = "200px"))
  await expect(stage(page)).toHaveCSS("visibility", "hidden")
  await copyHeadline.evaluate((el: HTMLElement) => (el.style.maxWidth = ""))
  await expect(stage(page)).toHaveCSS("visibility", "visible")
  // At 155% text the mirror gains a line (measured: 3 real, 4 mirror): the lens and hints hide.
  await enlargeText(page, 1.55)
  const [real, copy] = await lineCounts()
  expect(copy).toBeGreaterThan(real)
  await expect(stage(page)).toHaveCSS("visibility", "hidden")
  await expect(page.locator("#main").getByText("Move the cursor: look closer.")).toBeHidden()
})

test("on a phone at 135% text, a word wrapping only in the mirror hides the lens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 })
  await page.goto("/")
  await ready(page)
  await expect(stage(page)).toHaveCSS("visibility", "visible")
  await enlargeText(page, 1.35)
  // Same number of word boxes, but the words after the wrapped one sit lower in the mirror.
  const shift = await page.evaluate(() => {
    const tops = (selector: string, headline: Element) =>
      [...document.querySelectorAll(selector)].map(
        w => w.getBoundingClientRect().top - headline.getBoundingClientRect().top,
      )
    const real = document.querySelector("#hero-headline")!
    const copyWords = document.querySelectorAll("[data-hero-lens] [data-word]")
    const copy = copyWords[0].parentElement!.parentElement!
    const a = tops("#hero-headline [data-word]", real),
      b = tops("[data-hero-lens] [data-word]", copy)
    return Math.max(...a.map((top, i) => Math.abs(top - b[i])))
  })
  expect(shift).toBeGreaterThan(1)
  await expect(stage(page)).toHaveCSS("visibility", "hidden")
})

test("a header link focused before the lens script runs keeps the lens hidden", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  // Hold back the page's scripts so the keyboard reaches the header first.
  let release!: () => void
  const held = new Promise<void>(resolve => (release = resolve))
  await page.route("**/_next/static/chunks/**/*.js", async route => {
    await held
    await route.continue()
  })
  await page.goto("/", { waitUntil: "domcontentloaded" })
  const work = page.getByRole("link", { name: "Work", exact: true })
  const tab = info.project.name === "webkit" ? "Alt+Tab" : "Tab"
  for (let i = 0; i < 10 && !(await work.evaluate(el => el === document.activeElement)); i++)
    await page.keyboard.press(tab)
  await expect(work).toBeFocused()
  release()
  await expect(page.locator("html")).toHaveAttribute("data-lens-ready", "")
  await expect(stage(page)).toHaveCSS("visibility", "hidden")
  // A mouse moving over Work doesn't bring the lens back over the focus ring.
  const box = (await work.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await expect(stage(page)).toHaveCSS("visibility", "hidden")
})

test("when touch becomes the main pointer, a lens left over the header goes back to rest", async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "touch emulation is a Chromium DevTools feature")
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  await ready(page)
  const work = page.getByRole("link", { name: "Work", exact: true })
  const box = (await work.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await expect.poll(async () => (await lens(page)).styleY).not.toBe("")
  const client = await context.newCDPSession(page)
  await client.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 })
  expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true)
  await expect.poll(async () => (await lens(page)).styleY).toBe("")
})
