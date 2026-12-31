import { assetUrl } from "@/lib/assets"
import { NOTE_KINDS, noteDate, notePath, PROLOGUE_SLUG, type Note } from "@/lib/data/notes"
import styles from "./NotesLog.module.css"

const minutes = (note: Note) => `${note.minutes} min read`

/** The landing page's list: the newest note large, the earlier ones as rows. */
export default function NotesLog({ notes }: { notes: readonly Note[] }) {
  const [latest, ...earlier] = notes
  return (
    <div className={styles.log}>
      <article className={styles.lead}>
        <div className={styles.leadBody}>
          <p className={styles.meta}>
            <span>{latest.slug === PROLOGUE_SLUG ? "Start here" : "Latest note"}</span>
            {/* The disc shows the kind; this one is for screen readers. */}
            <span className={styles.spoken}>{NOTE_KINDS[latest.kind].name}</span>
            <time dateTime={latest.date}>{noteDate(latest.date)}</time>
            <span>{minutes(latest)}</span>
          </p>
          <h2 className={styles.leadTitle}>
            <a href={assetUrl(notePath(latest))}>{latest.title}</a>
          </h2>
          <p className={styles.leadSummary}>{latest.summary}</p>
          <a className={styles.read} href={assetUrl(notePath(latest))} aria-label={`Read the note: ${latest.title}`}>
            Read the note <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className={styles.disc} aria-hidden="true">
          {latest.kind}
        </div>
      </article>
      {earlier.length > 0 && (
        <>
          <h2 className={styles.earlier}>Earlier notes</h2>
          {earlier.map(note => (
            <article key={note.slug} className={styles.row}>
              <p className={styles.when}>
                <time dateTime={note.date}>{noteDate(note.date)}</time>
                <span>{minutes(note)}</span>
              </p>
              <div className={styles.rowBody}>
                <p className={note.kind === "blooper" ? `${styles.kind} ${styles.blooper}` : styles.kind}>
                  {note.kind}
                </p>
                <h3 className={styles.rowTitle}>
                  <a href={assetUrl(notePath(note))}>{note.title}</a>
                </h3>
                <p className={styles.rowSummary}>{note.summary}</p>
              </div>
            </article>
          ))}
        </>
      )}
    </div>
  )
}
