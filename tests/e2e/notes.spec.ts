import { expect, test, type Page } from "@playwright/test"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { auditPage, box, enlargeText, noOverflow } from "./checks"
import { NEUROLAB_OPEN, REAL_NOTES, SITE_WITH_NOTES } from "./notes-sites"

// The "/aɪ/, me and AI" pages and their door (docs/implementation/design-amendments.md, 22 December 2026).
// The real site is checked for what it must not hold; the pages, on two copies with 1 and 3 sample notes.
const ONE = SITE_WITH_NOTES[1]
const THREE = SITE_WITH_NOTES[3]
/** As screen readers say it, in one piece; then as written on screen and in the browser tab. */
const NAME = "I, me and AI"
const WRITTEN = "/aɪ/, me and AI"
const SUBTITLE = "An ongoing investigation into whether I’m making my work easier or just building more tools."
const LATEST = "[Sample] A third note with a longer title, an experiment"
const SECOND = "[Sample] A second note, a blooper"
const FIRST = "[Sample] A first note, a thought"
const RED = "rgb(255, 77, 109)"

const doors = (page: Page) => page.locator("#projects").getByRole("region", { name: "Pages of their own" })
const menu = (page: Page) => page.getByRole("banner").getByRole("link")
const main = (page: Page) => page.getByRole("main")

/** The published files that hold the text, in their names or content. */
function filesWith(folder: string, text: string) {
  return readdirSync(folder, { recursive: true, encoding: "utf8" }).filter(
    file =>
      file.includes(text) ||
      (/\.(html|txt|js|css|xml|json|webmanifest)$/.test(file) &&
        readFileSync(join(folder, file), "utf8").includes(text)),
  )
}

test.describe("the real build", () => {
  test("holds no sample note", () => {
    // Whole titles, not single words: a real note may well write about "sample-notes".
    for (const title of [FIRST, SECOND, LATEST]) expect(filesWith("out", title), title).toEqual([])
    // The same search does find them in a copy built with samples.
    expect(filesWith("test-results/site-with-notes-1/out", FIRST)).toContain("notes/index.html")
    // Every published address under /notes/ belongs to a real note.
    const real = existsSync("content/notes")
      ? readdirSync("content/notes")
          .filter(file => file.endsWith(".md"))
          .map(file => file.replace(/\.md$/, ""))
      : []
    const published = [...readFileSync("out/sitemap.xml", "utf8").matchAll(/\/notes\/([^/<]+)\/<\/loc>/g)]
    expect(published.map(match => match[1]).sort()).toEqual(real.sort())
    const pages = existsSync("out/notes") ? readdirSync("out/notes", { withFileTypes: true }) : []
    expect(
      pages
        .filter(entry => existsSync(join("out/notes", entry.name, "index.html")))
        .map(entry => entry.name)
        .sort(),
    ).toEqual(real)
  })

  test("without a note has a notes page that says Coming soon, and no menu link", async ({ page, request }) => {
    test.skip(REAL_NOTES > 0, "There is a real note.")
    expect((await request.get("/notes/sample-1/")).status()).toBe(404)
    for (const path of ["/", "/neurolab/", "/notes/"]) {
      await page.goto(path)
      await expect(menu(page)).toHaveText(["develysverse.", "Work", "Expertise", "Journey", "Contact"])
    }
    await expect(page).toHaveTitle(`${WRITTEN} — Elisa Battistoni`)
    await expect(page.getByRole("heading", { level: 1, name: NAME, exact: true })).toBeVisible()
    await expect(main(page).getByText(SUBTITLE, { exact: true })).toBeVisible()
    await expect(main(page).getByText("Coming soon", { exact: true })).toBeVisible()
    await expect(main(page).getByRole("article")).toHaveCount(0)
    await expect(main(page).getByRole("link")).toHaveText([/Selected work$/, /Back to Selected work$/])
  })

  for (const width of [320, 820, 1440])
    test(`without a note, layout and accessibility of the notes page at ${width}px`, async ({ page }) => {
      test.skip(REAL_NOTES > 0, "There is a real note.")
      await page.setViewportSize({ width, height: 1000 })
      await page.emulateMedia({ reducedMotion: "reduce" })
      await page.goto("/notes/")
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      await noOverflow(page)
      await auditPage(page)
    })

  test("with notes has a page for each", async ({ page }) => {
    test.skip(REAL_NOTES === 0, "There is no real note yet.")
    await page.goto("/notes/")
    // The prologue is the "Start here" link, unless it's the only note.
    const start = main(page).getByRole("link", { name: /^Start here/ })
    const linked = REAL_NOTES > 1 && existsSync("content/notes/a-sample-size-of-one.md") ? 1 : 0
    await expect(start).toHaveCount(linked)
    await expect(main(page).getByRole("article")).toHaveCount(REAL_NOTES - linked)
    for (const file of readdirSync("content/notes").filter(name => name.endsWith(".md")))
      expect(existsSync(join("out/notes", file.replace(/\.md$/, ""), "index.html")), file).toBe(true)
  })
})

