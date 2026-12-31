import { expect, test, type Page } from "@playwright/test"
import { readFileSync } from "node:fs"
import { auditPage, box, enlargeText, noOverflow } from "./checks"
import { MENU, REAL_NOTES } from "./notes-sites"

// The design of the second note (docs/implementation/design-amendments.md, 31 December 2026).
const PATH = "/notes/writing-code-im-not-writing/"
const TITLE = "Writing code I’m not writing"
const SUMMARY = "Seventy-four words and a change of mind."
const PICTURES = "**/assets/notes/writing-code-im-not-writing/*.png"
const PROLOGUE = { path: "/notes/a-sample-size-of-one/", title: "A sample size of one" }
const PHRASES = ["How times change.", "And why did it change that bit?", "Yes."]
const RED = "rgb(255, 77, 109)"

/** The 36 paragraphs, from the note's file. */
const PARAGRAPHS = readFileSync("content/notes/writing-code-im-not-writing.md", "utf8")
  .split("---\n")[2]
  .trim()
  .split("\n\n")
  .map(paragraph => paragraph.replaceAll("*", "").replace(/\[(.*?)\]\(.*?\)/g, "$1"))

const article = (page: Page) => page.getByRole("main").getByRole("article")
const paragraph = (page: Page, text: string) => article(page).locator("p").filter({ hasText: text })

async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: 1000 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto(PATH)
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
}

/** The handwriting on screen: file name and width in px. */
const shown = (page: Page) =>
  article(page)
    .locator("img")
    .evaluateAll(images =>
      images
        .map(image => [
          (image as HTMLImageElement).src.split("/").pop()!.replace(".png", ""),
          Math.round(image.getBoundingClientRect().width),
        ])
        .filter(([, width]) => Number(width) > 2),
    )

