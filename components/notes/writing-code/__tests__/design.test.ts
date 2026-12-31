/**
 * @jest-environment jsdom
 */
import { readFileSync } from "node:fs"
import { parseNote } from "@/lib/notes"
import { addDesign, WRITING_CODE_SLUG } from "../design"
import WritingCodeArticle from "../WritingCodeArticle"

const file = `${WRITING_CODE_SLUG}.md`
const note = parseNote(file, readFileSync(`content/notes/${file}`, "utf8"))

/** Class names stand for themselves. */
const styles = new Proxy({}, { get: (_, name) => String(name) }) as Record<string, string>

const read = (html: string) => {
  const root = document.createElement("div")
  root.innerHTML = html
  return root
}
const texts = (root: Element, selector: string) =>
  [...root.querySelectorAll(selector)].map(element => element.textContent)

test("leaves the words of the note as they were, in 36 paragraphs with six italics and one link", () => {
  const [before, after] = [read(note.html), read(addDesign(note.html, styles))]
  expect(after.textContent).toBe(before.textContent)
  expect(after.querySelectorAll("p")).toHaveLength(36)
  expect(texts(after, "em")).toEqual([
    "truly",
    "ownership",
    "And why did it change that bit?",
    "Ask why",
    "Why might someone have done this?",
    "Did you generate this code using AI?",
  ])
  expect([...after.querySelectorAll("a")].map(link => link.outerHTML)).toEqual([
    '<a target="_blank" rel="noopener noreferrer" href="https://cluediff.com/">ClueDiff</a>',
  ])
})

test("gives the paragraphs of the design their styles, wherever they are", () => {
  const after = read(addDesign(`<p>A new opening.</p>\n${note.html}`, styles))
  const numbers = (name: string) =>
    [...after.querySelectorAll("p")].flatMap((paragraph, index) => (paragraph.classList.contains(name) ? [index] : []))
  // Counted from 1 in the note itself: the new opening is 0.
  expect(
    Object.fromEntries(
      ["aside", "change", "setup", "asked", "pause", "pivot", "chapter", "loop", "bit", "built", "why", "reprise"].map(
        name => [name, numbers(name)],
      ),
    ),
  ).toEqual({
    aside: [2],
    change: [5],
    setup: [7, 32],
    asked: [8, 33],
    pause: [11, 30],
    pivot: [14],
    chapter: [15, 25],
    loop: [18],
    bit: [19],
    built: [22],
    why: [26],
    reprise: [32],
  })
  expect(numbers("yes")).toEqual([35])
  // Only the first 74 is red.
  expect(texts(after, ".number")).toEqual(["74"])
  expect(after.querySelector(".number")!.closest("p")!.textContent).toMatch(/^It took me 74 words/)
})

test("gives each picture the words it stands for, and hides the written ones from screen readers", () => {
  const after = read(addDesign(note.html, styles))
  expect([...after.querySelectorAll("img")].map(img => [img.getAttribute("src"), img.alt])).toEqual(
    [
      ["how-times-change", "How times change."],
      ["why", "And why did it change that bit?"],
      ["why-a", "And why did it change that bit?"],
      ["why-b", ""],
      ["yes", "Yes."],
    ].map(([name, alt]) => [`/assets/notes/${WRITING_CODE_SLUG}/${name}.png`, alt]),
  )
  expect(texts(after, '[aria-hidden="true"]')).toEqual(["How times change.", "And why did it change that bit?", "Yes."])
})

test.each(["How times change", "And why did it", "Yes.", "It took me 74", "“Did you generate", "As for ClueDiff"])(
  "stops the build when words of the design change (%s)",
  phrase => {
    const changed = note.html.replace(phrase, "Something else")
    expect(changed).not.toBe(note.html)
    expect(() => addDesign(changed, styles)).toThrow(/writing-code-im-not-writing\.md: .*once, found it 0 times/)
  },
)

test("stops the build when words of the design are there twice", () => {
  expect(() => addDesign(`${note.html}<p>Yes.</p>`, styles)).toThrow(/once, found it 2 times/)
})

test("stops the build when the title no longer matches the heading on the page", () => {
  expect(() => WritingCodeArticle({ note: { ...note, title: "Another title" } })).toThrow(/title/)
})
