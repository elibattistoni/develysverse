export interface ProjectLink {
  /** Short visible text, read in the context of its project row. */
  label: string
  href: string
}

export interface Project {
  id: string
  title: string
  category: string
  description: string
  /** The title's link: the project itself. It covers the whole row. */
  href: string
  /** Further links (code, pull request), shown as small mono links under the description. */
  links: readonly ProjectLink[]
  image: string
  mobileImage?: string
  width: number
  height: number
  alt: string
}

export const PROJECTS_HEADING = {
  title: "Selected work",
  order: "newest first",
} as const

/** Newest first. No project is featured; Brenta Wild Race stays last. */
export const PROJECTS = [
  {
    id: "wattframe",
    title: "WattFrame",
    category: "Android app · end-to-end",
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
    title: "ClueDiff",
    category: "Desktop app · end-to-end",
    description:
      "A read-only macOS app to review what coding agents change in git repos; asking them why comes next. It never writes to the repository: no edits, no commits, not even the index.",
    href: "https://cluediff.com/",
    links: [{ label: "Code", href: "https://github.com/elibattistoni/cluediff" }],
    image: "/assets/images/project-cluediff.webp",
    alt: "ClueDiff product page with the headline “Agents write the code. You read it.” set as a side-by-side diff",
    width: 1200,
    height: 750,
  },
  {
    id: "hourglass",
    title: "Hourglass",
    category: "Developer tool · end-to-end",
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
    title: "Scorcio",
    category: "Web app · end-to-end",
    description:
      "A Next.js dashboard on Notion’s API for my projects, tasks and docs, built to see at a glance what’s in progress, blocked or due soon. The demo runs on made-up data.",
    href: "https://scorcio.develysverse.com/",
    links: [],
    image: "/assets/images/project-scorcio.webp",
    alt: "Scorcio product page with the headline “Every project, on one board.” beside a donut chart of 26 tasks by status",
    width: 1200,
    height: 750,
  },
  {
    id: "palette",
    title: "Color Palette Manager",
    category: "Raycast extension · author",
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
    title: "Color Picker",
    category: "Raycast extension · contribution",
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
    title: "Brenta Wild Race",
    category: "Web design & development · end-to-end",
    description:
      "Designed and built the website for a mountain running event, including its page structure, navigation, and visual design.",
    href: "https://brentawildrace.it/",
    links: [{ label: "Code", href: "https://github.com/elibattistoni/brenta-wild-race" }],
    image: "/assets/images/project-brenta-desktop.webp",
    mobileImage: "/assets/images/project-brenta-mobile.webp",
    alt: "Brenta Wild Race website homepage featuring a trail runner in the mountains",
    width: 1250,
    height: 781,
  },
] as const satisfies readonly Project[]