test("one note: its door is open, no menu link, the note alone on the landing page", async ({ page }) => {
  await page.goto(`${ONE}/`)
  await expect(doors(page).getByRole("link")).toHaveText([...(NEUROLAB_OPEN ? ["NeuroLab"] : []), /me and AI$/])
  await expect(doors(page).getByRole("link", { name: NAME, exact: true })).toHaveAttribute("href", "/notes/")
  await expect(doors(page).getByText(`Latest: ${FIRST}`, { exact: true })).toBeVisible()
  for (const path of ["/", "/neurolab/", "/notes/", "/notes/sample-1/"]) {
    await page.goto(ONE + path)
    await expect(menu(page)).toHaveText(["develysverse.", "Work", "Expertise", "Journey", "Contact"])
  }
  await page.goto(`${ONE}/notes/`)
  await expect(main(page).getByText("1 note", { exact: true })).toBeVisible()
  await expect(main(page).getByText("Thoughts", { exact: true })).toBeVisible()
  await expect(main(page).getByRole("article")).toHaveCount(1)
  await expect(page.getByText("Earlier notes")).toHaveCount(0)
  await page.goto(`${ONE}/notes/sample-1/`)
  // No earlier note: the way to all notes stays on the right.
  const more = page.getByRole("navigation", { name: "More notes" })
  await expect(more.getByRole("link")).toHaveCount(1)
  const [link, row] = [await box(more.getByRole("link")), await box(more)]
  expect(link.x + link.width).toBeCloseTo(row.x + row.width, 0)
  expect(link.x).toBeGreaterThan(row.x + row.width / 2)
})

test("three notes: a menu link on every page, marked as current on the notes pages", async ({ page }) => {
  for (const [path, current] of [
    ["/", false],
    ["/neurolab/", false],
    ["/notes/", true],
    ["/notes/sample-2/", true],
  ] as const) {
    await page.goto(THREE + path)
    await expect(menu(page)).toHaveText(["develysverse.", "Work", "Expertise", "Journey", "Notes", "Contact"])
    const link = menu(page).filter({ hasText: "Notes" })
    await expect(link).toHaveAttribute("href", "/notes/")
    await expect(page.locator("header [aria-current]")).toHaveCount(current ? 1 : 0)
    if (current) await expect(link).toHaveAttribute("aria-current", "page")
  }
})

