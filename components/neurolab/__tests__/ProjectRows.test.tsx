import { render, screen, within } from "@testing-library/react"
import { NEUROLAB_PROJECTS, type NeuroLabProject } from "@/lib/data/neurolab"
import ProjectRows from "../ProjectRows"

test("a project without public links opens nothing", () => {
  render(<ProjectRows projects={NEUROLAB_PROJECTS} />)
  expect(screen.getAllByRole("article")).toHaveLength(NEUROLAB_PROJECTS.length)
  expect(screen.queryAllByRole("link")).toHaveLength(0)
})

test("public links open in a new tab and name their project", () => {
  const project: NeuroLabProject = {
    ...NEUROLAB_PROJECTS[0],
    links: [
      { label: "Open demo", href: "https://example.com/demo" },
      { label: "Source", href: "https://example.com/source" },
    ],
  }
  render(<ProjectRows projects={[project]} />)
  const links = screen.getAllByRole("link")
  expect(links.map(link => link.getAttribute("aria-label"))).toEqual([
    "Open demo for NeuroGaze",
    "Source for NeuroGaze",
  ])
  expect(links.map(link => link.getAttribute("href"))).toEqual(project.links!.map(link => link.href))
  for (const link of links) {
    expect(link).toHaveAttribute("target", "_blank")
    expect(link).toHaveAttribute("rel", "noopener noreferrer")
  }
})

test("a project without a drawing shows its number, hidden from screen readers", () => {
  render(<ProjectRows projects={[NEUROLAB_PROJECTS[0], { ...NEUROLAB_PROJECTS[1], id: "new-project" }]} />)
  const row = screen.getAllByRole("article")[1]
  expect(within(row).queryByRole("img")).toBeNull()
  expect(within(row).getByText("02")).toHaveAttribute("aria-hidden", "true")
})
