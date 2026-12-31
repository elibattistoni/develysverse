/** The kinds of note, in the order of the count line, with the plural used there. */
export const NOTE_KINDS = {
  thought: { name: "Thought", plural: "Thoughts" },
  experiment: { name: "Experiment", plural: "Experiments" },
  blooper: { name: "Blooper", plural: "Bloopers" },
} as const

export type NoteKind = keyof typeof NOTE_KINDS

export interface Note {
  /** The file name without ".md": the page is /notes/<slug>/. */
  slug: string
  title: string
  kind: NoteKind
  /** YYYY-MM-DD */
  date: string
  /** One or two sentences: under the title on both pages, and the page's description. */
  summary: string
  minutes: number
  /** The text, already turned into HTML. */
  html: string
}

export const NOTES = {
  /** As written wherever the name shows, browser tab included; in the pages, NotesName draws it. The ɪ is U+026A. */
  name: "/aɪ/, me and AI",
  /** As screen readers say it: "/aɪ/" is the sound of both "I" and "AI". */
  spokenName: "I, me and AI",
  path: "/notes/",
  eyebrow: "Elisa Battistoni · Notes on AI-assisted coding",
  intro: "An ongoing investigation into whether I’m making my work easier or just building more tools.",
  /** The door on the homepage, at the end of Selected work. */
  door: { label: "Notes on AI-assisted coding" },
} as const

export const notePath = (note: Pick<Note, "slug">) => `${NOTES.path}${note.slug}/`

/** The note that opens the series: the landing page always leads to it, and it has a design of its own. */
export const PROLOGUE_SLUG = "a-sample-size-of-one"

/**
 * What the landing page shows: the prologue as its "Start here" link and the other notes in the list. On
 * its own the prologue is the list. Only for display: counts, door, menu and sitemap use every note.
 */
export function landingNotes(notes: readonly Note[]): { start?: Note; list: readonly Note[] } {
  const start = notes.find(note => note.slug === PROLOGUE_SLUG)
  if (!start || notes.length === 1) return { list: notes }
  return { start, list: notes.filter(note => note !== start) }
}

/** "Notes" joins the header menu from the third note. */
export const inMenu = (notes: readonly Note[]) => notes.length >= 3

/** "3 notes" */
export const notesCount = (notes: readonly Note[]) => `${notes.length} ${notes.length === 1 ? "note" : "notes"}`

/** The kinds present, each once: "Thoughts · Bloopers". */
export function noteKindsLine(notes: readonly Note[]) {
  return Object.entries(NOTE_KINDS)
    .filter(([kind]) => notes.some(note => note.kind === kind))
    .map(([, { plural }]) => plural)
    .join(" · ")
}

/** "2027-02-11" as "11 Feb 2027". */
export function noteDate(date: string) {
  const [year, month, day] = date.split("-").map(Number)
  const name = new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" })
  return `${day} ${name} ${year}`
}
