import { PROJECT_GROUPS, PROJECTS } from "../data/projects"

const titles = (group: string) => PROJECTS.filter(project => project.group === group).map(project => project.title)

test("two groups, each newest first", () => {
  expect(PROJECT_GROUPS.map(group => group.name)).toEqual(["Work tools", "Sport"])
  expect(titles("work-tools")).toEqual(["ClueDiff", "Hourglass", "Scorcio", "Color Palette Manager", "Color Picker"])
  expect(titles("sport")).toEqual(["WattFrame", "Brenta Wild Race"])
})

test("every project has a one-line summary that fits its row", () => {
  for (const project of PROJECTS) {
    expect(project.summary.length).toBeGreaterThan(0)
    expect(project.summary.length).toBeLessThanOrEqual(60)
  }
})
