import type { Metadata } from "next"
import { notFound } from "next/navigation"
import PageFrame from "@/components/frame/PageFrame"
import NoteArticle from "@/components/notes/NoteArticle"
import NotesName from "@/components/notes/NotesName"
import { assetUrl } from "@/lib/assets"
import { notePath, NOTES } from "@/lib/data/notes"
import { getNotes } from "@/lib/notes"
import { OG_IMAGE } from "@/lib/site"

// The file's ending makes it a page only when there is a note, unlike /notes/ itself: see next.config.mjs.
interface NotePageProps {
  params: Promise<{ slug: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return getNotes().map(({ slug }) => ({ slug }))
}

async function findNote(params: NotePageProps["params"]) {
  const { slug } = await params
  const notes = getNotes()
  const index = notes.findIndex(note => note.slug === slug)
  if (index < 0) notFound()
  return { note: notes[index], earlier: notes.at(index + 1) }
}

export async function generateMetadata({ params }: NotePageProps): Promise<Metadata> {
  const { note } = await findNote(params)
  const title = `${note.title} — Elisa Battistoni`
  const url = notePath(note)
  return {
    title,
    description: note.summary,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: note.summary,
      url,
      siteName: "develysverse",
      type: "article",
      publishedTime: note.date,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description: note.summary, images: [OG_IMAGE.url] },
  }
}

export default async function NotePage({ params }: NotePageProps) {
  return (
    // The note's own links at its end lead back too.
    <PageFrame current="notes" back={{ href: assetUrl(NOTES.path), label: <NotesName plain /> }} backAtEnd={false}>
      <NoteArticle {...await findNote(params)} />
    </PageFrame>
  )
}
