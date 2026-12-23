import { expect, test, type Page } from "@playwright/test"

// L · Lens Contact (design amendment of 5 December 2026): large H2, paragraph, the email address as a red
// pill that copies it (no mailto), GitHub and LinkedIn as underlined mono links.
const EMAIL = "hello@develysverse.com"
const RED = "rgb(255, 77, 109)"
const ON_RED = "rgb(20, 6, 10)"
const TEXT = "rgb(244, 241, 236)"
const widths = [320, 390, 520, 521, 700, 900, 1440]
const copy = (page: Page) => page.getByRole("button", { name: `Copy email address: ${EMAIL}`, exact: true })
const status = (page: Page) => page.locator("#contact [role=status]")
const profiles = (page: Page) => page.locator('#contact a[target="_blank"]')

async function ready(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
  })
  await expect(copy(page)).toBeVisible()
}
async function clipboard(page: Page, fails = false) {
  await page.evaluate(fails => {
    Object.assign(window, { copiedAddress: "", copyCalls: 0 })
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          Reflect.set(window, "copyCalls", Number(Reflect.get(window, "copyCalls")) + 1)
          if (fails) throw new Error("Simulated clipboard denial")
          Reflect.set(window, "copiedAddress", value)
        },
      },
    })
  }, fails)
}