test("three notes: the newest one is large, the earlier ones are rows, newest first", async ({ page }) => {
  await page.goto(`${THREE}/notes/`)
  await expect(page.getByRole("heading", { level: 1, name: NAME, exact: true })).toBeVisible()
  await expect(main(page).getByText("3 notes", { exact: true })).toBeVisible()
  await expect(main(page).getByText("Thoughts · Experiments · Bloopers", { exact: true })).toBeVisible()
  await expect(main(page).getByRole("heading", { level: 2 })).toHaveText([LATEST, "Earlier notes"])
  await expect(main(page).getByRole("heading", { level: 3 })).toHaveText([SECOND, FIRST])
  const notes = main(page).getByRole("article")
  await expect(notes.nth(0)).toContainText("11 Feb 2026")
  await expect(notes.nth(1)).toContainText("26 Jan 2026")
  await expect(notes.nth(2)).toContainText("14 Jan 2026")
  // The kind is written out for screen readers too, next to the decorative disc.
  await expect(notes.nth(0).getByText("Experiment", { exact: true })).toHaveCount(1)
  await expect(notes.nth(0).getByRole("link", { name: `Read the note: ${LATEST}`, exact: true })).toBeVisible()
})

test("the name is /aɪ/, me and AI wherever it shows, and is read once as I, me and AI", async ({ page }) => {
  for (const [path, count] of [
    ["/", 1],
    ["/notes/", 1],
    // The way back above the title, and all notes at the end.
    ["/notes/sample-3/", 2],
  ] as const) {
    await page.goto(THREE + path)
    await expect(page.locator("#main [aria-hidden]").getByText(WRITTEN, { exact: true })).toHaveCount(count)
    // The spoken name, hidden on screen, is the only other place.
    const spoken = page.locator("#main").getByText(NAME, { exact: true })
    await expect(spoken).toHaveCount(count)
    for (const name of await spoken.all()) expect((await box(name)).width).toBeLessThanOrEqual(1)
  }
  await page.goto(`${THREE}/notes/`)
  await expect(main(page).getByText(SUBTITLE, { exact: true })).toBeVisible()
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", SUBTITLE)
})

test("from the door to a note and back, also after a reload", async ({ page }) => {
  await page.goto(`${THREE}/`)
  const door = doors(page).locator("> div").nth(1)
  await expect(door).toContainText(`Latest: ${LATEST}`)
  // The whole door is the link: click on the disc.
  const area = await box(door)
  await door.click({ position: { x: area.width - 80, y: area.height / 2 } })
  await expect(page).toHaveURL(`${THREE}/notes/`)
  await page.getByRole("link", { name: LATEST, exact: true }).click()
  await expect(page).toHaveURL(`${THREE}/notes/sample-3/`)
  await page.reload()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(LATEST)
  await page.getByRole("link", { name: `Earlier note ${SECOND}`, exact: true }).click()
  await expect(page).toHaveURL(`${THREE}/notes/sample-2/`)
  await page.getByRole("link", { name: `All notes ${NAME}`, exact: true }).click()
  await expect(page).toHaveURL(`${THREE}/notes/`)
  await page.goto(`${THREE}/notes/sample-1/`)
  await main(page).getByRole("link", { name: NAME, exact: true }).first().click()
  await expect(page).toHaveURL(`${THREE}/notes/`)
  for (const name of ["Selected work", "Back to Selected work"]) {
    await page.goto(`${THREE}/notes/`)
    await main(page).getByRole("link", { name, exact: true }).click()
    await expect(page).toHaveURL(`${THREE}/#projects`)
  }
})

test("a note's text has every element of the design", async ({ page, browserName }) => {
  await page.setViewportSize({ width: 390, height: 1000 })
  await page.goto(`${THREE}/notes/sample-3/`)
  const note = main(page).getByRole("article")
  await expect(note.getByRole("heading", { level: 2 })).toHaveText(["[A heading]", "[A last heading]"])
  await expect(note.locator("aside p").first()).toHaveText("Blooper")
  await expect(note.locator("aside")).toHaveCSS("border-top-color", RED)
  const source = note.getByRole("link", { name: "link to a public source", exact: true })
  await expect(source).toHaveAttribute("rel", "noopener noreferrer")
  await expect(note.getByRole("link", { name: "link to a page of this site" })).toHaveAttribute("href", "/neurolab/")
  // A long line of code scrolls inside its box, with the keyboard too.
  const code = note.locator("pre")
  await code.focus()
  await expect(code).toBeFocused()
  expect(await code.evaluate(element => element.scrollWidth - element.clientWidth)).toBeGreaterThan(50)
  // Playwright's WebKit doesn't scroll with the arrow keys: Safari stays a check by hand.
  if (browserName === "webkit") return
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => code.evaluate(element => element.scrollLeft)).toBeGreaterThan(0)
})

