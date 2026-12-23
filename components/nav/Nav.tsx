import { assetUrl } from "@/lib/assets"
import styles from "./Nav.module.css"

const NAV_ITEMS = [
  { label: "Work", id: "projects" },
  { label: "Expertise", id: "expertise" },
  { label: "Journey", id: "journey" },
  { label: "Contact", id: "contact" },
] as const

interface NavProps {
  /**
   * The copy drawn inside the hero lens: same layout, but no landmark and no links, so the
   * page keeps one header and one navigation.
   */
  decorative?: boolean
  /** On any page but the homepage: the links open the homepage and its sections. */
  subpage?: boolean
}

export default function Nav({ decorative = false, subpage = false }: NavProps) {
  if (decorative) {
    return (
      <div className={`${styles.wrap} site-container`}>
        <div className={styles.nav}>
          <span className={styles.brand}>
            develysverse<span className={styles.period}>.</span>
          </span>
          <div className={styles.links}>
            {NAV_ITEMS.map(({ label, id }) => (
              <span key={id} className={styles.link}>
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    )
  }
  return (
    // id="top": "Back to top" and the wordmark land here, so the header is in view (not the hero below it).
    <header id="top" className={`${styles.wrap} site-container`}>
      <nav className={styles.nav} aria-label="Main navigation">
        <a className={styles.brand} href={subpage ? assetUrl("/") : "#top"} aria-label="develysverse home">
          develysverse<span className={styles.period}>.</span>
        </a>
        <div className={styles.links}>
          {NAV_ITEMS.map(({ label, id }) => (
            <a key={id} className={styles.link} href={subpage ? assetUrl(`/#${id}`) : `#${id}`}>
              {label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  )
}
