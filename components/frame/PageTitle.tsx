import type { ReactNode } from "react"
import styles from "./PageFrame.module.css"

interface PageTitleProps {
  eyebrow: string
  title: ReactNode
  intro: string
  /** The entry to begin with, linked under the intro. */
  start?: { href: string; title: string }
  /** The count line: how many entries on the left, their kinds on the right. */
  count: string
  kinds: string
}

/** The title block of a landing page inside PageFrame. */
export default function PageTitle({ eyebrow, title, intro, start, count, kinds }: PageTitleProps) {
  return (
    <>
      <div className={styles.head}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.intro}>{intro}</p>
      </div>
      {start && (
        <a className={styles.start} href={start.href}>
          <span>Start here</span> <b>{start.title}</b> <span aria-hidden="true">→</span>
        </a>
      )}
      <p className={styles.count}>
        <span>{count}</span> <span>{kinds}</span>
      </p>
    </>
  )
}
