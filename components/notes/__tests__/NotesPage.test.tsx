import { render, screen, within } from "@testing-library/react"
import NotesPage from "@/app/notes/page"
import { PROLOGUE_SLUG, type Note } from "@/lib/data/notes"
import { getNotes } from "@/lib/notes"

// Relative: the "@/" alias works in imports, not here.
jest.mock("../../../lib/notes", () => ({ getNotes: jest.fn() }))

const note = (slug: string, title: string, date: string): Note => ({
  slug,
  title,
  kind: "thought",
  date,
  summary: `${title}: summary`,
  minutes: 1,
  html: "",
})
const PROLOGUE = note(PROLOGUE_SLUG, "Prologue", "2026-12-26")
const SECOND = note("second", "Second", "2026-12-31")
const THIRD = note("third", "Third", "2027-01-15")

function open(...notes: Note[]) {
  jest.mocked(getNotes).mockReturnValue(notes)
  render(<NotesPage />)
  const main = within(screen.getByRole("main"))
  return {
    main,
    start: main.queryByRole("link", { name: /^Start here/ }),
    titles: main.queryAllByRole("article").map(article => within(article).getByRole("heading").textContent),
  }
}

test("no note: Coming soon, nothing to start with", () => {
  const { main, start, titles } = open()
  expect(main.getByText("Coming soon")).toBeInTheDocument()
  expect(start).toBeNull()
  expect(titles).toEqual([])
})

test("the prologue alone is the large note, once, as Start here", () => {
  const { main, start, titles } = open(PROLOGUE)
  expect(start).toBeNull()
  expect(titles).toEqual(["Prologue"])
  expect(main.getByText("Start here")).toBeInTheDocument()
  expect(main.queryByText("Latest note")).toBeNull()
  expect(main.getByText("1 note")).toBeInTheDocument()
})

test("two notes: a link to the prologue, the other note large, no empty Earlier notes", () => {
  const { main, start, titles } = open(SECOND, PROLOGUE)
  expect(start).toHaveAccessibleName("Start here Prologue")
  expect(start).toHaveAttribute("href", `/notes/${PROLOGUE_SLUG}/`)
  expect(titles).toEqual(["Second"])
  expect(main.getByText("Latest note")).toBeInTheDocument()
  expect(main.queryByText("Earlier notes")).toBeNull()
  expect(main.getAllByText("Prologue")).toHaveLength(1)
  expect(main.getByText("2 notes")).toBeInTheDocument()
})

test("three notes: the prologue isn't listed among the earlier ones, but counts", () => {
  const { main, start, titles } = open(THIRD, SECOND, PROLOGUE)
  expect(start).not.toBeNull()
  expect(titles).toEqual(["Third", "Second"])
  expect(main.getByText("Earlier notes")).toBeInTheDocument()
  expect(main.getByText("3 notes")).toBeInTheDocument()
})

test("without the prologue the notes are listed as they come", () => {
  const { main, start, titles } = open(THIRD, SECOND)
  expect(start).toBeNull()
  expect(titles).toEqual(["Third", "Second"])
  expect(main.queryByText("Start here")).toBeNull()
})
