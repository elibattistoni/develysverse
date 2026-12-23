import type { ReactNode } from "react"
import styles from "./PageFrame.module.css"

interface PageTitleProps {
  eyebrow: string
  title: ReactNode
  intro: string
  /** The count line: how many entries on the left, their kinds on the right. */
  count: string
  kinds: string
}

/** The title block of a landing page inside PageFrame. */
export default function PageTitle({ eyebrow, title, intro, count, kinds }: PageTitleProps) {
  return (
    <>
      <div className={styles.head}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.intro}>{intro}</p>
      </div>
      <p className={styles.count}>
        <span>{count}</span> <span>{kinds}</span>
      </p>
    </>
  )
}
