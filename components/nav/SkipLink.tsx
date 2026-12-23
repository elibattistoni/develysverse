import styles from "./SkipLink.module.css"

/** The first link of every page; the page's main element has id="main" and tabIndex={-1}. */
export default function SkipLink() {
  return (
    <a className={styles.skipLink} href="#main">
      Skip to content
    </a>
  )
}
