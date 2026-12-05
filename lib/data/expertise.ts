export type ExpertiseId = "software" | "data" | "neuroscience"

/** A proof line on the back of a card: a link (to a section of the page or another site) or plain text. */
export interface ProofItem {
  label: string
  href?: string
}

export interface Expertise {
  id: ExpertiseId
  /** Mono label at the top of the front, e.g. "01 · primary focus". */
  label: string
  title: string
  essentials: string
  primary?: boolean
  /** Shown before the years on the back, e.g. "PhD". */
  degree?: string
  /** The field's years; no `end` means it is still going on. Drives the 2010 → now track. */
  years: { start: number; end?: number }
  backDescription: readonly (string | { strong: string })[]
  proof: { heading: string; items: readonly ProofItem[]; dense?: boolean }
}

export const EXPERTISE_HEADING = {
  title: ["Three fields,", "one engineer."],
  hint: "Open a lens to look closer",
} as const

export const PUBLICATIONS = [
  {
    label: "Searching near and far: The attentional template incorporates viewing distance",
    href: "https://doi.org/10.1037/xhp0001172",
  },
  {
    label: "The time course of spatial attention during naturalistic visual search",
    href: "https://doi.org/10.1016/j.cortex.2018.11.018",
  },
  { label: "Preparatory attention in visual cortex", href: "https://doi.org/10.1111/nyas.13320" },
  {
    label: "Rapid influences of cued visual memories on attentional guidance",
    href: "https://doi.org/10.1111/nyas.12574",
  },
] as const satisfies readonly ProofItem[]

export const EXPERTISE = [
  {
    id: "software",
    label: "01 · primary focus",
    title: "Software Engineering",
    essentials: "TypeScript · React · Next.js",
    primary: true,
    years: { start: 2021 },
    backDescription: [
      "I build and maintain ",
      { strong: "web applications" },
      " at ",
      { strong: "Namecheap" },
      ", with a focus on the interfaces our customers use every day. I also take on ",
      { strong: "full-stack" },
      " freelance projects, build software of my own, and contribute to ",
      { strong: "open source" },
      ".",
    ],
    proof: {
      heading: "Proof",
      items: [
        { label: "The projects above", href: "#projects" },
        { label: "GitHub", href: "https://github.com/elibattistoni" },
      ],
    },
  },
  {
    id: "data",
    label: "02",
    title: "Data Science",
    essentials: "Python · Data Analysis · ML · NLP",
    years: { start: 2018, end: 2023 },
    backDescription: [
      "I used ",
      { strong: "Python" },
      " to explore datasets and build ",
      { strong: "predictive models" },
      ". My work ranged from analyzing ",
      { strong: "geospatial data" },
      " and mapping user journeys to applying ",
      { strong: "natural language processing" },
      " to chatbots.",
    ],
    proof: { heading: "Where", items: [{ label: "BTData · JAKALA" }] },
  },
  {
    id: "neuroscience",
    label: "03 · PhD",
    title: "Cognitive Neuroscience",
    essentials: "MEG/EEG · Eye Tracking · MATLAB · R",
    degree: "PhD",
    years: { start: 2010, end: 2018 },
    backDescription: [
      "I studied how people direct their ",
      { strong: "attention" },
      " when searching for something in a complex ",
      { strong: "visual scene" },
      ". I combined ",
      { strong: "behavioral measures" },
      " with ",
      { strong: "neuroimaging" },
      " and used ",
      { strong: "machine learning" },
      " to ",
      { strong: "decode" },
      " patterns of ",
      { strong: "brain activity" },
      ".",
    ],
    proof: { heading: `Proof · ${PUBLICATIONS.length} publications`, items: PUBLICATIONS, dense: true },
  },
] as const satisfies readonly Expertise[]

/** "2021–now" or "2018–2023". */
export function yearsLabel({ start, end }: Expertise["years"]) {
  return `${start}–${end ?? "now"}`
}

/** The track on every card starts with the earliest field. */
export const TRACK_START: number = Math.min(...EXPERTISE.map(field => field.years.start))

/**
 * Where a field's years sit on the track, in percent. The track runs from `TRACK_START` to the
 * end of the current year; an end year counts up to its start, so on a 2010 → 2026 track
 * 2018–2023 is 5 of 17 years and 2021–now is 6.
 */
export function trackSegment(years: Expertise["years"], currentYear: number) {
  const last = currentYear + 1
  const span = last - TRACK_START
  return {
    left: ((years.start - TRACK_START) / span) * 100,
    width: (((years.end ?? last) - years.start) / span) * 100,
  }
}
