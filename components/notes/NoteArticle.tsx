import { assetUrl } from "@/lib/assets"
import { NOTE_KINDS, NOTES, noteDate, notePath, type Note } from "@/lib/data/notes"
import NotesName from "./NotesName"
import PrologueArticle, { PROLOGUE_SLUG } from "./prologue/PrologueArticle"
import styles from "./NoteArticle.module.css"

interface NoteArticleProps {
  note: Note
  /** The note before this one in time; the first note has none. */
  earlier?: Note
}

export default function NoteArticle({ note, earlier }: NoteArticleProps) {
  if (note.slug === PROLOGUE_SLUG) return <PrologueArticle note={note} />
  return (
    <article className={styles.article}>
      <div className={styles.rail}>
        <div className={styles.disc} aria-hidden="true">
          {note.kind}
        </div>
        <p className={styles.meta}>
          <span>{NOTE_KINDS[note.kind].name}</span>
          <time dateTime={note.date}>{noteDate(note.date)}</time>
          <span>{note.minutes} min read</span>
        </p>
      </div>
      <div>
        <h1 className={styles.title}>{note.title}</h1>
        <p className={styles.summary}>{note.summary}</p>
        {/* nosemgrep: typescript.react.security.audit.react-dangerouslysetinnerhtml.react-dangerouslysetinnerhtml -- Built from the note's own file by lib/markdown.ts, which shows any HTML in it as plain text. */}
        <div className={styles.text} dangerouslySetInnerHTML={{ __html: note.html }} />
        <nav className={styles.more} aria-label="More notes">
          {earlier && (
            <a href={assetUrl(notePath(earlier))}>
              <span>
                <span aria-hidden="true">←</span> Earlier note
              </span>
              <b>{earlier.title}</b>
            </a>
          )}
          <a className={styles.all} href={assetUrl(NOTES.path)}>
            <span>
              All notes <span aria-hidden="true">→</span>
            </span>
            <b>
              <NotesName />
            </b>
          </a>
        </nav>
      </div>
    </article>
  )
}
