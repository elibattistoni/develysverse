import type { Metadata } from "next"
import PageFrame from "@/components/frame/PageFrame"
import PageTitle from "@/components/frame/PageTitle"
import NotesLog from "@/components/notes/NotesLog"
import NotesName from "@/components/notes/NotesName"
import { assetUrl } from "@/lib/assets"
import { noteKindsLine, NOTES, notesCount } from "@/lib/data/notes"
import { getNotes } from "@/lib/notes"
import { OG_IMAGE } from "@/lib/site"

// The file's ending makes it a page only when there is a note: see next.config.mjs.
const TITLE = `${NOTES.name} — Elisa Battistoni`

export const metadata: Metadata = {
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

export default function NotesPage() {
  const notes = getNotes()
  return (
    <PageFrame current="notes" back={{ href: assetUrl("/#projects"), label: "Selected work" }}>
      <PageTitle
        eyebrow={NOTES.eyebrow}
        title={<NotesName />}
        intro={NOTES.intro}
        count={notesCount(notes)}
        kinds={noteKindsLine(notes)}
      />
      <NotesLog notes={notes} />
    </PageFrame>
  )
}
