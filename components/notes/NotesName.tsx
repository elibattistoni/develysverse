import { NOTES } from "@/lib/data/notes"
import styles from "./NotesName.module.css"

/**
 * The name of the notes, "I, me and AI": on screen the "I" is /aɪ/, the sound of both "I" and "AI".
 * Screen readers get the whole name in one piece: a hidden "I" alone would read as "I , me and AI".
 */
export default function NotesName() {
  return (
    <>
      <span className={styles.spoken}>{NOTES.name}</span>
      <span aria-hidden="true">
        <span className={styles.sound}>/aɪ/</span>, me and AI
      </span>
    </>
  )
}
