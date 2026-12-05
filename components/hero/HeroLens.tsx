"use client"

import { useEffect, useRef, type ReactNode } from "react"
import styles from "./HeroLens.module.css"

const GLIDE_DELAY = 1000
const GLIDE_STEP = 1600

/**
 * The hero lens ("mirror"): a red copy of the header and hero lies exactly on top of them and
 * shows only inside a circle. The copy (children) is decorative: hidden from assistive
 * technology, not focusable, and it ignores the pointer.
 *
 * - Mouse or pen: the lens follows the pointer over the header and hero.
 * - Touch: the ring is a drag handle; a touch anywhere else scrolls as usual.
 * - Tapping or clicking a headline word moves the lens onto it.
 * - On touch screens, one slow pass over the headline shortly after load.
 * - Reduced motion: no following and no automatic pass; tapping a word still works.
 * - Hidden while a header link has keyboard focus (CSS), so it never covers the focus ring,
 *   and without JavaScript, where it couldn't be moved off the headline.
 *
 * Positions are CSS variables on the stage, so moving the lens never re-renders React.
 * Without JavaScript the lens rests at its default position.
 */
export default function HeroLens({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    const ring = ringRef.current
    if (!stage || !ring) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const coarse = window.matchMedia("(pointer: coarse)")
    let frame = 0
    let pending: { x: number; y: number } | null = null
    let timers: number[] = []
    let drag: { id: number; dx: number; dy: number } | null = null

    const box = () => stage.getBoundingClientRect()
    // minY keeps the lens centre at least that far down the stage (see onPointerMove).
    const place = (x: number, y: number, minY = 0) => {
      const { width, height } = box()
      pending = { x: Math.min(Math.max(x, 0), width), y: Math.min(Math.max(y, minY), height) }
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (!pending) return
        stage.style.setProperty("--x", `${pending.x}px`)
        stage.style.setProperty("--y", `${pending.y}px`)
      })
    }
    // The lens centre, read from the ring so it also works before the first move.
    const centre = () => {
      const s = box(),
        r = ring.getBoundingClientRect()
      return { x: r.left + r.width / 2 - s.left, y: r.top + r.height / 2 - s.top }
    }
    // Back to the resting place in the CSS (percentages), dropping any pending move.
    const home = () => {
      cancelAnimationFrame(frame)
      frame = 0
      pending = null
      stage.style.removeProperty("--x")
      stage.style.removeProperty("--y")
    }
    const stopGlide = () => {
      timers.forEach(clearTimeout)
      timers = []
      stage.classList.remove(styles.glide)
    }
    const onWord = (word: Element) => {
      const s = box(),
        w = word.getBoundingClientRect()
      return { x: w.left + w.width / 2 - s.left, y: w.top + w.height / 2 - s.top }
    }

    const onPointerMove = (event: PointerEvent) => {
      if (drag && event.pointerId === drag.id) {
        const s = box()
        // The ring takes touches, so a ring dragged over the header would block its links:
        // keep the whole ring below the header.
        const header = document.querySelector("header")
        const minY = header ? header.getBoundingClientRect().bottom - s.top + ring.offsetHeight / 2 : 0
        place(event.clientX - s.left - drag.dx, event.clientY - s.top - drag.dy, minY)
        return
      }
      if (event.pointerType === "touch" || reducedMotion.matches) return
      const s = box()
      if (event.clientY < s.top || event.clientY > s.bottom) return
      stopGlide()
      place(event.clientX - s.left, event.clientY - s.top)
    }
    const onClick = (event: MouseEvent) => {
      const word = event.target instanceof Element ? event.target.closest("[data-lens-word]") : null
      if (!word) return
      stopGlide()
      const p = onWord(word)
      place(p.x, p.y)
    }
    const onRingDown = (event: PointerEvent) => {
      // Read the lens where it is drawn now: cancelling the glide would jump to its destination.
      const s = box(),
        c = centre()
      stopGlide()
      cancelAnimationFrame(frame)
      frame = 0
      pending = null
      stage.style.setProperty("--x", `${c.x}px`)
      stage.style.setProperty("--y", `${c.y}px`)
      drag = { id: event.pointerId, dx: event.clientX - s.left - c.x, dy: event.clientY - s.top - c.y }
      ring.setPointerCapture(event.pointerId)
    }
    const onRingUp = (event: PointerEvent) => {
      if (drag?.id === event.pointerId) drag = null
    }
    // A new width reflows the hero, so pixel positions no longer fit: go back to rest. Height-only
    // resizes are ignored: on phones the address bar hides and shows while scrolling.
    let width = window.innerWidth
    const onResize = () => {
      if (window.innerWidth === width) return
      width = window.innerWidth
      stopGlide()
      home()
    }

    // Reduced motion switched on during the automatic pass: stop it and go back to rest.
    const onMotionChange = () => {
      if (!reducedMotion.matches || timers.length === 0) return
      stopGlide()
      home()
    }

    reducedMotion.addEventListener("change", onMotionChange)
    document.addEventListener("pointermove", onPointerMove, { passive: true })
    document.addEventListener("click", onClick)
    ring.addEventListener("pointerdown", onRingDown)
    ring.addEventListener("pointerup", onRingUp)
    ring.addEventListener("pointercancel", onRingUp)
    window.addEventListener("resize", onResize)

    // One slow pass over the headline on touch screens, where nothing else shows the lens moving.
    if (coarse.matches && !reducedMotion.matches) {
      const words = [...document.querySelectorAll("[data-lens-word]")]
      const stops = [words[1], words[3]].filter(Boolean)
      timers.push(
        window.setTimeout(() => {
          stage.classList.add(styles.glide)
          stops.forEach((word, i) =>
            timers.push(
              window.setTimeout(() => {
                const p = onWord(word)
                place(p.x, p.y)
              }, i * GLIDE_STEP),
            ),
          )
          timers.push(window.setTimeout(home, stops.length * GLIDE_STEP))
          timers.push(window.setTimeout(stopGlide, (stops.length + 1) * GLIDE_STEP))
        }, GLIDE_DELAY),
      )
    }

    return () => {
      stopGlide()
      cancelAnimationFrame(frame)
      reducedMotion.removeEventListener("change", onMotionChange)
      document.removeEventListener("pointermove", onPointerMove)
      document.removeEventListener("click", onClick)
      ring.removeEventListener("pointerdown", onRingDown)
      ring.removeEventListener("pointerup", onRingUp)
      ring.removeEventListener("pointercancel", onRingUp)
      window.removeEventListener("resize", onResize)
    }
  }, [])

  return (
    <div ref={stageRef} className={styles.stage} data-hero-lens="">
      <div className={styles.copy} aria-hidden="true" inert>
        {children}
      </div>
      <div ref={ringRef} className={styles.ring} aria-hidden="true" />
    </div>
  )
}
