import { CHAPTERS, JOURNEY_HEADING } from "@/lib/data/chapters"
import { consecutiveSpans, startYear, yearNow } from "@/lib/timeline"
import JourneyTabs from "./JourneyTabs"
import styles from "./TimelineSection.module.css"

export default function TimelineSection({ className }: { className: string }) {
  // Computed when the static site is built: "now" on the track is the end of the build's month.
  const spans = consecutiveSpans(
    CHAPTERS.map(chapter => startYear(chapter.year)),
    yearNow(),
  )
  return (
    <section id="journey" className={`${className} ${styles.section}`} aria-labelledby="journey-h">
      <h2 id="journey-h" className={styles.heading}>
        {JOURNEY_HEADING}
      </h2>
      <JourneyTabs chapters={CHAPTERS} spans={spans} />
    </section>
  )
}
