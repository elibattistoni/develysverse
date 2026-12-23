import { expect, test, type BrowserContext, type Page } from "@playwright/test"

// L · Lens "Selected work" (docs/implementation/design-amendments.md, 5 December 2026).
const ORDER = [
  {
    title: "ClueDiff",
    category: "Desktop app · end-to-end",
    href: "https://cluediff.com/",
    links: [["Code", "https://github.com/elibattistoni/cluediff"]],
  },
  {
    title: "Hourglass",
    category: "Developer tool · end-to-end",
    href: "https://hourglass.develysverse.com/",
    links: [["Code", "https://github.com/elibattistoni/hourglass"]],
  },
  {
    title: "Scorcio",
    category: "Web app · end-to-end",
    href: "https://scorcio.develysverse.com/",
    links: [["Code", "https://github.com/elibattistoni/scorcio"]],
  },
  {
    title: "Color Palette Manager",
    category: "Raycast extension · author",
    href: "https://www.raycast.com/elibattistoni/palette-colors",
    links: [["Pull request", "https://github.com/raycast/extensions/pull/32325"]],
  },
  {
    title: "Color Picker",
    category: "Raycast extension · contribution",
    href: "https://github.com/raycast/extensions/pull/27420",
    links: [["Raycast store", "https://www.raycast.com/thomas/color-picker"]],
  },
  {
    title: "WattFrame",
    category: "Android app · end-to-end",
    href: "https://wattframe.app/",
    links: [["Code", "https://github.com/elibattistoni/wattframe"]],
  },
  {
    title: "Brenta Wild Race",
    category: "Web design & development · end-to-end",
    href: "https://brentawildrace.it/",
    links: [["Code", "https://github.com/elibattistoni/brenta-wild-race"]],
  },
] as const

const GROUPS = [
  { name: "Work tools", count: "5 projects", titles: ORDER.slice(0, 5).map(p => p.title) },
  { name: "Sport", count: "2 projects", titles: ORDER.slice(5).map(p => p.title) },
]
/** The first row of each group: the only rows with an image and a visible full description. */
const LEADS = [0, 5]

const RED = "rgb(255, 77, 109)"
const section = (page: Page) => page.locator("#projects")
const rows = (page: Page) => section(page).getByRole("listitem")
const preview = (page: Page) =>
  section(page)
    .locator("[aria-hidden='true']")
    .filter({ has: page.locator("img") })
const caption = (page: Page) => preview(page).locator("[data-active] p").first()
const activeImage = (page: Page) => preview(page).locator("img[data-active]")

/** External sites are not loaded: every https request gets a tiny page instead. */
async function stubExternal(context: BrowserContext) {
  await context.route(/^https:\/\//, route => route.fulfill({ contentType: "text/html", body: "<title>stub</title>" }))
}

async function ready(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      [...document.querySelectorAll<HTMLImageElement>("#projects img")]
        // The preview's images have no source on screens without a preview.
        .filter(image => {
          const source = image.parentElement!.querySelector("source")
          return !source || matchMedia(source.media).matches
        })
        .map(image => {
          image.loading = "eager"
          return image.decode()
        }),
    )
  })
}

async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    await page.evaluate(() => document.documentElement.clientWidth),
  )
}

test("heading, count, order, categories and links", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto("/")
  await expect(section(page).getByRole("heading", { level: 2 })).toHaveText("Selected work")
  await expect(
    section(page).getByText(`${ORDER.length} projects · newest first in each group`, { exact: true }),
  ).toBeVisible()
  await expect(rows(page)).toHaveCount(ORDER.length)
  // The groups, then the doors: pages of their own, not among the counted projects.
  await expect(section(page).getByRole("heading", { level: 3 })).toHaveText([
    ...GROUPS.map(group => group.name),
    "NeuroLab",
    /me and AI$/,
  ])
  for (const group of GROUPS) {
    const list = section(page).getByRole("list", { name: group.name, exact: true })
    // Explicit, because WebKit drops the list role of an unstyled list for VoiceOver.
    await expect(list).toHaveAttribute("role", "list")
    await expect(list.getByRole("heading", { level: 4 })).toHaveText(group.titles.map(title => new RegExp(`^${title}`)))
    await expect(section(page).getByText(group.count, { exact: true }).nth(0)).toBeVisible()
  }
  for (const [index, project] of ORDER.entries()) {
    const row = rows(page).nth(index)
    await expect(row.locator("[aria-hidden='true']").first()).toHaveText(String(index + 1).padStart(2, "0"))
    // The title is the row's main link, and its name is only the title.
    const title = row.getByRole("heading", { level: 4 }).getByRole("link")
    await expect(title).toHaveAccessibleName(project.title)
    await expect(title).toHaveAttribute("href", project.href)
    await expect(row.getByText(project.category, { exact: true })).toBeVisible()
    const links = row.getByRole("link")
    await expect(links).toHaveCount(1 + project.links.length)
    for (const [label, href] of project.links) {
      const link = row.getByRole("link", { name: `${label} for ${project.title}`, exact: true })
      await expect(link).toHaveAttribute("href", href)
      await expect(link).toContainText(label)
    }
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute("target", "_blank")
      await expect(link).toHaveAttribute("rel", "noopener noreferrer")
    }
  }
  // Secondary links meet the WCAG 2.2 target size.
  for (const link of await section(page).locator("p a").all()) {
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(24)
  }
})

