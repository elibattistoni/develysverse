import type { Metadata } from "next"
import PageFrame from "@/components/frame/PageFrame"
import PageTitle from "@/components/frame/PageTitle"
import NotesLog from "@/components/notes/NotesLog"
import NotesName from "@/components/notes/NotesName"
import { assetUrl } from "@/lib/assets"
import { landingNotes, noteKindsLine, notePath, NOTES, notesCount } from "@/lib/data/notes"
import { getNotes } from "@/lib/notes"
import { COMING_SOON, OG_IMAGE, UNLISTED } from "@/lib/site"

const TITLE = `${NOTES.name} — Elisa Battistoni`

const metadata: Metadata = {
  title: TITLE,
  description: NOTES.intro,
  alternates: { canonical: NOTES.path },
  openGraph: {
    title: TITLE,
    description: NOTES.intro,
    url: NOTES.path,
    siteName: "develysverse",
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: NOTES.intro, images: [OG_IMAGE.url] },
}

/** Until the first note, search engines are asked not to list the page. */
export function generateMetadata(): Metadata {
  return getNotes().length > 0 ? metadata : { ...metadata, robots: UNLISTED }
}

export default function NotesPage() {
  const notes = getNotes()
  const { start, list } = landingNotes(notes)
  return (
    <PageFrame current="notes" back={{ href: assetUrl("/#projects"), label: "Selected work" }}>
      <PageTitle
        eyebrow={NOTES.eyebrow}
        title={<NotesName />}
        intro={NOTES.intro}
        start={start && { href: assetUrl(notePath(start)), title: start.title }}
        count={notes.length > 0 ? notesCount(notes) : COMING_SOON}
        kinds={noteKindsLine(notes)}
      />
      {notes.length > 0 && <NotesLog notes={list} />}
    </PageFrame>
  )
}
