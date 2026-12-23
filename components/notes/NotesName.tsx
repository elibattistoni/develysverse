import { NOTES } from "@/lib/data/notes"
import styles from "./NotesName.module.css"

/**
 * The name of the notes: "/aɪ/, me and AI" on screen, "I, me and AI" for screen readers, which get it
 * in one piece (a hidden "I" alone would read as "I , me and AI"). In titles "/aɪ/" is small and red;
 * plain is for small text, where it looks like the words around it.
 */
export default function NotesName({ plain = false }: { plain?: boolean }) {
  const [sound, rest] = NOTES.name.split(/(?=,)/)
  return (
    <>
      <span className={styles.spoken}>{NOTES.spokenName}</span>
      <span aria-hidden="true">
        {plain ? sound : <span className={styles.sound}>{sound}</span>}
        {rest}
      </span>
    </>
  )
}