for (const width of [320, 390, 900, 901, 1440]) {
  test(`layout at ${width}px: preview on wide screens, one image per group on narrow ones`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/")
    await ready(page)
    const wide = width > 900
    await expect(preview(page)).toBeVisible({ visible: wide })
    await expect(section(page).getByRole("img", { name: /.+/ })).toHaveCount(wide ? 0 : LEADS.length)
    for (const [index, project] of ORDER.entries()) {
      const row = rows(page).nth(index)
      const lead = !wide && LEADS.includes(index)
      const summary = row.locator("p", { hasText: /\.$/ }).first()
      const description = row.locator("p", { hasText: /\.$/ }).last()
      // Every row carries both texts: the summary shows, except on a lead row without a preview,
      // which shows the full description. Otherwise that one is there for screen readers only.
      await expect(summary).toBeVisible({ visible: !lead })
      expect((await description.boundingBox())!.width).toBeGreaterThan(lead ? 100 : 0)
      expect((await description.boundingBox())!.width).toBeLessThanOrEqual(lead ? width : 1)
      if (lead) {
        // The image sits above the number and the title, loads and is at most 720px wide.
        const image = row.getByRole("img", { name: /.+/ })
        const imageBox = (await image.boundingBox())!
        const titleBox = (await row.getByRole("heading", { name: project.title }).boundingBox())!
        expect(imageBox.y + imageBox.height).toBeLessThan(titleBox.y)
        expect(imageBox.width).toBeLessThanOrEqual(720)
        expect(await image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
      }
    }
    await noOverflow(page)
    await section(page).screenshot({ path: info.outputPath(`work-${width}.png`) })
  })
}

for (const javaScriptEnabled of [true, false]) {
  test(`narrow screens don't download the hidden preview images (JavaScript ${javaScriptEnabled ? "on" : "off"})`, async ({
    browser,
    baseURL,
  }) => {
    // Without JavaScript the browser ignores loading="lazy", so the preview must give it no source.
    const context = await browser.newContext({ javaScriptEnabled, viewport: { width: 390, height: 900 } })
    const page = await context.newPage()
    const requested = new Set<string>()
    page.on("request", request => {
      const name = new URL(request.url()).pathname.match(/\/(project-[^/]+)$/)?.[1]
      if (name) requested.add(name)
    })
    await page.goto(`${baseURL}/`)
    for (const index of LEADS) {
      const image = rows(page).nth(index).getByRole("img", { name: /.+/ })
      await image.scrollIntoViewIfNeeded()
      await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    }
    await page.waitForLoadState("networkidle")
    expect([...requested].sort()).toEqual(["project-cluediff.webp", "project-wattframe.webp"])
    await context.close()
  })
}

test("hover and keyboard focus drive the preview, with a red title and a cross-fade", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto("/")
  await ready(page)
  const shown = () => activeImage(page).evaluate((img: HTMLImageElement) => img.currentSrc)
  const title = (index: number) => rows(page).nth(index).getByRole("heading")
  // The first row is in the preview at first.
  await expect(caption(page)).toHaveText("01 · ClueDiff")
  await expect(activeImage(page)).toHaveCount(1)
  await expect.poll(shown).toMatch(/project-cluediff\.webp$/)
  await expect(preview(page).locator("img").first()).toHaveCSS("transition-duration", "0.35s")

  await rows(page).nth(4).hover()
  await expect(caption(page)).toHaveText("05 · Color Picker")
  await expect(preview(page).locator("[data-active] p").last()).toHaveText(/^Added multi-color selection/)
  await expect.poll(shown).toMatch(/project-picker-v12\.webp$/)
  await expect(activeImage(page)).toHaveCSS("opacity", "1")
  await expect(preview(page).locator("img").first()).toHaveCSS("opacity", "0")
  await expect(title(4)).toHaveCSS("color", RED)
  await expect(title(0)).not.toHaveCSS("color", RED)
  // The arrow moves on hover.
  await expect(title(4).locator("[aria-hidden='true']")).not.toHaveCSS("transform", "none")
  // Leaving the list: the preview keeps the last project, the row loses its red.
  await page.mouse.move(5, 5)
  await expect(caption(page)).toHaveText("05 · Color Picker")
  await expect(title(4)).not.toHaveCSS("color", RED)

  // Keyboard: the title link and the secondary link both make their row active.
  await title(3).getByRole("link").focus()
  await expect(caption(page)).toHaveText("04 · Color Palette Manager")
  const focusRing = await title(3)
    .getByRole("link")
    .evaluate(link => getComputedStyle(link, "::after").outlineStyle)
  expect(focusRing).toBe("solid")
  await rows(page).nth(6).getByRole("link", { name: "Code" }).focus()
  await expect(caption(page)).toHaveText("07 · Brenta Wild Race")
  await expect(title(6)).toHaveCSS("color", RED)
  await section(page).screenshot({ path: info.outputPath("work-keyboard-focus.png") })
  // And so it stays when the focus leaves the list.
  await page.getByRole("link", { name: "Back to top" }).focus()
  await expect(caption(page)).toHaveText("07 · Brenta Wild Race")
})

