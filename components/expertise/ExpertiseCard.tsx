"use client"

import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import { fieldSpan, yearsLabel, type Expertise } from "@/lib/data/expertise"
import { TRACK_START } from "@/lib/timeline"
import { useHydrated } from "@/hooks/useHydrated"
import styles from "./ExpertiseSection.module.css"

/**
 * A Lens expertise card. The round button opens the red back as a circle growing from the
 * button. Focus stays on the button, which sits between the two faces in the page order, so
 * the next Tab goes into the back. The hidden face is inert. Escape closes the back from inside.
 * Without JavaScript there is no button and the back is shown below the front.
 */
export default function ExpertiseCard({ expertise, trackEnd }: { expertise: Expertise; trackEnd: number }) {
  const enhanced = useHydrated()
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const backRef = useRef<HTMLDivElement>(null)

  // Runs once, while the page still shows the static layout. If keyboard focus already reached a
  // link in the back (the script loaded late), the card starts open instead of making that link
  // inert, so the focus isn't lost.
  useLayoutEffect(() => {
    if (backRef.current?.contains(document.activeElement)) setOpen(true)
  }, [])

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !open) return
    event.preventDefault()
    setOpen(false)
    // The back becomes inert: give focus back to the button instead of losing it.
    toggleRef.current?.focus()
  }

  const { id, title, years } = expertise
  const segment = fieldSpan(years, trackEnd)
  const titleId = `${id}-expertise-title`
  const backId = `${id}-expertise-back`
  return (
    <article
      className={styles.card}
      aria-labelledby={titleId}
      data-primary={expertise.primary ? "" : undefined}
      data-enhanced={enhanced ? "" : undefined}
      data-open={open ? "" : undefined}
      onKeyDown={onKeyDown}
    >
      <div className={styles.front} inert={enhanced && open}>
        <p className={styles.label}>{expertise.label}</p>
        <h3 id={titleId} className={styles.title}>
          {title}
        </h3>
        <p className={styles.essentials}>{expertise.essentials}</p>
        <div className={styles.timeline}>
          <div
            className={styles.track}
            aria-hidden="true"
            style={{ "--left": `${segment.left}%`, "--width": `${segment.width}%` } as CSSProperties}
          >
            <span />
          </div>
          <p className={styles.trackLabels}>
            <span aria-hidden="true">{TRACK_START}</span>
            <span className={styles.years}>{yearsLabel(years)}</span>
            <span aria-hidden="true">now</span>
          </p>
        </div>
      </div>
      <button
        ref={toggleRef}
        type="button"
        className={styles.toggle}
        aria-label={`Details: ${title}`}
        aria-expanded={open}
        aria-controls={backId}
        hidden={!enhanced}
        onClick={() => setOpen(current => !current)}
      >
        <span aria-hidden="true">{open ? "×" : "+"}</span>
      </button>
      <div
        ref={backRef}
        id={backId}
        className={styles.back}
        role="group"
        aria-label={`${title} details`}
        inert={enhanced && !open}
        data-dense={expertise.proof.dense ? "" : undefined}
      >
        <p className={styles.backLabel}>
          {title}
          <br />
          {[expertise.degree, yearsLabel(years)].filter(Boolean).join(" · ")}
        </p>
        <p className={styles.description}>
          {expertise.backDescription.map((part, index) =>
            typeof part === "string" ? part : <strong key={index}>{part.strong}</strong>,
          )}
        </p>
        <div className={styles.proof}>
          <p className={styles.proofHeading}>{expertise.proof.heading}</p>
          <ul className={styles.proofList}>
            {expertise.proof.items.map(item => (
              <li key={item.label}>
                {!item.href ? (
                  item.label
                ) : item.href.startsWith("#") ? (
                  <a href={item.href}>
                    {item.label} <span aria-hidden="true">↑</span>
                  </a>
                ) : (
                  <a href={item.href} target="_blank" rel="noopener noreferrer">
                    {item.label} <span aria-hidden="true">↗</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  )
}
