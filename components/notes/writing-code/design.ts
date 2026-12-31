import { pictureOf, swapOnce, words } from "../ink"

export const WRITING_CODE_SLUG = "writing-code-im-not-writing"

const picture = pictureOf(WRITING_CODE_SLUG)

/** The paragraphs with a style of their own, by their first words (or all of them), in reading order. */
const PARAGRAPHS = [
  ["“Well, that’s cheating!”</p>", "aside"],
  ["At one point, someone commented on", "setup"],
  ["“Did you generate this code using AI?”</p>", "asked"],
  ["It’s the end of 2026", "pause"],
  ["Which leaves me in the slightly odd position", "pivot"],
  ["I’d often wait until", "chapter"],
  ["A few lines further down, I’d do it again.</p>", "loop"],
  ["That was one of the reasons I built <a ", "built"],
  ["When I use <em>Ask why</em>, ", "chapter"],
  ["So the question I’m getting an answer to is closer to <em>Why might someone have done this?</em></p>", "why"],
  ["Even if the explanation makes perfect sense", "pause"],
  ["As for ClueDiff, I can already anticipate one question.</p>", "setup", "reprise"],
  ["<em>Did you generate this code using AI?</em></p>", "asked"],
] as const

/**
 * Puts the design into the note's HTML, at build time: the rhythm of the paragraphs, the red 74 and the
 * handwriting. Words that aren't there exactly once stop the build, instead of losing their style.
 */
export function addDesign(html: string, styles: Readonly<Record<string, string>>) {
  const s = (...names: string[]) => names.map(name => styles[name]).join(" ")
  const swap = (from: string, to: string) => {
    html = swapOnce(WRITING_CODE_SLUG, html, from, to)
  }

  for (const [start, ...names] of PARAGRAPHS) swap(`<p>${start}`, `<p class="${s(...names)}">${start}`)
  swap("<p>It took me 74 words", `<p>It took me <span class="${s("number")}">74</span> words`)

  const ink = (html: string, name: string, pictures: string) =>
    swap(
      `<p>${html}</p>`,
      `<p class="${s(name)}">${words(html, s("voice"))}<span class="${s("trace")}">${pictures}</span></p>`,
    )
  const change = "How times change."
  ink(change, "change", picture("how-times-change", 687, 109, change, s("ink")))
  const bit = "And why did it change that bit?"
  ink(
    `<em>${bit}</em>`,
    "bit",
    picture("why", 1254, 103, bit, s("ink", "wide")) +
      // In two parts, the first carries the whole sentence and the second none: it's read once.
      picture("why-a", 613, 98, bit, s("ink", "half", "first")) +
      picture("why-b", 604, 101, "", s("ink", "half", "last")),
  )
  ink("Yes.", "yes", picture("yes", 215, 89, "Yes.", s("ink")))
  return html
}
