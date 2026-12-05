import { expect, test, type Page } from "@playwright/test"

// L · Lens "Expertise" (docs/implementation/design-amendments.md, 5 December 2026).
const CARDS = [
  {
    id: "software",
    label: "01 · primary focus",
    title: "Software Engineering",
    essentials: "TypeScript · React · Next.js",
    years: [2021, null],
    backLabel: "Software Engineering\n2021–now",
    copy: "I build and maintain web applications at Namecheap, with a focus on the interfaces our customers use every day. I also take on full-stack freelance projects, build software of my own, and contribute to open source.",
    emphasis: ["web applications", "Namecheap", "full-stack", "open source"],
    proof: "Proof",
  },
  {
    id: "data",
    label: "02",
    title: "Data Science",
    essentials: "Python · Data Analysis · ML · NLP",
    years: [2018, 2023],
    backLabel: "Data Science\n2018–2023",
    copy: "I used Python to explore datasets and build predictive models. My work ranged from analyzing geospatial data and mapping user journeys to applying natural language processing to chatbots.",
    emphasis: ["Python", "predictive models", "geospatial data", "natural language processing"],
    proof: "Where",
  },
  {
    id: "neuroscience",
    label: "03 · PhD",
    title: "Cognitive Neuroscience",
    essentials: "MEG/EEG · Eye Tracking · MATLAB · R",
    years: [2010, 2018],
    backLabel: "Cognitive Neuroscience\nPhD · 2010–2018",
    copy: "I studied how people direct their attention when searching for something in a complex visual scene. I combined behavioral measures with neuroimaging and used machine learning to decode patterns of brain activity.",
    emphasis: [
      "attention",
      "visual scene",
      "behavioral measures",
      "neuroimaging",
      "machine learning",
      "decode",
      "brain activity",
    ],
    proof: "Proof · 4 publications",
  },
] as const
type Title = (typeof CARDS)[number]["title"]
const DOIS = [
  "https://doi.org/10.1037/xhp0001172",
  "https://doi.org/10.1016/j.cortex.2018.11.018",
  "https://doi.org/10.1111/nyas.13320",
  "https://doi.org/10.1111/nyas.12574",
]
const RED = "rgb(255, 77, 109)"
const DARK = "rgb(20, 6, 10)"

const section = (page: Page) => page.locator("#expertise")
const card = (page: Page, title: Title) => section(page).getByRole("article", { name: title, exact: true })
const toggle = (page: Page, title: Title) => page.getByRole("button", { name: `Details: ${title}`, exact: true })
const back = (page: Page, title: Title) =>
  page.locator(`#${CARDS.find(field => field.title === title)!.id}-expertise-back`)
const front = (page: Page, title: Title) => card(page, title).locator(":scope > div").first()

async function ready(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  await expect(toggle(page, "Software Engineering")).toBeVisible()
}

/** Waits for the circle (and any other running transition) to finish. */
async function settle(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().map(animation => animation.finished.catch(() => {}))))
}

async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    await page.evaluate(() => document.documentElement.clientWidth),
  )
}

test("heading, hint and the front of each card", async ({ page }) => {
  await page.goto("/")
  await ready(page)
  await expect(section(page).getByRole("heading", { level: 2 })).toHaveText("Three fields,one engineer.")
  await expect(section(page).getByText("Open a lens to look closer", { exact: true })).toBeVisible()
  await expect(section(page).getByRole("article")).toHaveCount(3)
  for (const [index, expected] of CARDS.entries()) {
    const article = section(page).getByRole("article").nth(index)
    await expect(article).toHaveAccessibleName(expected.title)
    await expect(article.getByRole("heading", { level: 3 })).toHaveText(expected.title)
    await expect(front(page, expected.title).getByText(expected.label, { exact: true })).toBeVisible()
    await expect(front(page, expected.title).getByText(expected.essentials, { exact: true })).toBeVisible()
    const years = `${expected.years[0]}–${expected.years[1] ?? "now"}`
    await expect(front(page, expected.title).getByText(years, { exact: true })).toBeVisible()
    await expect(toggle(page, expected.title)).toHaveAttribute("aria-expanded", "false")
  }
  await expect(card(page, "Software Engineering")).toHaveCSS("border-top-color", RED)
  await expect(card(page, "Data Science")).not.toHaveCSS("border-top-color", RED)
  await expect(front(page, "Software Engineering").getByText("01 · primary focus")).toHaveCSS("color", RED)
})

