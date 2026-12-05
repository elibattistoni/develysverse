"use client"

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react"
import type { Chapter } from "@/lib/data/chapters"
import { TRACK_START, type TrackSpan } from "@/lib/timeline"
import styles from "./TimelineSection.module.css"

// Same breakpoint as the CSS: below it the tabs are a horizontal strip above the panel.
const STRIP = "(max-width: 900px)"
const subscribeStrip = (onChange: () => void) => {
  const query = window.matchMedia(STRIP)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}
const isStrip = () => window.matchMedia(STRIP).matches
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

const tabId = (chapter: Chapter) => `journey-tab-${chapter.num}`
const panelId = (chapter: Chapter) => `journey-panel-${chapter.num}`

/** Scrolls the strip sideways, and only the strip, until the tab is fully visible. */
function reveal(tab: HTMLElement) {
  const strip = tab.parentElement
  if (!strip || strip.scrollWidth <= strip.clientWidth) return
  const [outer, inner] = [strip.getBoundingClientRect(), tab.getBoundingClientRect()]
  const offset = inner.left < outer.left ? inner.left - outer.left : Math.max(inner.right - outer.right, 0)
  if (offset !== 0) strip.scrollBy({ left: offset, behavior: prefersReducedMotion() ? "auto" : "smooth" })
}

/**
 * The Journey chapters as tabs (WAI-ARIA tabs pattern, selection follows focus): the selected
 * chapter is shown in full next to the list. The server renders the same state, so hydration
 * changes nothing; without JavaScript the CSS hides the tabs and shows every chapter.
 */
export default function JourneyTabs({
  chapters,
  spans,
}: {
  chapters: readonly Chapter[]
  /** Each chapter's segment on the 2010 → now track, in the same order. */
  spans: readonly TrackSpan[]
}) {
  const [selected, setSelected] = useState(() =>
    Math.max(
      chapters.findIndex(chapter => chapter.current),
      0,
    ),
  )
  const strip = useSyncExternalStore(subscribeStrip, isStrip, () => false)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const span = spans[selected]

  // In the strip, keep the selected tab in view: at first ("The Present" is the last one), after
  // a resize into the strip, after every selection, and when the strip itself gets narrower
  // (e.g. a phone turned from landscape to portrait, which stays in strip mode).
  useEffect(() => {
    const tab = tabs.current[selected]
    const list = tab?.parentElement
    if (!strip || !tab || !list) return
    reveal(tab)
    if (typeof ResizeObserver === "undefined") return
    let width = list.clientWidth
    const observer = new ResizeObserver(() => {
      if (list.clientWidth === width) return
      width = list.clientWidth
      reveal(tab)
    })
    observer.observe(list)
    return () => observer.disconnect()
  }, [strip, selected])

  function select(index: number, focus: boolean) {
    setSelected(index)
    if (focus) tabs.current[index]?.focus()
  }

  function target(key: string, index: number): number | undefined {
    const last = chapters.length - 1
    switch (key) {
      case "ArrowDown":
      case "ArrowRight":
        return index === last ? 0 : index + 1
      case "ArrowUp":
      case "ArrowLeft":
        return index === 0 ? last : index - 1
      case "Home":
        return 0
      case "End":
        return last
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    // Shortcuts with a modifier (e.g. Alt+← for "back") stay with the browser.
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const next = target(event.key, index)
    if (next === undefined) return
    event.preventDefault()
    select(next, true)
  }

  return (
    <div className={styles.journey}>
      <div
        role="tablist"
        aria-label="Chapters"
        aria-orientation={strip ? "horizontal" : "vertical"}
        className={styles.tablist}
      >
        {chapters.map((chapter, index) => (
          <button
            key={chapter.num}
            ref={element => {
              tabs.current[index] = element
            }}
            type="button"
            role="tab"
            id={tabId(chapter)}
            aria-selected={index === selected}
            aria-controls={panelId(chapter)}
            tabIndex={index === selected ? 0 : -1}
            className={styles.tab}
            onClick={() => select(index, false)}
            // Selection follows focus however the tab got it (a script, a screen reader).
            onFocus={() => setSelected(index)}
            onKeyDown={event => onKeyDown(event, index)}
          >
            <span className={styles.tabYear}>{chapter.year}</span>{" "}
            <span className={styles.tabName}>{chapter.chapter}</span>
          </button>
        ))}
      </div>
      <div className={styles.detail}>
        {/* One shared track, so its red segment slides from chapter to chapter; the years are in the text. */}
        <div className={styles.trackArea} aria-hidden="true">
          <div className={styles.track}>
            <span style={{ left: `${span.left}%`, width: `${span.width}%` }} />
          </div>
          <div className={styles.trackEnds}>
            <span>{TRACK_START}</span>
            <span>now</span>
          </div>
        </div>
        {chapters.map((chapter, index) => (
          <div
            key={chapter.num}
            role="tabpanel"
            id={panelId(chapter)}
            aria-labelledby={tabId(chapter)}
            // No focusable content inside: the panel itself is the next Tab stop after the tabs.
            tabIndex={0}
            hidden={index !== selected}
            className={styles.panel}
          >
            <p className={styles.label}>{`${chapter.num} · ${chapter.year} · ${chapter.chapter}`}</p>
            <h3 className={styles.role}>{chapter.role}</h3>
            <p className={styles.organization}>{chapter.organization}</p>
            {chapter.paragraphs.map(text => (
              <p key={text} className={styles.paragraph}>
                {text}
              </p>
            ))}
            {/* role="list": WebKit drops the list role of an unstyled list for VoiceOver. */}
            <ul role="list" className={styles.tags}>
              {chapter.tags.map(tag => (
                <li key={tag} className={styles.tag}>
                  {tag}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
