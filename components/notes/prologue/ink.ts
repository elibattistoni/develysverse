import { assetUrl } from "@/lib/assets"

/**
 * Elisa's handwriting in the first note. Each phrase stays in the page as text (hidden on screen, and
 * from screen readers); the picture of it carries the same words, so they're read once. If a picture
 * doesn't load, InkFallback.tsx shows the text. Without JavaScript, only a browser that draws the
 * picture's description shows the words; Safari's engine doesn't, in boxes this short.
 */
const FOLDER = "/assets/notes/a-sample-size-of-one/"

export function picture(file: string, width: number, height: number, alt: string, className: string) {
  return `<img class="${className}" src="${assetUrl(`${FOLDER}${file}.png`)}" width="${width}" height="${height}" alt="${alt}">`
}

const words = (text: string, className: string) => `<span class="${className}" aria-hidden="true">${text}</span>`

/**
 * Puts the handwriting into the note's HTML, at build time. A phrase that isn't there exactly once
 * stops the build: the pictures would no longer say what the note says.
 */
export function addInk(html: string, styles: Readonly<Record<string, string>>) {
  const s = (...names: string[]) => names.map(name => styles[name]).join(" ")
  const swap = (from: string, to: string) => {
    const parts = html.split(from)
    if (parts.length !== 2)
      throw new Error(`a-sample-size-of-one.md: expected "${from}" once, found it ${parts.length - 1} times`)
    html = parts.join(to)
  }

  const thought = "The <em>“Did it really get that right?”</em>"
  swap(thought, `<span class="${s("thought")}">${thought}</span>`)

  const year = "Well, that was last year."
  swap(
    `<p>${year}</p>`,
    `<p>${words(year, s("voice"))}<span class="${s("trace", "year")}">${picture("last-year", 1272, 140, year, s("ink"))}</span></p>`,
  )

  // The question's paragraph, between its two lines: matched whole, so it can't be split in two.
  const opening = "If another developer and I, each with our own setup, gave the same model exactly the same prompt, "
  const [start, end] = ["how much of each of us", "would end up in the result?"]
  swap(
    `<p>${opening}${start} ${end}</p>`,
    `<p class="${s("asked")}">${opening}<span class="${s("turn")}">${words(`${start} ${end}`, s("voice"))}<span class="${s("question")}">` +
      picture("question", 1951, 113, `${start} ${end}`, s("ink", "wide")) +
      // In two parts, the first carries the whole sentence and the second none: it's read once.
      picture("question-a", 911, 113, `${start} ${end}`, s("ink", "half", "first")) +
      picture("question-b", 1012, 113, "", s("ink", "half")) +
      `</span></span></p>`,
  )

  const bloopers = "I could leave out the bloopers, of course. "
  const [but, selective] = ["But that would be", "selective reporting."]
  swap(
    `<p>${bloopers}${but} ${selective}</p>`,
    `<p>${bloopers}${words(`${but} ${selective}`, s("voice"))}<span class="${s("trace", "reporting")}">` +
      picture("reporting", 1909, 157, `${but} ${selective}`, s("ink", "wide")) +
      picture("reporting-a", 982, 157, `${but} ${selective}`, s("ink", "half", "first")) +
      picture("reporting-b", 927, 157, "", s("ink", "half", "last")) +
      `</span></p>`,
  )
  return html
}
