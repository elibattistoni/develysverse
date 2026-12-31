import { assetUrl } from "@/lib/assets"
import { NOTE_KINDS, NOTES, noteDate, notePath, type Note } from "@/lib/data/notes"
import InkFallback from "../InkFallback"
import NotesName from "../NotesName"
import { addDesign, WRITING_CODE_SLUG } from "./design"
import styles from "./WritingCodeArticle.module.css"

/** The heading, on the two lines of the design. */
const TITLE_LINES = ["Writing code", "I’m not writing"]

/** The second note, with its own design (docs/implementation/design-amendments.md, 31 December 2026). */
export default function WritingCodeArticle({ note, earlier }: { note: Note; earlier?: Note }) {
  if (note.title !== TITLE_LINES.join(" "))
    throw new Error(`${WRITING_CODE_SLUG}.md: the title must be "${TITLE_LINES.join(" ")}", as the page's heading`)
  return (
    <>
      <article className={styles.article}>
        <InkFallback />
        <p className={styles.meta}>
          <a href={assetUrl("/")}>Elisa Battistoni</a>
          <span>{NOTE_KINDS[note.kind].name}</span>
          <time dateTime={note.date}>{noteDate(note.date)}</time>
          <span>{note.minutes} min read</span>
        </p>
        <div className={styles.column}>
          <div className={styles.headline}>
            <h1>
              <span>{TITLE_LINES[0]}</span> <span>{TITLE_LINES[1]}</span>
            </h1>
          </div>
          <p className={styles.deck}>{note.summary}</p>
          {/* nosemgrep: typescript.react.security.audit.react-dangerouslysetinnerhtml.react-dangerouslysetinnerhtml -- The note's HTML from lib/markdown.ts (its own HTML shown as text), plus the constant markup of design.ts. */}
          <div className={styles.text} dangerouslySetInnerHTML={{ __html: addDesign(note.html, styles) }} />
        </div>
      </article>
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
    </>
  )
}