test("the pages have their own metadata and sitemap entries", async ({ page, request }) => {
  const site = "https://develysverse.com"
  for (const [path, title, type] of [
    ["/notes/", WRITTEN, "website"],
    ["/notes/sample-3/", LATEST, "article"],
  ] as const) {
    await page.goto(THREE + path)
    await expect(page).toHaveTitle(`${title} — Elisa Battistoni`)
    for (const tag of ['meta[property="og:title"]', 'meta[name="twitter:title"]'])
      await expect(page.locator(tag)).toHaveAttribute("content", `${title} — Elisa Battistoni`)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", site + path)
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", site + path)
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", type)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og-image\.png$/)
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1)
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0)
  }
  const sitemap = await (await request.get(`${THREE}/sitemap.xml`)).text()
  expect([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1].replace(site, ""))).toEqual([
    "/",
    ...(NEUROLAB_OPEN ? ["/neurolab/"] : []),
    "/notes/",
    "/notes/sample-3/",
    "/notes/sample-2/",
    "/notes/sample-1/",
  ])
})

test("the pages are complete without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto(`${THREE}/`)
  await doors(page).getByRole("link", { name: NAME, exact: true }).click()
  await expect(main(page).getByRole("article")).toHaveCount(3)
  await page.getByRole("link", { name: LATEST, exact: true }).click()
  await expect(page.getByText("[The closing paragraph: two or three sentences.]")).toBeVisible()
  await context.close()
})

for (const [width, side, disc, padding] of [
  [1440, true, 112, 36],
  [901, true, 112, 36],
  [900, false, 112, 36],
  [641, false, 112, 36],
  [640, false, 80, 24],
  [390, false, 80, 24],
  [320, false, 80, 24],
] as const) {
  test(`two doors at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto(`${THREE}/`)
    await page.evaluate(() => document.fonts.ready)
    const [first, second] = [
      await box(doors(page).locator("> div").nth(0)),
      await box(doors(page).locator("> div").nth(1)),
    ]
    if (side) {
      expect(second.x - first.x - first.width).toBeCloseTo(24, 0)
      expect(second.y).toBeCloseTo(first.y, 0)
      expect(second.width).toBeCloseTo(first.width, 0)
      expect(second.height).toBeCloseTo(first.height, 0)
    } else {
      expect(second.y - first.y - first.height).toBeCloseTo(24, 0)
      expect(second.width).toBeCloseTo((await box(page.locator("#projects"))).width, 0)
    }
    const door = doors(page).locator("> div").nth(1)
    const [circle, title] = [await box(door.locator("> [aria-hidden]")), await box(door.getByRole("heading"))]
    expect(circle.width).toBeCloseTo(disc, 0)
    expect(title.x - second.x).toBeCloseTo(padding + 1, 0)
    if (width <= 640) expect(circle.y + circle.height).toBeLessThan(title.y)
    else expect(circle.x).toBeGreaterThan(title.x + title.width)
  })
}

test("keyboard focus rings the whole notes door", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto(`${THREE}/`)
  await page.keyboard.press("Shift")
  const link = doors(page).getByRole("link", { name: NAME, exact: true })
  await link.focus()
  await expect(link).toHaveCSS("color", RED)
  const [style, width] = await link.evaluate(element => {
    const ring = getComputedStyle(element, "::after")
    return [ring.outlineStyle, parseFloat(ring.width)] as const
  })
  expect(style).toBe("solid")
  expect(width).toBeCloseTo((await box(doors(page).locator("> div").nth(1))).width, 0)
})

for (const width of [1440, 901, 900, 641, 640, 390, 320]) {
  test(`notes page layouts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto(`${THREE}/notes/`)
    await page.evaluate(() => document.fonts.ready)
    const lead = main(page).getByRole("article").first()
    const [leadDisc, leadTitle] = [await box(lead.locator("> [aria-hidden]")), await box(lead.getByRole("heading"))]
    expect(leadDisc.width).toBeCloseTo(width <= 640 ? 96 : 168, 0)
    if (width <= 640) expect(leadDisc.y + leadDisc.height).toBeLessThan(leadTitle.y)
    else expect(leadDisc.x).toBeGreaterThan(leadTitle.x + leadTitle.width)
    await noOverflow(page)
    // Every link with a line of its own is tall enough to tap.
    for (const link of await page.locator(":is(header, footer) a, main p a, main article > div > a").all())
      expect((await box(link)).height, (await link.textContent())!).toBeGreaterThanOrEqual(43.9)

    await page.goto(`${THREE}/notes/sample-3/`)
    await page.evaluate(() => document.fonts.ready)
    const article = main(page).getByRole("article")
    const disc = await box(article.locator("[aria-hidden]").first())
    const title = await box(article.getByRole("heading", { level: 1 }))
    expect(disc.width).toBeCloseTo(width <= 900 ? 88 : 132, 0)
    if (width <= 900) expect(disc.y + disc.height).toBeLessThan(title.y)
    else expect(title.x - disc.x).toBeCloseTo(272, 0)
    expect(title.width).toBeLessThanOrEqual(width <= 900 ? width : 680.5)
    const code = await box(article.locator("pre"))
    expect(code.x + code.width).toBeLessThanOrEqual(width)
    // The code scrolls inside its box: wrap it, then nothing may be outside the screen.
    await article.locator("pre").evaluate(element => (element.style.whiteSpace = "pre-wrap"))
    await noOverflow(page)
  })
}

