/** The kinds of project, with the plural used in the page's count line. */
export const NEUROLAB_KINDS = {
  tool: { name: "Experimental tool", plural: "Experimental tools" },
  analysis: { name: "Data analysis", plural: "Data analyses" },
  model: { name: "Educational model", plural: "Educational models" },
  simulation: { name: "Simulation", plural: "Simulations" },
} as const

export interface NeuroLabProject {
  /** Also the key of the project's drawing in components/neurolab/drawings.tsx. */
  id: string
  name: string
  kind: keyof typeof NEUROLAB_KINDS
  question: string
  /** One sentence, about 14 words at most. */
  does: string
  /** The stage and the kind of data. */
  status: string
  inProgress: boolean
  /** What the project shows and what it doesn't: about 12 words at most each, never left out. */
  shows: string
  doesNotShow: string
  /** Only a public demo or public source, never a private repository. Without links the row opens nothing. */
  links?: readonly { label: "Open demo" | "Source"; href: string }[]
}

export const NEUROLAB = {
  name: "NeuroLab",
  path: "/neurolab/",
  /**
   * False: the door on the homepage says "Coming soon" and opens nothing, and search engines are asked
   * not to list the page. Set it to true when the texts are final: the door, the sitemap and the page follow.
   */
  doorOpen: false as boolean,
  eyebrow: "Elisa Battistoni · Cognitive neuroscience and software",
  intro:
    "I build interactive tools for cognitive neuroscience. I have a PhD in the field and now work as a software engineer: NeuroLab is where the two meet. Each project starts from a question and says what it shows and what it doesn’t.",
  /** The door on the homepage, at the end of Selected work. */
  door: {
    label: "Cognitive neuroscience · its own page",
    description:
      "Interactive tools for cognitive neuroscience. Each starts from a question and says what it shows and what it doesn’t.",
  },
} as const

/** In the order of the page, set by hand: a project's number is its position. */
export const NEUROLAB_PROJECTS: readonly NeuroLabProject[] = [
  {
    id: "neurogaze",
    name: "NeuroGaze",
    kind: "tool",
    question: "Where did the gaze marker go?",
    does: "A viewer that replays where the eyes went on an image, sample by sample.",
    status: "Prototype · synthetic data",
    inProgress: true,
    shows: "A lost sample versus a gaze point outside the picture.",
    doesNotShow: "Real recordings, or attention.",
  },
  {
    id: "neurotoolkit",
    name: "NeuroToolkit",
    kind: "analysis",
    question: "Can someone else reproduce this brain signal figure?",
    does: "A Python notebook that traces each figure back to its trials and sensors.",
    status: "Draft analysis · one public recording",
    inProgress: true,
    shows: "Responses to left and right stimuli in one public MEG recording.",
    doesNotShow: "An attention effect.",
  },
  {
    id: "neurovision",
    name: "NeuroVision",
    kind: "tool",
    question: "What makes a visual search trial usable?",
    does: "A browser task: find the upright T among rotated Ls.",
    status: "Prototype · one practice trial",
    inProgress: true,
    shows: "One practice trial, recorded down to the layout.",
    doesNotShow: "Results from participants.",
  },
  {
    id: "neuroatlas",
    name: "NeuroAtlas",
    kind: "model",
    question: "Can you locate a cortical region from another angle?",
    does: "A 3D atlas of the left hemisphere, with a text index.",
    status: "Prototype · three regions",
    inProgress: true,
    shows: "Three cortical regions and how they sit together.",
    doesNotShow: "Brain activity.",
  },
  {
    id: "neurodecide",
    name: "NeuroDecide",
    kind: "simulation",
    question: "Would waiting change your mind?",
    does: "Two simulated observers: one decides sooner. You predict, then reveal.",
    status: "Prototype · simulated data",
    inProgress: true,
    shows: "How waiting changes speed and agreement, over 1,000 pairs.",
    doesNotShow: "Neural activity or real choices.",
  },
]

const count = (projects: readonly NeuroLabProject[]) =>
  `${projects.length} ${projects.length === 1 ? "project" : "projects"}`

/** "5 projects · all in progress" on the page. */
export function countLine(projects: readonly NeuroLabProject[]) {
  const open = projects.filter(project => project.inProgress).length
  if (open === 0) return count(projects)
  return `${count(projects)} · ${open === projects.length ? "all" : open} in progress`
}

/** "5 projects in progress" on the door. */
export function doorLine(projects: readonly NeuroLabProject[]) {
  return projects.every(project => project.inProgress) ? `${count(projects)} in progress` : countLine(projects)
}

/** The kinds present, each once, in the order they first appear. */
export function kindsLine(projects: readonly NeuroLabProject[]) {
  return [...new Set(projects.map(project => NEUROLAB_KINDS[project.kind].plural))].join(" · ")
}
