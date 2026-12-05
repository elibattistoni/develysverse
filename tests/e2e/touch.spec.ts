import { expect, test, type Page } from "@playwright/test"

// Lens centre in page coordinates, read from the ring.
const lensCentre = (page: Page) =>
  page
    .locator("[data-hero-lens] > div")
    .last()
    .evaluate(ring => {
      const r = ring.getBoundingClientRect()
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
    })

test("touch: the lens drags without scrolling, a tap on a word moves it there, other swipes scroll", async ({
  page,
  context,
}) => {
  await page.goto("/")
  await page.evaluate(() => document.fonts.ready)
  const client = await context.newCDPSession(page)
  const frame = () => page.evaluate(() => new Promise(requestAnimationFrame))
  async function swipe(from: { x: number; y: number }, dx: number, dy: number) {
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [from] })
    for (let step = 1; step <= 8; step++) {
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: from.x + (dx * step) / 8, y: from.y + (dy * step) / 8 }],
      })
      await frame()
    }
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
    await frame()
  }

  // Reduced motion (this project's setting): no automatic pass, the lens stays at rest.
  const rest = await lensCentre(page)
  await page.waitForTimeout(1500)
  expect(await lensCentre(page)).toEqual(rest)

  // Dragging the lens moves it by the finger's path and does not scroll the page.
  await swipe(rest, -120, 60)
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  const dragged = await lensCentre(page)
  expect(dragged.x).toBeCloseTo(rest.x - 120, 0)
  expect(dragged.y).toBeCloseTo(rest.y + 60, 0)

  // A tap on a word outside the lens moves the lens onto it.
  const word = page.locator("#hero-headline [data-lens-word]").last()
  const box = (await word.boundingBox())!
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
  await frame()
  const tapped = await lensCentre(page)
  expect(tapped.x).toBeCloseTo(box.x + box.width / 2, 0)
  expect(tapped.y).toBeCloseTo(box.y + box.height / 2, 0)

  // A vertical swipe that starts outside the lens scrolls the page as usual.
  await swipe({ x: 12, y: 700 }, 0, -300)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100)
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(
    false,
  )
})

test("touch without reduced motion: one automatic pass over the headline, then the lens rests", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  await page.evaluate(() => document.fonts.ready)
  const stage = page.locator("[data-hero-lens]")
  const rest = await lensCentre(page)
  // The pass starts after 1 s, visits two words 1.6 s apart and returns to rest.
  await expect(stage).toHaveClass(/glide/, { timeout: 3000 })
  await expect.poll(() => stage.evaluate(el => el.style.getPropertyValue("--x")), { timeout: 3000 }).not.toBe("")
  await expect(stage).not.toHaveClass(/glide/, { timeout: 8000 })
  // It ends on the resting place from the CSS, not on pixels saved earlier.
  expect(await stage.evaluate(el => el.style.getPropertyValue("--x"))).toBe("")
  const end = await lensCentre(page)
  expect(end.x).toBeCloseTo(rest.x, 0)
  expect(end.y).toBeCloseTo(rest.y, 0)
})

test("native horizontal carousel swipe", async ({ page, context }) => {
  await page.goto("/")
  await page.evaluate(() => document.fonts.ready)
  const rail = page.locator("#projectRail")
  await rail.scrollIntoViewIfNeeded()
  await expect(page.getByRole("button", { name: "Scroll projects right" })).toBeVisible()
  const box = (await rail.boundingBox())!
  const client = await context.newCDPSession(page)
  const y = box.y + Math.min(box.height / 2, 160)
  const x = Math.min(box.x + box.width - 30, page.viewportSize()!.width - 30)
  await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] })
  for (let step = 1; step <= 8; step++) {
    await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x - step * 30, y }] })
    await page.evaluate(() => new Promise(requestAnimationFrame))
  }
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  await expect.poll(() => rail.evaluate(element => element.scrollLeft)).toBeGreaterThan(100)
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(
    false,
  )
})

test("constellation touch rotates horizontally while vertical gestures scroll the page", async ({ page, context }) => {
  await page.goto("/")
  await page.evaluate(() => document.fonts.ready)
  const toggle = page.getByRole("button", { name: "Skills Constellation", exact: true })
  await expect(toggle).toHaveAttribute("aria-expanded", "false")
  const { width, height } = (await toggle.boundingBox())!
  await toggle.tap({ position: { x: width * 0.8, y: height / 2 } })
  await expect(toggle).toHaveAttribute("aria-expanded", "true")
  const canvas = page.locator("[data-skills-map] canvas")
  await canvas.scrollIntoViewIfNeeded()
  const digest = () =>
    canvas.evaluate(async (element: HTMLCanvasElement) => {
      const data = element.getContext("2d")!.getImageData(0, 0, element.width, element.height).data
      return [...new Uint8Array(await crypto.subtle.digest("SHA-256", data))].join(",")
    })
  const client = await context.newCDPSession(page)
  async function swipe(horizontal: boolean) {
    const r = (await canvas.boundingBox())!
    const x = horizontal ? r.x + r.width * 0.8 : r.x + r.width * 0.5,
      y = r.y + Math.min(r.height * 0.65, 260)
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] })
    for (let i = 1; i <= 8; i++) {
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: x - (horizontal ? i * 22 : 0), y: y - (horizontal ? 0 : i * 22) }],
      })
      await page.evaluate(() => new Promise(requestAnimationFrame))
    }
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  }
  const original = await digest(),
    scrollY = await page.evaluate(() => window.scrollY)
  await swipe(false)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(scrollY + 50)
  expect(await digest()).toBe(original)
  await canvas.scrollIntoViewIfNeeded()
  await swipe(true)
  await expect.poll(digest).not.toBe(original)
  await toggle.tap()
  await expect(toggle).toHaveAttribute("aria-expanded", "false")
  await expect(canvas).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    await page.evaluate(() => document.documentElement.clientWidth),
  )
})

test("Journey touch disclosures retain multiple chapters and Contact copy is tappable", async ({ page }) => {
  await page.goto("/")
  await page.evaluate(() => document.fonts.ready)
  const summaries = page.locator("#journey summary")
  await summaries.first().tap()
  await summaries.nth(2).tap()
  await expect(page.locator("#journey details[open]")).toHaveCount(3)
  await summaries.first().tap()
  await expect(page.locator("#journey details[open]")).toHaveCount(2)
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (address: string) => Reflect.set(window, "touchCopiedEmail", address) },
    }),
  )
  const button = page.locator("#contact button")
  await button.tap()
  expect(await page.evaluate(() => Reflect.get(window, "touchCopiedEmail"))).toBe("hello@develysverse.com")
  await expect(page.locator("#contact [role=status]")).toHaveText("Email copied.")
  await page.getByRole("link", { name: "Back to top" }).tap()
  await expect(page).toHaveURL(/#top$/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    await page.evaluate(() => document.documentElement.clientWidth),
  )
})
