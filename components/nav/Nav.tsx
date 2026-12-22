import { assetUrl } from "@/lib/assets"
import { inMenu, NOTES } from "@/lib/data/notes"
import { getNotes } from "@/lib/notes"
import styles from "./Nav.module.css"

const NOTES_LINK = { label: "Notes", id: "notes" } as const

/** Sections of the homepage, and the notes page once there are enough notes. */
const navItems = () =>
  [
    { label: "Work", id: "projects" },
    { label: "Expertise", id: "expertise" },
    { label: "Journey", id: "journey" },
    ...(inMenu(getNotes()) ? [NOTES_LINK] : []),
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
  /** The link to mark as the current page, on that page and the ones under it. */
  current?: "notes"
}

export default function Nav({ decorative = false, subpage = false, current }: NavProps) {
  const items = navItems()
  const target = (id: string) => {
    if (id === NOTES_LINK.id) return assetUrl(NOTES.path)
    return subpage ? assetUrl(`/#${id}`) : `#${id}`
  }
  if (decorative) {
    return (
      <div className={`${styles.wrap} site-container`}>
        <div className={styles.nav}>
          <span className={styles.brand}>
            develysverse<span className={styles.period}>.</span>
          </span>
          <div className={styles.links}>
            {items.map(({ label, id }) => (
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
          {items.map(({ label, id }) => (
            <a key={id} className={styles.link} href={target(id)} aria-current={id === current ? "page" : undefined}>
              {label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  )
}
