import { assetUrl } from "@/lib/assets"

/**
 * Elisa's handwriting in the notes with a design of their own. Each phrase stays in the page as text
 * (hidden on screen, and from screen readers); the picture of it carries the same words, so they're read
 * once. If a picture doesn't load, InkFallback.tsx shows the text. Without JavaScript, only a browser that
 * draws the picture's description shows the words; Safari's engine doesn't, in boxes this short.
 */
export const pictureOf =
  (slug: string) => (file: string, width: number, height: number, alt: string, className: string) =>
    `<img class="${className}" src="${assetUrl(`/assets/notes/${slug}/${file}.png`)}" width="${width}" height="${height}" alt="${alt}">`

export const words = (html: string, className: string) => `<span class="${className}" aria-hidden="true">${html}</span>`

/** Replaces a phrase of a note. One that isn't there exactly once stops the build: the design no longer fits. */
export function swapOnce(slug: string, html: string, from: string, to: string) {
  const parts = html.split(from)
  if (parts.length !== 2) throw new Error(`${slug}.md: expected "${from}" once, found it ${parts.length - 1} times`)
  return parts.join(to)
}
