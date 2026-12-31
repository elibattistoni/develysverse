import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { inMenu, landingNotes, noteDate, noteKindsLine, notesCount, PROLOGUE_SLUG, type Note } from "../data/notes"
import { parseNote } from "../notes"

const source = (changes: Record<string, string | null> = {}, text = "Some text.") => {
  const fields = {
    title: "A title: with a colon",
    kind: "thought",
    date: "2027-02-11",
    summary: "A summary.",
    ...changes,
  }
  const lines = Object.entries(fields).filter(([, value]) => value !== null)
  return `---\n${lines.map(([name, value]) => `${name}: ${value}`).join("\n")}\n---\n\n${text}\n`
}

describe("a note file", () => {
  test("becomes a note", () => {
    expect(parseNote("my-first-note.md", source())).toEqual({
      slug: "my-first-note",
      title: "A title: with a colon",
      kind: "thought",
      date: "2027-02-11",
      summary: "A summary.",
      minutes: 1,
      html: "<p>Some text.</p>\n",
    })
  })

  test("may have Windows line ends and a kind with a capital", () => {
    expect(parseNote("a.md", `\uFEFF${source({ kind: "Blooper" }).replaceAll("\n", "\r\n")}`).kind).toBe("blooper")
  })

  test("has a reading time of 200 words a minute", () => {
    expect(parseNote("a.md", source({}, "word ".repeat(1400))).minutes).toBe(7)
  })

  test.each([
    ["My Note.md", source(), "file name"],
    ["a.md", "Just text", "between two lines of ---"],
    ["a.md", source({ title: null }), '"title" is missing'],
    ["a.md", source({ summary: "" }), '"summary" is missing'],
    ["a.md", source({ kind: "idea" }), '"kind" must be thought, experiment, blooper, not "idea"'],
    ["a.md", source({ kind: "constructor" }), '"kind" must be'],
    ["a.md", source({ date: "11 Feb 2027" }), '"date" must be a real day'],
    ["a.md", source({ date: "2027-02-30" }), '"date" must be a real day'],
    ["a.md", source({ tags: "ai" }), `"tags: ai" isn't one of the lines`],
    ["a.md", source({}, ""), "no text"],
    ["a.md", source({}, "![A picture](/a.png)"), "no design for images"],
  ])("with a mistake says what to fix (%s)", (file, text, message) => {
    expect(() => parseNote(file, text)).toThrow(message)
    expect(() => parseNote(file, text)).toThrow(`${file}: `)
  })
})

describe("getNotes", () => {
  const start = process.cwd()
  const env = process.env as Record<string, string | undefined>
  let folder: string

  beforeEach(() => {
    folder = mkdtempSync(path.join(tmpdir(), "notes-"))
    for (const name of ["notes", "sample-notes"]) mkdirSync(path.join(folder, "content", name), { recursive: true })
    for (const day of [1, 2, 3])
      writeFileSync(path.join(folder, `content/sample-notes/sample-${day}.md`), source({ date: `2026-01-0${day}` }))
    process.chdir(folder)
  })
  afterEach(() => {
    process.chdir(start)
    rmSync(folder, { recursive: true })
    env.NODE_ENV = "test"
    delete env.NOTES_SAMPLES
  })

  const addNote = (name: string, date: string) =>
    writeFileSync(path.join(folder, `content/notes/${name}.md`), source({ date }))
  function slugs(mode: string, samples?: string) {
    env.NODE_ENV = mode
    if (samples !== undefined) env.NOTES_SAMPLES = samples
    let result: string[] = []
    // The folders are read from the current directory when the module loads.
    jest.isolateModules(() => {
      const { getNotes } = jest.requireActual<typeof import("../notes")>("../notes")
      result = getNotes().map(note => note.slug)
    })
    return result
  }

  test("sorts the real notes, newest first", () => {
    addNote("old", "2027-01-05")
    addNote("new", "2027-03-01")
    addNote("middle", "2027-02-01")
    expect(slugs("production")).toEqual(["new", "middle", "old"])
  })

  test("never shows samples in a build, whatever NOTES_SAMPLES says", () => {
    expect(slugs("production")).toEqual([])
    expect(slugs("production", "3")).toEqual([])
    expect(slugs("test", "3")).toEqual([])
  })

  test("shows the samples while developing, until there is a real note", () => {
    expect(slugs("development")).toEqual(["sample-3", "sample-2", "sample-1"])
    addNote("real", "2027-01-01")
    expect(slugs("development")).toEqual(["real"])
    expect(slugs("development", "1")).toEqual(["real", "sample-1"])
    expect(slugs("development", "0")).toEqual(["real"])
  })

  test("works without the folders", () => {
    rmSync(path.join(folder, "content"), { recursive: true })
    expect(existsSync("content")).toBe(false)
    expect(slugs("development")).toEqual([])
  })
})

test("the lines about the notes follow the data", () => {
  const note = (kind: Note["kind"]) => ({ kind }) as Note
  expect(notesCount([note("thought")])).toBe("1 note")
  expect(notesCount([note("thought"), note("thought")])).toBe("2 notes")
  expect(noteKindsLine([note("blooper"), note("thought"), note("blooper")])).toBe("Thoughts · Bloopers")
  expect([0, 1, 2, 3, 4].map(count => inMenu(Array(count).fill(note("thought"))))).toEqual([
    false,
    false,
    false,
    true,
    true,
  ])
  expect(noteDate("2027-02-11")).toBe("11 Feb 2027")
  expect(noteDate("2026-09-01")).toBe("1 Sep 2026")
})

test("the landing page leads to the prologue and lists every other note once", () => {
  const [prologue, second, third] = [PROLOGUE_SLUG, "second", "third"].map(slug => ({ slug }) as Note)
  expect(landingNotes([])).toEqual({ list: [] })
  expect(landingNotes([prologue])).toEqual({ list: [prologue] })
  expect(landingNotes([second, prologue])).toEqual({ start: prologue, list: [second] })
  expect(landingNotes([third, second, prologue])).toEqual({ start: prologue, list: [third, second] })
  // Found by its address, not by its place: also when it isn't the oldest.
  expect(landingNotes([prologue, second])).toEqual({ start: prologue, list: [second] })
  expect(landingNotes([third, second])).toEqual({ list: [third, second] })
})
