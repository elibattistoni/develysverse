import type { ReactNode } from "react"
import { COMING_SOON } from "@/lib/site"
import styles from "./Door.module.css"

interface DoorProps {
  /** The subject; an open door adds that it leads to a page of its own. */
  label: string
  title: ReactNode
  /** What the door says and opens. Without it the door is closed: "Coming soon", and nothing to click. */
  open?: {
    href: string
    description: string
    /** The last line, e.g. how many projects the page holds. */
    note: string
    /** The two lines on the red disc; decorative. */
    disc: readonly [string, string]
  }
}

/** One of the two doors at the end of Selected work: it opens another page of the site, in the same tab. */
export default function Door({ label, title, open }: DoorProps) {
  if (!open)
    return (
      <div className={`${styles.door} ${styles.closed}`}>
        <div className={styles.body}>
          <p className={styles.label}>{label}</p>
          <h3 className={styles.title}>{title}</h3>
        </div>
        <p className={styles.disc}>{COMING_SOON}</p>
      </div>
    )
  return (
    <div className={styles.door}>
      <div className={styles.body}>
        <p className={styles.label}>{label} · its own page</p>
        <h3 className={styles.title}>
          {/* Its ::after covers the whole door. */}
          <a href={open.href}>{title}</a>
        </h3>
        <p className={styles.description}>{open.description}</p>
        <p className={styles.note}>{open.note}</p>
      </div>
      <div className={styles.disc} aria-hidden="true">
        {open.disc[0]}
        <br />
        {open.disc[1]}
      </div>
    </div>
  )
}