test("the red track segment sits at each field's years, from 2010 to the end of this year", async ({ page }) => {
  await page.goto("/")
  await ready(page)
  // The site is built and tested in the same year.
  const last = new Date().getFullYear() + 1
  const span = last - 2010
  for (const expected of CARDS) {
    const [start, end] = expected.years
    const measured = await card(page, expected.title)
      .locator("[style*='--left']")
      .evaluate(track => {
        const outer = track.getBoundingClientRect()
        const inner = track.querySelector("span")!.getBoundingClientRect()
        return { left: (inner.left - outer.left) / outer.width, width: inner.width / outer.width }
      })
    expect(measured.left).toBeCloseTo((start - 2010) / span, 2)
    expect(measured.width).toBeCloseTo(((end ?? last) - start) / span, 2)
  }
})

for (const width of [1440, 1000, 901, 900, 390, 320]) {
  test(`cards sit in ${width > 900 ? "three columns" : "one column"} at ${width}px, closed and open`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/")
    await ready(page)
    for (const state of ["closed", "open"]) {
      if (state === "open") for (const { title } of CARDS) await toggle(page, title).click()
      const [a, b, c] = await Promise.all(CARDS.map(async ({ title }) => (await card(page, title).boundingBox())!))
      if (width > 900) {
        expect(b.y).toBeCloseTo(a.y, 0)
        expect(c.y).toBeCloseTo(a.y, 0)
        expect(b.height).toBeCloseTo(a.height, 0)
        expect(c.height).toBeCloseTo(a.height, 0)
        expect(b.x).toBeGreaterThan(a.x + a.width)
        expect(c.x).toBeGreaterThan(b.x + b.width)
        expect(a.height).toBeGreaterThanOrEqual(500)
      } else {
        expect(b.x).toBeCloseTo(a.x, 0)
        expect(b.y).toBeGreaterThan(a.y + a.height)
        expect(c.y).toBeGreaterThan(b.y + b.height)
        expect(a.height).toBeGreaterThanOrEqual(360)
      }
      // Nothing scrolls or is cut off inside a card: it is as tall as its taller face.
      for (const { title } of CARDS) {
        const fits = (selector: string) =>
          card(page, title)
            .locator(selector)
            .evaluate(element => ({
              tall: element.scrollHeight <= element.clientHeight,
              wide: element.scrollWidth <= element.clientWidth,
            }))
        expect(await fits(`#${CARDS.find(field => field.title === title)!.id}-expertise-back`)).toEqual({
          tall: true,
          wide: true,
        })
        expect((await fits("h3")).wide).toBe(true)
      }
      await noOverflow(page)
    }
  })
}

