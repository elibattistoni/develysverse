export interface ProjectLink {
  /** Short visible text, read in the context of its project row. */
  label: string
  href: string
}

/** The groups of Selected work, in the order they are shown. */
export const PROJECT_GROUPS = [
  { id: "work-tools", name: "Work tools" },
  { id: "sport", name: "Sport" },
] as const

export type ProjectGroupId = (typeof PROJECT_GROUPS)[number]["id"]

export interface Project {
  id: string
  group: ProjectGroupId
  title: string
  category: string
  /** One line for the row, about 60 characters at most. */
  summary: string
  /** The full text: under the preview, on a group's first row on narrow and touch screens, and for screen readers. */
  description: string
  /** The title's link: the project itself. It covers the whole row. */
  href: string
  /** Further links (code, pull request), shown as small mono links under the description. */
  links: readonly ProjectLink[]
  image: string
  width: number
  height: number
  alt: string
}

export const PROJECTS_HEADING = {
  title: "Selected work",
  order: "newest first in each group",
} as const

/** Newest first; the page shows them by group, in this order inside each one. No project is featured. */
export const PROJECTS = [
  {
    id: "wattframe",
    group: "sport",
    title: "WattFrame",
    category: "Android app · end-to-end",
    summary: "Indoor cycling with nothing on screen but the ride.",
    description:
      "An indoor cycling app with nothing on screen but the ride: no video, no coaching. Build a workout from power zones, let the smart trainer hold the watts, then review power, heart rate and cadence block by block.",
    href: "https://wattframe.app/",
    links: [{ label: "Code", href: "https://github.com/elibattistoni/wattframe" }],
    image: "/assets/images/project-wattframe.webp",
    alt: "WattFrame product page with the headline “Nothing on screen but the ride.” above a power number of 232 watts and a workout profile coloured by zone",
    width: 1200,
    height: 750,
  },
  {
    id: "cluediff",
    group: "work-tools",
    title: "ClueDiff",
    category: "Desktop app · end-to-end",
    summary: "A read-only macOS app to review what coding agents change.",
    description:
      "A read-only macOS app to review what coding agents change in git repos: select a line and ask why. It never writes to the repository: no edits, no commits, not even the index.",
    href: "https://cluediff.com/",
    links: [{ label: "Code", href: "https://github.com/elibattistoni/cluediff" }],
    image: "/assets/images/project-cluediff.webp",
    alt: "ClueDiff product page with the headline “Agents write the code. You read it.” set as a side-by-side diff",
    width: 1200,
    height: 750,
  },
  {
    id: "hourglass",
    group: "work-tools",
    title: "Hourglass",
    category: "Developer tool · end-to-end",
    summary: "How much of your Claude Code and Codex limits is left.",
    description:
      "A glanceable monitor of how much of the Claude Code and Codex 5-hour and weekly limits is left, and when they reset. It reads only files already on the computer and calls no other server.",
    href: "https://hourglass.develysverse.com/",
    links: [{ label: "Code", href: "https://github.com/elibattistoni/hourglass" }],
    image: "/assets/images/project-hourglass.webp",
    alt: "Hourglass product page with an hourglass above the headline “Your AI limits, before the sand runs out.”",
    width: 1200,
    height: 750,
  },
  {
    id: "scorcio",
    group: "work-tools",
    title: "Scorcio",
    category: "Web app · end-to-end",
    summary: "My Notion projects, tasks and docs on one board.",
    description:
      "A Next.js dashboard on Notion’s API for my projects, tasks and docs, built to see at a glance what’s in progress, blocked or due soon. The demo runs on made-up data.",
    href: "https://scorcio.develysverse.com/",
    links: [{ label: "Code", href: "https://github.com/elibattistoni/scorcio" }],
    image: "/assets/images/project-scorcio.webp",
    alt: "Scorcio product page with the headline “Every project, on one board.” beside a donut chart of 26 tasks by status",
    width: 1200,
    height: 750,
  },
  {
    id: "palette",
    group: "work-tools",
    title: "Color Palette Manager",
    category: "Raycast extension · author",
    summary: "Create, manage and export color palettes in Raycast.",
    description:
      "Rebuilt an existing extension to create, manage, import and export color palettes, including AI-powered color generation.",
    href: "https://www.raycast.com/elibattistoni/palette-colors",
    links: [{ label: "Pull request", href: "https://github.com/raycast/extensions/pull/32325" }],
    image: "/assets/images/project-palette-v12.webp",
    alt: "Color Palette Manager in Raycast showing saved palettes and the selected palette’s colors",
    width: 1200,
    height: 750,
  },
  {
    id: "picker",
    group: "work-tools",
    title: "Color Picker",
    category: "Raycast extension · contribution",
    summary: "Multi-color selection and bulk export for Raycast.",
    description:
      "Added multi-color selection and bulk export support, including JSON and CSS formats, to an existing Raycast extension.",
    // A contribution: the pull request shows the work, the store page shows the extension.
    href: "https://github.com/raycast/extensions/pull/27420",
    links: [{ label: "Raycast store", href: "https://www.raycast.com/thomas/color-picker" }],
    image: "/assets/images/project-picker-v12.webp",
    alt: "Color Picker in Raycast showing saved color swatches and the multi-select mode option",
    width: 880,
    height: 550,
  },
  {
    id: "brenta",
    group: "sport",
    title: "Brenta Wild Race",
    category: "Web design & development · end-to-end",
    summary: "Designed and built the site for a mountain running event.",
    description:
      "Designed and built the website for a mountain running event, including its page structure, navigation, and visual design.",
    href: "https://brentawildrace.it/",
    links: [{ label: "Code", href: "https://github.com/elibattistoni/brenta-wild-race" }],
    image: "/assets/images/project-brenta-desktop.webp",
    alt: "Brenta Wild Race website homepage featuring a trail runner in the mountains",
    width: 1250,
    height: 781,
  },
] as const satisfies readonly Project[]