/** One picture for each phrase, with all its words, also where it's in two parts. */
async function readOnce(page: Page) {
  const spoken = await article(page).ariaSnapshot()
  expect([...spoken.matchAll(/- img "([^"]*)"/g)].map(match => match[1])).toEqual(PHRASES)
  for (const phrase of PHRASES) expect(spoken.split(phrase).length - 1, phrase).toBe(1)
}

/** The words of the pictures, as text of a readable size. */
async function wordsShow(page: Page) {
  expect(await shown(page)).toEqual([])
  for (const phrase of PHRASES)
    expect((await box(article(page).getByText(phrase, { exact: true }))).width, phrase).toBeGreaterThan(40)
}

test("the note has its title, details and words, and its own page metadata", async ({ page, request }) => {
  await open(page, 1440)
  await expect(page).toHaveTitle(`${TITLE} — Elisa Battistoni`)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText([TITLE])
  for (const text of ["Thought", "31 Dec 2026", "4 min read", SUMMARY])
    await expect(article(page).getByText(text, { exact: true })).toHaveCount(1)
  await expect(article(page).getByRole("link", { name: "Elisa Battistoni" })).toHaveAttribute("href", "/")
  const paragraphs = await article(page)
    .locator("p")
    .evaluateAll(elements => elements.map(element => element.textContent!.replace(/\s+/g, " ").trim()))
  expect(PARAGRAPHS).toHaveLength(36)
  expect(paragraphs.slice(-36)).toEqual(PARAGRAPHS)
  const product = article(page).getByRole("link", { name: "ClueDiff", exact: true })
  await expect(product).toHaveAttribute("href", "https://cluediff.com/")
  await expect(product).toHaveAttribute("rel", "noopener noreferrer")
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", SUMMARY)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://develysverse.com${PATH}`)
  await expect(page.locator('meta[property="article:published_time"]')).toHaveAttribute("content", "2026-12-31")
  const sitemap = await (await request.get("/sitemap.xml")).text()
  for (const path of [PATH, PROLOGUE.path])
    expect(sitemap.split(`https://develysverse.com${path}</loc>`), path).toHaveLength(2)
})

test("the two questions look the same, and only the first 74 and the answer are red", async ({ page }) => {
  await open(page, 1440)
  const questions = paragraph(page, "Did you generate this code using AI?")
  await expect(questions).toHaveText(["“Did you generate this code using AI?”", "Did you generate this code using AI?"])
  const looks = await questions.evaluateAll(elements =>
    elements.map(element => {
      // The second one is an <em> in its paragraph.
      const words = getComputedStyle(element.querySelector("em") ?? element)
      const lines = getComputedStyle(element)
      return [words.font, words.color, words.letterSpacing, lines.borderTop, lines.borderBottom, lines.padding]
    }),
  )
  expect(looks[0]).toEqual(looks[1])
  expect(looks[0][0]).toContain("Geist Italic")
  expect(looks[0][3]).toMatch(/^1px solid/)
  const red = await article(page)
    .locator("p, p *")
    .evaluateAll(
      (elements, color) =>
        elements.filter(element => getComputedStyle(element).color === color).map(element => element.textContent),
      RED,
    )
  // The answer's paragraph, its words and its picture.
  expect(red).toEqual(["74", "Yes.", "Yes.", "", ""])
})

for (const [width, change, bit, yes] of [
  [320, 232, "halves", 70],
  [360, 232, "halves", 70],
  [390, 232, "halves", 70],
  [640, 232, 424, 70],
  [641, 248, 424, 78],
  [820, 248, 424, 78],
  [900, 248, 424, 78],
  [901, 248, 424, 78],
  [1440, 248, 424, 78],
  [1920, 248, 424, 78],
] as const) {
  test(`layout and handwriting at ${width}px`, async ({ page }) => {
    await open(page, width)
    expect(await shown(page)).toEqual([
      ["how-times-change", change],
      ...(bit === "halves"
        ? [
            ["why-a", 218],
            ["why-b", 214],
          ]
        : [["why", bit]]),
      ["yes", yes],
    ])
    await noOverflow(page)
    await readOnce(page)
    // Each line of the title is one line.
    const lines = await article(page)
      .locator("h1 span")
      .evaluateAll(spans =>
        spans.map(span => span.getBoundingClientRect().height / parseFloat(getComputedStyle(span).fontSize)),
      )
    expect(lines).toHaveLength(2)
    for (const line of lines) expect(line).toBeLessThan(1.1)
    const [rail, column] = [await box(article(page).locator("p").first()), await box(page.locator("h1"))]
    if (width > 900) expect(column.x - rail.x).toBeCloseTo(272, 0)
    else expect(rail.y + rail.height).toBeLessThan(column.y)
  })
}

test("the second phrase is on one line from a column of 23rem", async ({ page }) => {
  await open(page, 600)
  // On Linux the scrollbar takes room from the page; on macOS it doesn't.
  const scrollbar = await page.evaluate(() => window.innerWidth - document.documentElement.clientWidth)
  for (const [column, pictures] of [
    [367, ["why-a", "why-b"]],
    [368, ["why"]],
  ] as const) {
    // The column and the page's two side paddings of 24px.
    await page.setViewportSize({ width: column + 48 + scrollbar, height: 1000 })
    expect((await box(paragraph(page, PHRASES[1]))).width).toBe(column)
    expect((await shown(page)).map(([name]) => name).slice(1, -1)).toEqual(pictures)
  }
})

for (const javaScriptEnabled of [true, false]) {
  test(`with JavaScript ${javaScriptEnabled ? "on" : "off"}, the handwriting shows`, async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled, viewport: { width: 390, height: 900 } })
    const page = await context.newPage()
    await page.goto(PATH)
    // Loaded, not only there: a broken picture keeps its box and its name.
    for (const image of await article(page).locator("img:visible").all())
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0)
    await readOnce(page)
    await context.close()
  })
}

test("a picture that doesn't load leaves the words as text", async ({ page }) => {
  await page.route(PICTURES, route => route.abort())
  await open(page, 390)
  await expect(article(page)).toHaveAttribute("data-text", "")
  await wordsShow(page)
  await readOnce(page)
  await noOverflow(page)
})

