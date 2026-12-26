import { assetUrl } from "@/lib/assets"
import { NOTE_KINDS, NOTES, noteDate, type Note } from "@/lib/data/notes"
import NotesName from "../NotesName"
import { addInk, picture } from "./ink"
import InkFallback from "./InkFallback"
import styles from "./PrologueArticle.module.css"

/** The one note with its own design (docs/implementation/design-amendments.md, 26 December 2026). */
export const PROLOGUE_SLUG = "a-sample-size-of-one"

/** The heading, on the two lines of the design. */
const TITLE_LINES = ["A sample", "size of one"]

export default function PrologueArticle({ note }: { note: Note }) {
  if (note.title !== TITLE_LINES.join(" "))
    throw new Error(`${PROLOGUE_SLUG}.md: the title must be "${TITLE_LINES.join(" ")}", as the page's heading`)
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
            <span className={styles.mark}>
              <span className={styles.voice} aria-hidden="true">
                n = 1
              </span>
              {/* nosemgrep: typescript.react.security.audit.react-dangerouslysetinnerhtml.react-dangerouslysetinnerhtml -- Constant markup. */}
              <span dangerouslySetInnerHTML={{ __html: picture("n-1", 369, 202, "n = 1", styles.ink) }} />
            </span>
          </div>
          <p className={styles.deck}>{note.summary}</p>
          {/* nosemgrep: typescript.react.security.audit.react-dangerouslysetinnerhtml.react-dangerouslysetinnerhtml -- The note's HTML from lib/markdown.ts (its own HTML shown as text), plus the constant markup of ink.ts. */}
          <div className={styles.text} dangerouslySetInnerHTML={{ __html: addInk(note.html, styles) }} />
        </div>
      </article>
      <nav className={styles.more} aria-label="More">
        <a href={assetUrl("/#projects")}>
          <span>
            My projects <span aria-hidden="true">→</span>
          </span>
          <b>Selected work</b>
        </a>
        <a href={assetUrl(NOTES.path)}>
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
