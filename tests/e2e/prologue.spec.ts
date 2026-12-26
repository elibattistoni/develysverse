import { expect, test, type Page } from "@playwright/test"
import { readFileSync } from "node:fs"
import { auditPage, box, enlargeText, noOverflow } from "./checks"

// The design of the first note (docs/implementation/design-amendments.md, 26 December 2026).
const PATH = "/notes/a-sample-size-of-one/"
const TITLE = "A sample size of one"
const SUMMARY = "Personal observations during a technological paradigm shift."
const PICTURES = "**/assets/notes/a-sample-size-of-one/*.png"

/** The 12 paragraphs, from the note's file. */
const PARAGRAPHS = readFileSync("content/notes/a-sample-size-of-one.md", "utf8")
  .split("---\n")[2]
  .trim()
  .split("\n\n")
  .map(paragraph => paragraph.replaceAll("*", ""))

const article = (page: Page) => page.getByRole("main").getByRole("article")

async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: 1000 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto(PATH)
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
}

/** The handwriting on screen, by file name. */
const shown = (page: Page) =>
  article(page)
    .locator("img")
    .evaluateAll(images =>
      images
        .filter(image => image.getBoundingClientRect().width > 2)
        .map(image => (image as HTMLImageElement).src.split("/").pop()!.replace(".png", "")),
    )

/** What a screen reader gets, as one string. */
const spoken = (page: Page) => article(page).ariaSnapshot()

/** The mark's words stay small, on one line, above the summary. */
async function markOnOneLine(page: Page) {
  const words = await box(article(page).getByText("n = 1", { exact: true }))
  // Shown, not the hidden copy of one pixel.
  expect(words.width).toBeGreaterThan(20)
  expect(words.height).toBeGreaterThan(10)
  expect(words.height).toBeLessThan(30)
  expect(words.y + words.height).toBeLessThan((await box(article(page).getByText(SUMMARY))).y)
}

/** One picture for each phrase of the handwriting, with all its words, also where it's in two parts. */
async function readOnce(page: Page) {
  const names = [...(await spoken(page)).matchAll(/- img "([^"]*)"/g)].map(match => match[1])
  expect(names).toEqual([
    "n = 1",
    "Well, that was last year.",
    "how much of each of us would end up in the result?",
    "But that would be selective reporting.",
  ])
  // And the mark's words, also in the page as text, aren't read a second time.
  expect((await spoken(page)).split("n = 1").length - 1).toBe(1)
  await expect(article(page).getByText("n = 1", { exact: true })).toHaveCount(1)
}

test("the note has its title, details and words, and its own page metadata", async ({ page, request }) => {
  await open(page, 1440)
  await expect(page).toHaveTitle(`${TITLE} — Elisa Battistoni`)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText([TITLE])
  for (const text of ["Thought", "26 Dec 2026", "1 min read", SUMMARY])
    await expect(article(page).getByText(text, { exact: true })).toHaveCount(1)
  await expect(article(page).getByRole("link", { name: "Elisa Battistoni" })).toHaveAttribute("href", "/")
  const paragraphs = await article(page)
    .locator("p")
    .evaluateAll(elements => elements.map(element => element.textContent!.replace(/\s+/g, " ").trim()))
  expect(paragraphs.slice(-12)).toEqual(PARAGRAPHS)
  const more = page.getByRole("navigation", { name: "More" })
  await expect(more.getByRole("link", { name: "My projects Selected work" })).toHaveAttribute("href", "/#projects")
  await expect(more.getByRole("link", { name: "All notes I, me and AI" })).toHaveAttribute("href", "/notes/")
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", SUMMARY)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://develysverse.com${PATH}`)
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`https://develysverse.com${PATH}</loc>`)
})

for (const [width, question, ending] of [
  [320, ["question-a", "question-b"], ["reporting-a", "reporting-b"]],
  [360, ["question-a", "question-b"], ["reporting-a", "reporting-b"]],
  [390, ["question-a", "question-b"], ["reporting-a", "reporting-b"]],
  [585, ["question-a", "question-b"], ["reporting-a", "reporting-b"]],
  [586, ["question-a", "question-b"], ["reporting"]],
  [640, ["question"], ["reporting"]],
  [641, ["question"], ["reporting"]],
  [820, ["question"], ["reporting"]],
  [900, ["question"], ["reporting"]],
  // The column beside the rail is narrower than 35rem here.
  [901, ["question-a", "question-b"], ["reporting"]],
  [1024, ["question"], ["reporting"]],
  [1440, ["question"], ["reporting"]],
  [1920, ["question"], ["reporting"]],
] as const) {
  test(`layout and handwriting at ${width}px`, async ({ page }) => {
    await open(page, width)
    expect(await shown(page)).toEqual(["n-1", "last-year", ...question, ...ending])
    await noOverflow(page)
    await readOnce(page)
    // The mark is clear of the title's words, on screen and above the summary.
    const mark = await box(article(page).locator("img").first())
    const line = await article(page)
      .locator("h1 span")
      .nth(width <= 640 ? 0 : 1)
      .evaluate(element => element.getBoundingClientRect().toJSON() as DOMRect)
    expect(mark.x).toBeGreaterThan(line.right)
    expect(mark.x + mark.width).toBeLessThanOrEqual(width)
    expect(mark.y + mark.height).toBeLessThan((await box(article(page).getByText(SUMMARY))).y)
  })
}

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
  // Text takes more than the hidden copy's single pixel.
  for (const phrase of ["Well, that was last year.", "But that would be selective reporting."])
    expect((await box(article(page).getByText(phrase, { exact: true }))).width, phrase).toBeGreaterThan(100)
  await markOnOneLine(page)
  await readOnce(page)
  await noOverflow(page)
})

for (const media of [{ media: "print" }, { forcedColors: "active" }] as const) {
  test(`the words show as text with ${JSON.stringify(media)}`, async ({ page }) => {
    await open(page, 820)
    await page.emulateMedia(media)
    expect(await shown(page)).toEqual([])
    expect((await box(article(page).getByText("Well, that was last year.", { exact: true }))).width).toBeGreaterThan(
      100,
    )
    await markOnOneLine(page)
    await readOnce(page)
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
