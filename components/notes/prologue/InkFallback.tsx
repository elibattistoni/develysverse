"use client"

import { useEffect, useRef } from "react"

/**
 * Shows the words as text if a picture of the handwriting didn't load. A picture's description isn't
 * enough: Safari's engine only draws it in a box taller than these.
 */
export default function InkFallback() {
  const marker = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const article = marker.current?.closest("article")
    if (!article) return
    const showText = () => article.setAttribute("data-text", "")
    const pictures = [...article.querySelectorAll("img")]
    for (const picture of pictures) {
      // It may have failed before this ran.
      if (picture.complete && picture.naturalWidth === 0) showText()
      picture.addEventListener("error", showText)
    }
    return () => pictures.forEach(picture => picture.removeEventListener("error", showText))
  }, [])
  return <span ref={marker} hidden />
}
