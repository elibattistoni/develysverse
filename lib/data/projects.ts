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
    id: "notion-dashboard",
    title: "Notion Dashboard",
    category: "Web app · end-to-end",
    description:
      "A Next.js dashboard on Notion’s API for my projects, tasks and docs, built to see at a glance what’s in progress, blocked or due soon. The demo runs on made-up data.",
    href: "https://notion-dashboard-demo.develysverse.com/",
    links: [],
    image: "/assets/images/project-notion-dashboard.webp",
    alt: "Notion Dashboard demo showing tasks by status in a donut chart, with high-priority and due-soon task lists",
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
