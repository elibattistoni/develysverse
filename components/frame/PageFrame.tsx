import type { ReactNode } from "react"
import Footer from "@/components/contact/Footer"
import Nav from "@/components/nav/Nav"
import SkipLink from "@/components/nav/SkipLink"
import styles from "./PageFrame.module.css"

interface PageFrameProps {
  /** The way back, shown above the title and again after the content. */
  back: { href: string; label: ReactNode }
  /** False when the content ends with its own way back. */
  backAtEnd?: boolean
  /** The header link to mark as the current page. */
  current?: "notes"
  children: ReactNode
}

/** The frame of every page but the homepage: header, way back, content and footer. */
export default function PageFrame({ back, backAtEnd = true, current, children }: PageFrameProps) {
  return (
    <div className={styles.page}>
      <SkipLink />
      <Nav subpage current={current} />
      <main id="main" tabIndex={-1} className="site-container">
        <p className={styles.back}>
          <a href={back.href}>
            <span aria-hidden="true">←</span> {back.label}
          </a>
        </p>
        {children}
        {backAtEnd && (
          <p className={`${styles.back} ${styles.end}`}>
            <a href={back.href}>
              <span aria-hidden="true">←</span> Back to {back.label}
            </a>
          </p>
        )}
      </main>
      <Footer />
    </div>
  )
}
