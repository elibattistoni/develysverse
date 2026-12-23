import type { ReactNode } from "react"
import styles from "./Door.module.css"

interface DoorProps {
  label: string
  title: ReactNode
  href: string
  description: string
  /** The last line, e.g. how many projects the page holds. */
  note: string
  /** The two lines on the red disc; decorative. */
  disc: readonly [string, string]
  /** One of two doors that share a row: smaller title, disc and padding. */
  paired?: boolean
}

/** A door at the end of Selected work: it opens another page of the site, in the same tab. */
export default function Door({ label, title, href, description, note, disc, paired = false }: DoorProps) {
  return (
    <div className={paired ? `${styles.door} ${styles.paired}` : styles.door}>
      <div className={styles.body}>
        <p className={styles.label}>{label}</p>
        <h3 className={styles.title}>
          {/* Its ::after covers the whole door. */}
          <a href={href}>{title}</a>
        </h3>
        <p className={styles.description}>{description}</p>
        <p className={styles.note}>{note}</p>
      </div>
      <div className={styles.disc} aria-hidden="true">
        {disc[0]}
        <br />
        {disc[1]}
      </div>
    </div>
  )
}