test("the button opens the back as a circle, keeps focus, and Tab goes into the back", async ({ page }, info) => {
  // Safari moves to links with Option+Tab.
  const tab = info.project.name === "webkit" ? "Alt+Tab" : "Tab"
  await page.goto("/")
  await ready(page)
  const title = "Software Engineering"
  const button = toggle(page, title)
  await expect(back(page, title)).toHaveAttribute("inert", "")
  await expect(back(page, title)).toHaveCSS("clip-path", /circle\(0px at/)
  await expect(button).toHaveCSS("color", RED)
  await expect(button).toHaveText("+")
  await expect(button).toHaveAttribute("aria-controls", `software-expertise-back`)

  await button.focus()
  await page.keyboard.press("Enter")
  await expect(button).toHaveAttribute("aria-expanded", "true")
  await expect(button).toBeFocused()
  await expect(button).toHaveText("×")
  await expect(button).toHaveCSS("color", DARK)
  await expect(back(page, title)).not.toHaveAttribute("inert")
  await expect(front(page, title)).toHaveAttribute("inert", "")
  await settle(page)
  await expect(back(page, title)).toHaveCSS("clip-path", /circle\(150% at/)
  // The open button keeps a visible focus ring on the red back.
  await expect(button).toHaveCSS("outline-color", DARK)

  await page.keyboard.press(tab)
  const projects = back(page, title).getByRole("link", { name: "The projects above", exact: true })
  await expect(projects).toBeFocused()
  await expect(projects).toHaveCSS("outline-color", DARK)
  await page.keyboard.press(tab)
  await expect(back(page, title).getByRole("link", { name: "GitHub", exact: true })).toBeFocused()

  await page.keyboard.press("Escape")
  await expect(button).toHaveAttribute("aria-expanded", "false")
  await expect(button).toBeFocused()
  await expect(back(page, title)).toHaveAttribute("inert", "")
  await expect(front(page, title)).not.toHaveAttribute("inert")

  await page.keyboard.press(" ")
  await expect(button).toHaveAttribute("aria-expanded", "true")
  await page.keyboard.press(" ")
  await expect(button).toHaveAttribute("aria-expanded", "false")
  await settle(page)
  await expect(back(page, title)).toHaveCSS("clip-path", /circle\(0px at/)
  await expect(button).toHaveCSS("color", RED)
})

test("while the circle shrinks after Escape, the button and its focus ring stay dark", async ({ page }) => {
  await page.goto("/")
  await ready(page)
  const title = "Data Science"
  const button = toggle(page, title)
  await button.focus()
  await page.keyboard.press("Enter")
  await settle(page)
  await page.keyboard.press("Escape")
  await expect(button).toHaveAttribute("aria-expanded", "false")
  // Read at once, while the circle is still shrinking (0.65 s); the colours switch after 0.45 s.
  const during = await button.evaluate(element => {
    const style = getComputedStyle(element)
    return { color: style.color, outline: style.outlineColor, moving: document.getAnimations().length > 0 }
  })
  expect(during).toEqual({ color: DARK, outline: DARK, moving: true })
  await settle(page)
  await expect(button).toHaveCSS("color", RED)
  await expect(button).toHaveCSS("outline-color", RED)
})

test("a fast Tab into the back while the circle grows ends the reveal at once", async ({ page }, info) => {
  const tab = info.project.name === "webkit" ? "Alt+Tab" : "Tab"
  await page.goto("/")
  await ready(page)
  const title = "Software Engineering"
  await toggle(page, title).focus()
  await page.keyboard.press("Enter")
  await page.keyboard.press(tab)
  const projects = back(page, title).getByRole("link", { name: "The projects above", exact: true })
  await expect(projects).toBeFocused()
  // No waiting: the circle is already fully open.
  const now = await back(page, title).evaluate(element => ({
    clip: getComputedStyle(element).clipPath,
    moving: element.getAnimations().length,
  }))
  expect(now.clip).toMatch(/circle\(150% at/)
  expect(now.moving).toBe(0)
})

test("focus on a back link before the script runs is kept: that card starts open", async ({ page }) => {
  // Hold the page's scripts until a publication link has keyboard focus.
  let release!: () => void
  const held = new Promise<void>(resolve => (release = resolve))
  await page.route(/\/_next\/static\/.*\.js$/, async route => {
    await held
    await route.continue()
  })
  await page.goto("/", { waitUntil: "commit" })
  const paper = page.locator("#neuroscience-expertise-back a").first()
  await paper.waitFor()
  await paper.focus()
  await expect(paper).toBeFocused()
  release()
  await expect(toggle(page, "Cognitive Neuroscience")).toBeVisible()
  await expect(toggle(page, "Cognitive Neuroscience")).toHaveAttribute("aria-expanded", "true")
  await expect(back(page, "Cognitive Neuroscience")).not.toHaveAttribute("inert")
  await expect(paper).toBeFocused()
  // The other cards start closed as usual.
  await expect(toggle(page, "Data Science")).toHaveAttribute("aria-expanded", "false")
  await expect(back(page, "Data Science")).toHaveAttribute("inert", "")
})

test("a closed card's back is out of the tab order and each card opens on its own", async ({ page }) => {
  await page.goto("/")
  await ready(page)
  await toggle(page, "Software Engineering").focus()
  await page.keyboard.press("Tab")
  await expect(toggle(page, "Data Science")).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(toggle(page, "Cognitive Neuroscience")).toBeFocused()

  await toggle(page, "Data Science").click()
  await expect(toggle(page, "Data Science")).toHaveAttribute("aria-expanded", "true")
  for (const title of ["Software Engineering", "Cognitive Neuroscience"] as const) {
    await expect(toggle(page, title)).toHaveAttribute("aria-expanded", "false")
    await expect(back(page, title)).toHaveAttribute("inert", "")
  }
})

test("the back shows the field, the description and its proof", async ({ page }) => {
  await page.goto("/")
  await ready(page)
  for (const expected of CARDS) {
    await toggle(page, expected.title).click()
    const face = back(page, expected.title)
    await expect(face).toHaveAccessibleName(`${expected.title} details`)
    expect(await face.locator("p").first().innerText()).toBe(expected.backLabel)
    await expect(face.getByText(expected.copy, { exact: true })).toBeVisible()
    await expect(face.locator("strong")).toHaveText([...expected.emphasis])
    await expect(face.getByText(expected.proof, { exact: true })).toBeVisible()
  }
  const software = back(page, "Software Engineering")
  await expect(software.getByRole("link", { name: "The projects above", exact: true })).toHaveAttribute(
    "href",
    "#projects",
  )
  const github = software.getByRole("link", { name: "GitHub", exact: true })
  await expect(github).toHaveAttribute("href", "https://github.com/elibattistoni")
  await expect(github).toHaveAttribute("target", "_blank")
  await expect(github).toHaveAttribute("rel", "noopener noreferrer")
  await expect(back(page, "Data Science").getByText("BTData · JAKALA", { exact: true })).toBeVisible()
  await expect(back(page, "Data Science").getByRole("link")).toHaveCount(0)
  const papers = back(page, "Cognitive Neuroscience").getByRole("link")
  await expect(papers).toHaveCount(4)
  for (const [index, href] of DOIS.entries()) {
    await expect(papers.nth(index)).toHaveAttribute("href", href)
    await expect(papers.nth(index)).toHaveAttribute("target", "_blank")
    await expect(papers.nth(index)).toHaveAttribute("rel", "noopener noreferrer")
    await papers.nth(index).scrollIntoViewIfNeeded()
    await expect(papers.nth(index)).toBeInViewport()
  }
})

test("the projects link scrolls to Selected work", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await ready(page)
  await toggle(page, "Software Engineering").click()
  await back(page, "Software Engineering").getByRole("link", { name: "The projects above", exact: true }).click()
  await expect(page).toHaveURL(/#projects$/)
  await expect(page.locator("#projects h2")).toBeInViewport()
})

test("the circle takes 0.65 s, and switches at once with reduced motion", async ({ page }) => {
  await page.goto("/")
  await ready(page)
  await expect(back(page, "Data Science")).toHaveCSS("transition-duration", "0.65s")
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(back(page, "Data Science")).toHaveCSS("transition-duration", "0s")
  await toggle(page, "Data Science").click()
  await expect(back(page, "Data Science")).toHaveCSS("clip-path", /circle\(150% at/)
})

test("without JavaScript there is no button, the backs follow the fronts and every link shows", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  await page.goto(`${baseURL}/`)
  await expect(section(page).getByRole("article")).toHaveCount(3)
  await expect(section(page).locator("[inert]")).toHaveCount(0)
  await expect(section(page).getByRole("button")).toHaveCount(0)
  await expect(section(page).getByText("Open a lens to look closer")).toBeHidden()
  for (const expected of CARDS) {
    await expect(section(page).getByText(expected.copy, { exact: true })).toBeVisible()
    const frontBox = (await front(page, expected.title).boundingBox())!
    const backBox = (await back(page, expected.title).boundingBox())!
    expect(backBox.y).toBeGreaterThanOrEqual(frontBox.y + frontBox.height - 1)
  }
  await expect(section(page).getByRole("link")).toHaveCount(6)
  for (const link of await section(page).getByRole("link").all()) await expect(link).toBeVisible()
  await context.close()
})