test("Tab order goes title, then secondary links, row by row", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto("/")
  await rows(page).nth(0).getByRole("heading").getByRole("link").focus()
  const tab = info.project.name === "webkit" ? "Alt+Tab" : "Tab"
  // Secondary links add their project's name for screen readers; the visible text stays short.
  const expected = [
    "Code for ClueDiff",
    "Hourglass",
    "Code for Hourglass",
    "Scorcio",
    "Code for Scorcio",
    "Color Palette Manager",
    "Pull request for Color Palette Manager",
    "Color Picker",
    "Raycast store for Color Picker",
    "WattFrame",
    "Code for WattFrame",
    "Brenta Wild Race",
    "Code for Brenta Wild Race",
  ]
  for (const name of expected) {
    await page.keyboard.press(tab)
    await expect(page.locator(":focus")).toHaveAccessibleName(name)
  }
})

test("the whole row opens the title link; a secondary link opens its own page", async ({ page, context }) => {
  await stubExternal(context)
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto("/")
  const row = rows(page).nth(3)
  async function opened(click: () => Promise<void>) {
    const popup = context.waitForEvent("page")
    await click()
    const tab = await popup
    await tab.waitForLoadState()
    const url = tab.url()
    await tab.close()
    return url
  }
  // A click on the summary (not on the title) still opens the project.
  await row.scrollIntoViewIfNeeded()
  const summary = (await row.getByText(/^Create, manage and export/).boundingBox())!
  expect(await opened(() => page.mouse.click(summary.x + summary.width / 2, summary.y + summary.height / 2))).toBe(
    ORDER[3].href,
  )
  expect(await opened(() => row.getByRole("link", { name: "Pull request" }).click())).toBe(ORDER[3].links[0][1])
})

for (const height of [700, 300]) {
  test(`the preview stays fully in view while the list scrolls (window ${height}px tall)`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height })
    await page.goto("/")
    for (const index of [1, ORDER.length - 1]) {
      // The last row goes to the window's bottom edge, so the list still reaches as far down as the
      // preview: past the end of the list the preview scrolls away with the section, as sticky does.
      if (index === ORDER.length - 1)
        await rows(page)
          .nth(index)
          .evaluate(row => row.scrollIntoView({ block: "end", behavior: "instant" }))
      else await rows(page).nth(index).scrollIntoViewIfNeeded()
      await rows(page).nth(index).hover()
      await expect(caption(page)).toHaveText(`0${index + 1} · ${ORDER[index].title}`)
      await expect(preview(page)).toBeInViewport({ ratio: 1 })
    }
  })
}

test("reduced motion: no cross-fade and no arrow animation", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await expect(preview(page).locator("img").first()).toHaveCSS("transition-duration", "0s")
  await expect(rows(page).first().getByRole("heading").locator("[aria-hidden='true']")).toHaveCSS(
    "transition-duration",
    "0s",
  )
})

test("Selected work stays usable without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  await page.goto(`${baseURL}/`)
  await expect(rows(page)).toHaveCount(ORDER.length)
  await expect(caption(page)).toHaveText("01 · ClueDiff")
  await expect(activeImage(page)).toHaveCSS("opacity", "1")
  await page.getByRole("link", { name: "Work", exact: true }).click()
  await expect(page).toHaveURL(/#projects$/)
  await page.setViewportSize({ width: 390, height: 1000 })
  for (const index of LEADS) await expect(rows(page).nth(index).getByRole("img", { name: /.+/ })).toBeVisible()
  // Every project is readable: its name, its summary or description, and its link.
  for (const [index, project] of ORDER.entries())
    await expect(rows(page).nth(index).getByRole("link", { name: project.title, exact: true })).toBeVisible()
  await context.close()
})
