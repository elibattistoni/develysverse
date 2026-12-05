import { EXPERTISE, EXPERTISE_HEADING } from "@/lib/data/expertise"
import { yearNow } from "@/lib/timeline"
import ExpertiseCard from "./ExpertiseCard"
import styles from "./ExpertiseSection.module.css"

export default function ExpertiseSection({ className }: { className: string }) {
  // The static export is built ahead of time: "now" on the tracks is the end of the build year.
  // Computed here, on the server, so the cards hydrate with the same value.
  const trackEnd = yearNow()
  return (
    <section id="expertise" className={`${className} ${styles.section}`} aria-labelledby="expertise-h">
      <div className={styles.head}>
        <h2 id="expertise-h" className={styles.heading}>
          {EXPERTISE_HEADING.title[0]}
          <br />
          {EXPERTISE_HEADING.title[1]}
        </h2>
        <p className={styles.hint}>{EXPERTISE_HEADING.hint}</p>
      </div>
      <div className={styles.cards}>
        {EXPERTISE.map(expertise => (
          <ExpertiseCard key={expertise.id} expertise={expertise} trackEnd={trackEnd} />
        ))}
      </div>
    </section>
  )
}
