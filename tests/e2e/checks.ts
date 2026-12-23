import { expect, type Locator, type Page } from "@playwright/test"
import type { AxeResults } from "axe-core"

export const box = async (locator: Locator) => (await locator.boundingBox())!

export async function noOverflow(page: Page) {
  // The page clips horizontal overflow: check each element's box too.
  const outside = await page.evaluate(() => {
    const width = document.documentElement.clientWidth
    return [...document.querySelectorAll<HTMLElement>("header a, main *:not(svg *), footer *")]
      .filter(element => {
        const text = document.createRange()
        text.selectNodeContents(element)
        const boxes = element.closest("svg") ? [] : [...text.getClientRects()]
        return [element.getBoundingClientRect(), ...boxes].some(
          rect => rect.width > 0 && (rect.left < -1 || rect.right > width + 1),
        )
      })
      .map(element => `${element.tagName} ${element.textContent?.slice(0, 40)}`)
  })
  expect(outside).toEqual([])
}

/** Doubles every font size, like a browser's text-only zoom. */
export async function enlargeText(page: Page) {
  await page.evaluate(() => {
    const elements = [...document.querySelectorAll<HTMLElement>("body, body *:not(svg):not(svg *)")]
    const sizes = elements.map(element => parseFloat(getComputedStyle(element).fontSize))
    elements.forEach((element, index) => (element.style.fontSize = `${sizes[index] * 2}px`))
  })
}

/** No axe violation, and one of each landmark. For every page but the homepage. */
export async function auditPage(page: Page) {
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") })
  const result: AxeResults = await page.evaluate(() =>
    (window as typeof window & { axe: typeof import("axe-core") }).axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
    }),
  )
  expect(result.violations.map(rule => [rule.id, rule.nodes.map(node => node.target)])).toEqual([])
  for (const selector of ["main", "header nav", "body > div > footer", "h1", "#top", "#main"])
    await expect(page.locator(selector)).toHaveCount(1)
}