for (const media of [{ media: "print" }, { forcedColors: "active" }] as const) {
  test(`the words show as text with ${JSON.stringify(media)}`, async ({ page }) => {
    await open(page, 820)
    await page.emulateMedia(media)
    await wordsShow(page)
    await readOnce(page)
  })
}

test("in print only the note is left, on white", async ({ page }) => {
  await open(page, 820)
  const frame = page.locator("header, footer, main > p, main > nav, a[href='#main']")
  await expect(frame).toHaveCount(5)
  await page.emulateMedia({ media: "print" })
  for (const part of await frame.all()) await expect(part).toBeHidden()
  await expect(article(page)).toBeVisible()
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)")
  await expect(page.locator("body > div").filter({ has: page.locator("main") })).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  )
})

test("the notes page starts with the first note and features this one; the links lead round", async ({ page }) => {
  test.skip(REAL_NOTES !== 2, "There are more notes: this one is no longer the newest.")
  await page.goto("/")
  await expect(page.locator("#projects").getByText(`Latest: ${TITLE}`, { exact: true })).toBeVisible()
  await expect(page.getByRole("banner").getByRole("link")).toHaveText(["develysverse.", ...MENU])
  await page.goto("/notes/")
  const main = page.getByRole("main")
  await expect(main.getByText("2 notes", { exact: true })).toBeVisible()
  await expect(main.getByText("Thoughts", { exact: true })).toBeVisible()
  await expect(main.getByRole("article")).toHaveCount(1)
  await expect(main.getByRole("article")).toContainText(["Latest note"])
  await expect(main.getByText("Earlier notes")).toHaveCount(0)
  await expect(main.getByText(PROLOGUE.title)).toHaveCount(1)
  await main.getByRole("link", { name: TITLE, exact: true }).click()
  await expect(page).toHaveURL(PATH)
  const more = page.getByRole("navigation", { name: "More notes" })
  await more.getByRole("link", { name: "All notes I, me and AI", exact: true }).click()
  await expect(page).toHaveURL("/notes/")
  await main.getByRole("link", { name: `Start here ${PROLOGUE.title}`, exact: true }).click()
  await expect(page).toHaveURL(PROLOGUE.path)
  await page.goBack()
  await main.getByRole("link", { name: `Read the note: ${TITLE}`, exact: true }).click()
  await more.getByRole("link", { name: `Earlier note ${PROLOGUE.title}`, exact: true }).click()
  await expect(page).toHaveURL(PROLOGUE.path)
})

for (const width of [320, 390, 640, 820, 1440]) {
  test(`Start here at ${width}px: between the subtitle and the count, tall enough to tap`, async ({ page }) => {
    test.skip(REAL_NOTES < 2, "Without another note the first one is the large note.")
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/notes/")
    const link = page.getByRole("main").getByRole("link", { name: /^Start here/ })
    const [area, intro, count] = [
      await box(link),
      await box(page.getByText(/^An ongoing investigation/)),
      await box(page.getByText(/^\d+ notes$/)),
    ]
    expect(area.height).toBeGreaterThanOrEqual(43.9)
    expect(area.y).toBeGreaterThan(intro.y + intro.height)
    expect(area.y + area.height).toBeLessThan(count.y)
    await link.focus()
    await expect(link).toBeFocused()
    await noOverflow(page)
    await auditPage(page)
    await enlargeText(page)
    await noOverflow(page)
  })
}

for (const width of [320, 1440]) {
  test(`enlarged text at ${width}px stays inside the screen`, async ({ page }) => {
    await open(page, width)
    await enlargeText(page)
    await noOverflow(page)
  })
}

for (const width of [320, 820, 1440]) {
  test(`accessibility audit at ${width}px`, async ({ page }) => {
    await open(page, width)
    await auditPage(page)
  })
}
