import { expect, test, type Page } from "@playwright/test"
import { box, enlargeText } from "./checks"
import { NEUROLAB_OPEN, REAL_NOTES } from "./notes-sites"

// The doors that are still closed (docs/implementation/design-amendments.md, 23 December 2026).
// Open ones: neurolab.spec.ts and notes.spec.ts.
const NAMES = [...(NEUROLAB_OPEN ? [] : ["NeuroLab"]), ...(REAL_NOTES > 0 ? [] : ["I, me and AI"])]

const doors = (page: Page) => page.locator("#projects").getByRole("region", { name: "Pages of their own" })
const closed = (page: Page, name: string) =>
  doors(page)
    .locator("> div")
    .filter({ has: page.getByRole("heading", { name }) })

test("a closed door has no link, no keyboard stop and no hover effect, and a click does nothing", async ({ page }) => {
  test.skip(NAMES.length === 0, "Both doors are open.")
  await page.goto("/")
  await expect(doors(page).locator("> div")).toHaveCount(2)
  for (const name of NAMES) {
    const door = closed(page, name)
    await expect(door.getByText("Coming soon", { exact: true })).toHaveCount(1)
    await expect(door.locator("a, button, [tabindex]")).toHaveCount(0)
    const disc = door.getByText("Coming soon", { exact: true })
    const area = await box(door)
    await door.click({ position: { x: area.width - 80, y: area.height / 2 } })
    // Still under the pointer after the click.
    await expect(disc).toHaveCSS("transform", "none")
    await expect(door).toHaveCSS("cursor", "auto")
    await door.getByRole("heading").click()
    expect(new URL(page.url()).pathname).toBe("/")
  }
})

for (const width of [1440, 901, 900, 641, 640, 390, 320])
  test(`closed doors at ${width}px, also with enlarged text`, async ({ page }) => {
    test.skip(NAMES.length === 0, "Both doors are open.")
    await page.setViewportSize({ width, height: 1000 })
    await page.goto("/")
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const [first, second] = [
      await box(doors(page).locator("> div").nth(0)),
      await box(doors(page).locator("> div").nth(1)),
    ]
    expect(second.width).toBeCloseTo(first.width, 0)
    if (width > 900) expect(second.y).toBeCloseTo(first.y, 0)
    else expect(second.y - first.y - first.height).toBeCloseTo(24, 0)

    for (const name of NAMES) {
      const disc = closed(page, name).getByText("Coming soon", { exact: true })
      expect((await box(disc)).width).toBeCloseTo(width <= 640 ? 80 : 112, 0)
    }
    for (const enlarged of [false, true]) {
      if (enlarged) await enlargeText(page)
      for (const name of NAMES) {
        // Two lines of text, inside their circle, which is inside the door.
        const [lines, text, circle] = await closed(page, name)
          .getByText("Coming soon", { exact: true })
          .evaluate(element => {
            const range = document.createRange()
            range.selectNodeContents(element)
            return [
              new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size,
              range.getBoundingClientRect().toJSON() as DOMRect,
              element.getBoundingClientRect().toJSON() as DOMRect,
            ] as const
          })
        expect(lines).toBe(2)
        expect(Math.hypot(text.width, text.height)).toBeLessThan(circle.width)
        const door = await box(closed(page, name))
        expect(circle.x).toBeGreaterThan(door.x)
        expect(circle.right).toBeLessThan(door.x + door.width)
        // The column of the text is at least as wide as the label's longest word.
        const label = closed(page, name).locator("p").first()
        expect(await label.locator("..").evaluate(column => column.scrollWidth - column.clientWidth)).toBe(0)
        // Without enlarged text the disc is beside the text on wide screens.
        const area = await box(label)
        if (!enlarged && width > 640) expect(circle.x).toBeGreaterThan(area.x + area.width)
      }
    }
  })

test("a page behind a closed door opens at its address and asks not to be listed", async ({ page, request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text()
  for (const [path, open] of [
    ["/neurolab/", NEUROLAB_OPEN],
    ["/notes/", REAL_NOTES > 0],
  ] as const) {
    await page.goto(path)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await expect(page.locator('meta[name="robots"]')).toHaveCount(open ? 0 : 1)
    if (!open) await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex")
    expect(sitemap.includes(`${path}</loc>`)).toBe(open)
  }
})
