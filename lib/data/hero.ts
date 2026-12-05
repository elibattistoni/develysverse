/** One headline word and the word the lens shows in its place ("mirror" lens). */
export interface HeadlineWord {
  text: string
  mirror: string
}

// L · Lens hero copy (design amendment of 5 December 2026).
export const HERO = {
  eyebrow: "Elisa Battistoni · Software Engineer",
  // Three lines on wide screens; below 640px every word pair gets its own line, so the
  // headline and its mirror always break at the same places.
  headline: [
    [
      { text: "Building", mirror: "Testing" },
      { text: "software", mirror: "hypotheses" },
    ],
    [
      { text: "with a", mirror: "with an" },
      { text: "scientist's", mirror: "engineer's" },
    ],
    [{ text: "mindset.", mirror: "discipline." }],
  ] satisfies readonly (readonly HeadlineWord[])[],
  lede: "Software Engineer with a PhD in Cognitive Neuroscience and a background in Data Science. I spent years measuring where people look. Now I build the interfaces they look at.",
  path: {
    long: "Cognitive Neuroscience 2010–18 → Data Science 2018–23 → Software Engineering 2021–now",
    short: "Neuroscience 2010–18 → Data 2018–23 → Software 2021–now",
  },
  hint: {
    pointer: "Move the cursor: look closer.",
    touch: "Drag the lens, or tap a word.",
  },
} as const