for (const width of widths) {
  test(`Contact reflow at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/")
    await ready(page)
    const section = page.locator("#contact")
    await expect(section.locator("a[href^='mailto:']")).toHaveCount(0)
    await expect(section.getByRole("heading", { level: 2 })).toHaveText("Let's build something together.")
    await expect(section.locator("p").first()).toHaveText(
      "Open to freelance work, software collaborations, and projects that connect technology, data and neuroscience.",
    )
    // The heading wraps between words only: at most three lines, never wider than its box.
    const heading = await section.locator("h2").evaluate(h2 => ({
      lines: Math.round(h2.getBoundingClientRect().height / parseFloat(getComputedStyle(h2).lineHeight)),
      overflow: h2.scrollWidth > h2.clientWidth,
    }))
    expect(heading).toEqual({ lines: 3, overflow: false })

    const pill = copy(page)
    await expect(pill).toHaveText(EMAIL)
    await expect(pill).toHaveCSS("background-color", RED)
    await expect(pill).toHaveCSS("color", ON_RED)
    const [box, area] = [(await pill.boundingBox())!, (await section.boundingBox())!]
    expect(box.height).toBeGreaterThanOrEqual(44)
    expect(await pill.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)

    await expect(profiles(page)).toHaveCount(2)
    for (const link of await profiles(page).all()) {
      const linkBox = (await link.boundingBox())!
      expect(linkBox.height).toBeGreaterThanOrEqual(44)
      // Up to 520px: full-width pill, links on the row below. Between 521 and about 580px they wrap below
      // the pill only when the row is too short, which depends on font rendering (macOS wraps at 521px,
      // Linux doesn't), so 521px isn't checked here. From 700px they sit on the pill's row, centred on it.
      if (width <= 520) expect(linkBox.y).toBeGreaterThanOrEqual(box.y + box.height)
      if (width >= 700) expect(Math.abs(linkBox.y + linkBox.height / 2 - (box.y + box.height / 2))).toBeLessThan(2)
    }
    // Full width only up to 520px; from 521px the pill is as wide as its text.
    if (width <= 520) expect(Math.abs(box.width - area.width)).toBeLessThan(1)
    else expect(box.width).toBeLessThan(area.width - 100)
    if ([320, 390, 900, 1440].includes(width))
      await section.screenshot({ path: info.outputPath(`${width}-contact.png`) })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
      await page.evaluate(() => document.documentElement.clientWidth),
    )
  })
}

test("email copy shows an animated toast and dismisses it after 2500ms", async ({ page }) => {
  await page.goto("/")
  await ready(page)
  await clipboard(page)
  await page.clock.install({ time: new Date("2026-11-18T12:00:00Z") })
  await page.clock.pauseAt(new Date("2026-11-18T12:00:01Z"))
  const button = copy(page),
    toast = status(page).locator("p")
  const width = (await button.boundingBox())!.width
  expect(await page.evaluate(() => Reflect.get(window, "copyCalls"))).toBe(0)
  await expect(status(page)).toBeEmpty()
  await button.dispatchEvent("click")
  expect(await page.evaluate(() => Reflect.get(window, "copiedAddress"))).toBe(EMAIL)
  await expect(toast).toHaveText("Email copied.")
  await expect(toast).toHaveCSS("position", "fixed")
  await expect(toast).toHaveCSS("background-color", "rgb(21, 19, 19)")
  await expect(toast).toHaveCSS("border-top-color", RED)
  await expect(toast).toHaveCSS("color", TEXT)
  await expect(toast.locator("span")).toHaveCSS("color", RED)
  await expect(toast).toHaveCSS("animation-duration", "0.2s")
  expect((await button.boundingBox())!.width).toBe(width)
  await page.clock.fastForward(2499)
  await expect(toast).toBeVisible()
  await page.clock.fastForward(1)
  await expect(status(page)).toBeEmpty()
  await button.dispatchEvent("click")
  await page.clock.fastForward(1000)
  await button.dispatchEvent("click")
  await page.clock.fastForward(1500)
  await expect(toast).toBeVisible()
  await page.clock.fastForward(1000)
  await expect(status(page)).toBeEmpty()
})

for (const mode of ["denied", "missing"] as const) {
  test(`${mode} Clipboard shows the address for manual copy and can recover`, async ({ page }) => {
    // A fresh page per case, so the message can't be left over from the other one.
    await page.goto("/")
    await ready(page)
    const message = status(page)
    await expect(message).toBeEmpty()
    if (mode === "denied") await clipboard(page, true)
    else
      await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined }))
    await copy(page).click()
    await expect(message).toHaveText(`Automatic copy failed. The address is ${EMAIL}.`)
    await expect(message.getByText(EMAIL, { exact: true })).toHaveCSS("user-select", "text")
    await clipboard(page)
    await copy(page).click()
    await expect(message).toHaveText("Email copied.")
  })
}

test("slow clipboard avoids duplicate writes and updates after completion", async ({ page }) => {
  await page.goto("/")
  await ready(page)
  await page.evaluate(() => {
    Object.assign(window, { copyCalls: 0 })
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: () => {
          Reflect.set(window, "copyCalls", Number(Reflect.get(window, "copyCalls")) + 1)
          return new Promise<void>(resolve => Reflect.set(window, "finishCopy", resolve))
        },
      },
    })
  })
  await copy(page).click()
  await copy(page).click()
  expect(await page.evaluate(() => Reflect.get(window, "copyCalls"))).toBe(1)
  await expect(status(page)).toBeEmpty()
  await page.evaluate(() => Reflect.get(window, "finishCopy")())
  await expect(status(page)).toHaveText("Email copied.")
})

test("Contact actions, footer anchor and reduced motion preserve keyboard behavior", async ({ page, browserName }) => {
  await page.goto("/")
  await ready(page)
  await clipboard(page)
  const links = profiles(page)
  for (const [i, [name, href]] of [
    ["GitHub", "https://github.com/elibattistoni"],
    ["LinkedIn", "https://www.linkedin.com/in/elisa-battistoni-21597980/"],
  ].entries()) {
    await expect(links.nth(i)).toHaveAccessibleName(name)
    await expect(links.nth(i)).toHaveAttribute("href", href)
    await expect(links.nth(i)).toHaveAttribute("rel", "noopener noreferrer")
    await expect(links.nth(i)).toHaveCSS("font-family", /Geist Mono/)
    await expect(links.nth(i)).toHaveCSS("text-decoration-line", "underline")
    await expect(links.nth(i)).toHaveCSS("color", TEXT)
    await links.nth(i).hover()
    await expect(links.nth(i)).toHaveCSS("color", RED)
    await expect(links.nth(i)).toHaveCSS("text-decoration-color", RED)
  }
  // The pill turns off-white on hover (where hover is real; touch.spec.ts checks it stays red after a tap).
  await copy(page).hover()
  await expect(copy(page)).toHaveCSS("background-color", TEXT)
  await page.mouse.move(0, 0)
  await expect(copy(page)).toHaveCSS("background-color", RED)
  // Keyboard order: the pill, then GitHub, then LinkedIn; the red focus ring sits outside the red pill.
  await copy(page).focus()
  await expect(copy(page)).toHaveCSS("outline-color", RED)
  await expect(copy(page)).toHaveCSS("outline-offset", "4px")
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab"
  await page.keyboard.press(tab)
  await expect(links.first()).toBeFocused()
  await expect(links.first()).toHaveCSS("outline-color", RED)
  await page.keyboard.press(tab)
  await expect(links.last()).toBeFocused()
  await copy(page).focus()
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.keyboard.press("Enter")
  await expect(status(page)).toHaveText("Email copied.")
  await expect(status(page).locator("p")).toHaveCSS("animation-name", "none")
  expect(await page.evaluate(() => Reflect.get(window, "copiedAddress"))).toBe(EMAIL)
  await expect(page.getByRole("contentinfo")).toContainText(
    `© ${new Date().getFullYear()} Elisa Battistoni · develysverse`,
  )
  await page.getByRole("link", { name: "Back to top" }).click()
  await expect(page).toHaveURL(/#top$/)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(130)
})

test("Contact writes to the browser clipboard", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "Chromium supports Playwright's clipboard permission overrides")
  await page.goto("/")
  await ready(page)
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await copy(page).click()
  await expect(status(page)).toHaveText("Email copied.")
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL)
})

test("manual Contact works with JavaScript disabled", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 1000 } })
  const page = await context.newPage()
  await page.goto(`${baseURL}/`)
  const address = page.locator("#contact").getByText(EMAIL, { exact: true })
  await expect(address).toBeVisible()
  await expect(address).toHaveCSS("user-select", "text")
  // The same red pill, as plain text; a selection inverts its colours so it shows.
  await expect(address).toHaveCSS("background-color", RED)
  expect(await address.evaluate(el => getComputedStyle(el, "::selection").backgroundColor)).toBe(ON_RED)
  expect(await address.evaluate(el => getComputedStyle(el, "::selection").color)).toBe(RED)
  await expect(page.locator("#contact a[href^='mailto:']")).toHaveCount(0)
  await expect(copy(page)).toBeHidden()
  await expect(profiles(page)).toHaveCount(2)
  await context.close()
})

for (const width of [390, 700]) {
  test(`Contact doesn't shift when JavaScript loads at ${width}px`, async ({ browser, baseURL }) => {
    // The pill and the links, relative to the section, with JavaScript off and then on.
    const boxes = async (javaScriptEnabled: boolean) => {
      const context = await browser.newContext({ javaScriptEnabled, viewport: { width, height: 1000 } })
      const page = await context.newPage()
      await page.goto(`${baseURL}/`)
      if (javaScriptEnabled) await ready(page)
      // Firefox never settles a promise in a page with scripts off, so poll the status instead.
      // Layout is forced first: it is what requests the fonts.
      else
        await expect
          .poll(() => page.evaluate(() => (document.body.getBoundingClientRect(), document.fonts.status)))
          .toBe("loaded")
      const result = await page.locator("#contact").evaluate(section => {
        const top = section.getBoundingClientRect()
        return [...section.querySelectorAll(":is(button, span[class], a)")]
          .filter(el => !el.closest("[role=status]"))
          .map(el => {
            const box = el.getBoundingClientRect()
            return [box.x - top.x, box.y - top.y, box.width, box.height].map(Math.round)
          })
      })
      await context.close()
      return result
    }
    const before = await boxes(false)
    expect(before).toHaveLength(3)
    expect(await boxes(true)).toEqual(before)
  })
}
