import styles from "./Door.module.css"

interface DoorProps {
  label: string
  title: string
  href: string
  description: string
  /** The last line, e.g. how many projects the page holds. */
  note: string
  /** The two lines on the red disc; decorative. */
  disc: readonly [string, string]
}

/** A door at the end of Selected work: it opens another page of the site, in the same tab. */
export default function Door({ label, title, href, description, note, disc }: DoorProps) {
  return (
    <div className={styles.door}>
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