test("a long word in the newest note's title stays inside the door", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 1000 })
  await page.goto(`${THREE}/`)
  const line = doors(page).getByText(`Latest: ${LATEST}`, { exact: true })
  await line.evaluate(element => (element.textContent = `Latest: ${"long_identifier_".repeat(8)}`))
  const [text, door] = [
    await box(doors(page).getByText("long_identifier_")),
    await box(doors(page).locator("> div").nth(1)),
  ]
  // 24px of padding and the border.
  expect(text.x + text.width).toBeLessThanOrEqual(door.x + door.width - 24.5)
})

for (const width of [320, 1440]) {
  test(`enlarged text at ${width}px keeps the kind inside its disc`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    for (const path of ["/notes/", "/notes/sample-3/"]) {
      await page.goto(THREE + path)
      await page.evaluate(() => document.fonts.ready)
      const disc = main(page).locator("article [aria-hidden]", { hasText: /^experiment$/ })
      const widths = () =>
        disc.evaluate(element => {
          const range = document.createRange()
          range.selectNodeContents(element)
          return [range.getBoundingClientRect().width, element.getBoundingClientRect().width]
        })
      const [before] = await widths()
      await enlargeText(page)
      const [word, circle] = await widths()
      // Close to double: Linux rounds letter widths differently from macOS.
      expect(word).toBeGreaterThan(before * 1.8)
      expect(word).toBeLessThan(circle)
    }
  })
}

test("enlarged text at 320px stays inside the screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 1000 })
  for (const path of ["/notes/", "/notes/sample-3/"]) {
    await page.goto(THREE + path)
    await enlargeText(page)
    await page.evaluate(() => {
      for (const code of document.querySelectorAll("pre")) code.style.whiteSpace = "pre-wrap"
      return document.fonts.ready.then(() => undefined)
    })
    await noOverflow(page)
  }
})

for (const width of [320, 820, 1440]) {
  test(`accessibility audit of the notes pages at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    for (const url of [`${ONE}/notes/`, `${THREE}/notes/`, `${THREE}/notes/sample-3/`]) {
      await page.goto(url)
      await page.evaluate(() => document.fonts.ready)
      await auditPage(page)
    }
  })
}
