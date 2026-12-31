/**
 * @jest-environment jsdom
 */
import { readFileSync } from "node:fs"
import { PROLOGUE_SLUG } from "@/lib/data/notes"
import { parseNote } from "@/lib/notes"
import { addInk } from "../ink"
import PrologueArticle from "../PrologueArticle"

const file = `${PROLOGUE_SLUG}.md`
const note = parseNote(file, readFileSync(`content/notes/${file}`, "utf8"))

/** Class names stand for themselves. */
const styles = new Proxy({}, { get: (_, name) => String(name) }) as Record<string, string>

const read = (html: string) => {
  const root = document.createElement("div")
  root.innerHTML = html
  return root
}

test("leaves the words of the note as they were, in 12 paragraphs", () => {
  const [before, after] = [read(note.html), read(addInk(note.html, styles))]
  expect(after.textContent).toBe(before.textContent)
  expect(after.querySelectorAll("p")).toHaveLength(12)
})

test("gives each picture the words it stands for, and hides the written ones from screen readers", () => {
  const after = read(addInk(note.html, styles))
  expect([...after.querySelectorAll("img")].map(img => [img.getAttribute("src"), img.alt])).toEqual(
    [
      ["last-year", "Well, that was last year."],
      ["question", "how much of each of us would end up in the result?"],
      // One picture carries the whole sentence: a screen reader hears it once.
      ["question-a", "how much of each of us would end up in the result?"],
      ["question-b", ""],
      ["reporting", "But that would be selective reporting."],
      ["reporting-a", "But that would be selective reporting."],
      ["reporting-b", ""],
    ].map(([name, alt]) => [`/assets/notes/a-sample-size-of-one/${name}.png`, alt]),
  )
  expect([...after.querySelectorAll('[aria-hidden="true"]')].map(element => element.textContent)).toEqual([
    "Well, that was last year.",
    "how much of each of us would end up in the result?",
    "But that would be selective reporting.",
  ])
})

test.each(["If another developer", "Did it really", "that was last year", "how much", "selective reporting"])(
  "stops the build when the words of a picture change (%s)",
  phrase => {
    expect(() => addInk(note.html.replace(phrase, "something else"), styles)).toThrow(/once, found it 0 times/)
  },
)

test("marks the question itself, wherever it comes", () => {
  const after = read(addInk(`<p>A new opening.</p>\n${note.html}`, styles))
  expect(after.querySelector("p.asked")?.textContent).toMatch(/^If another developer/)
})

test("stops the build when the title no longer matches the heading on the page", () => {
  expect(() => PrologueArticle({ note: { ...note, title: "Another title" } })).toThrow(/title/)
})

test("stops the build when the question is split into two paragraphs", () => {
  const split = note.html.replace("own setup, ", "own setup,</p>\n<p>")
  expect(split).not.toBe(note.html)
  expect(() => addInk(split, styles)).toThrow(/once, found it 0 times/)
})
