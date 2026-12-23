import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { NOTE_KINDS, type Note, type NoteKind } from "./data/notes"
import { renderMarkdown } from "./markdown"

// Read at build time only (and on each request in development). How to write a note: content/README.md.
const NOTES_FOLDER = path.join(process.cwd(), "content", "notes")
const SAMPLES_FOLDER = path.join(process.cwd(), "content", "sample-notes")

const FIELDS = ["title", "kind", "date", "summary"] as const
const WORDS_PER_MINUTE = 200

/** Turns one file into a note; an error names the file and what to fix. */
export function parseNote(file: string, source: string): Note {
  const fail = (problem: string): never => {
    throw new Error(`${file}: ${problem}`)
  }
  const slug = file.replace(/\.md$/, "")
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
    fail("the file name becomes the web address: use only small letters, numbers and single hyphens")
  const parts = /^\s*---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n"))
  if (!parts) return fail("start with a block of title, kind, date and summary between two lines of ---")

  const fields = new Map<string, string>()
  for (const line of parts[1].split("\n").filter(line => line.trim())) {
    const [, name, value] = /^\s*(\w+)\s*:\s*(.*?)\s*$/.exec(line) ?? []
    if (!FIELDS.some(field => field === name)) fail(`"${line.trim()}" isn't one of the lines ${FIELDS.join(", ")}`)
    if (fields.has(name)) fail(`"${name}" is there twice`)
    fields.set(name, value)
  }
  for (const field of FIELDS) if (!fields.get(field)) fail(`"${field}" is missing`)

  const kind = fields.get("kind")!.toLowerCase()
  if (!Object.hasOwn(NOTE_KINDS, kind)) fail(`"kind" must be ${Object.keys(NOTE_KINDS).join(", ")}, not "${kind}"`)
  const date = fields.get("date")!
  // Written back from a real date, so 2027-02-30 fails too.
  const day = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== date)
    fail(`"date" must be a real day written as YYYY-MM-DD, not "${date}"`)
  const text = parts[2].trim()
  if (!text) fail("the note has no text yet")

  let html = ""
  try {
    html = renderMarkdown(text)
  } catch (error) {
    fail((error as Error).message)
  }
  return {
    slug,
    title: fields.get("title")!,
    kind: kind as NoteKind,
    date,
    summary: fields.get("summary")!,
    minutes: Math.max(1, Math.round(text.split(/\s+/).length / WORDS_PER_MINUTE)),
    html,
  }
}

function readFolder(folder: string) {
  if (!existsSync(folder)) return []
  return readdirSync(folder)
    .filter(file => file.endsWith(".md"))
    .sort()
    .map(file => parseNote(file, readFileSync(path.join(folder, file), "utf8")))
}

/**
 * The placeholder notes, only while developing (npm run dev), never in a build or a test: all three
 * until there is a real note, then none. NOTES_SAMPLES sets another number.
 */
function readSamples(realNotes: number) {
  if (process.env.NODE_ENV !== "development") return []
  return readFolder(SAMPLES_FOLDER).slice(0, Number(process.env.NOTES_SAMPLES ?? (realNotes ? 0 : 3)))
}

/** Every note, newest first; on the same day, by file name. */
export function getNotes(): Note[] {
  const notes = readFolder(NOTES_FOLDER)
  return [...notes, ...readSamples(notes.length)].sort((a, b) => b.date.localeCompare(a.date))
}
