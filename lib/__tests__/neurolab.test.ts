import { DRAWINGS } from "@/components/neurolab/drawings"
import { countLine, doorLine, kindsLine, NEUROLAB_PROJECTS, type NeuroLabProject } from "../data/neurolab"

const words = (text: string) => text.split(/\s+/).length
const [first, second] = NEUROLAB_PROJECTS

test("the five projects, in the order set by hand, each with its own drawing", () => {
  expect(NEUROLAB_PROJECTS.map(project => project.name)).toEqual([
    "NeuroGaze",
    "NeuroToolkit",
    "NeuroVision",
    "NeuroAtlas",
    "NeuroDecide",
  ])
  expect(Object.keys(DRAWINGS).sort()).toEqual(NEUROLAB_PROJECTS.map(project => project.id).sort())
})

test("every project says what it shows and what it doesn't, in short texts", () => {
  for (const project of NEUROLAB_PROJECTS) {
    for (const text of [project.question, project.does, project.status, project.shows, project.doesNotShow])
      expect(text).not.toBe("")
    expect(words(project.does)).toBeLessThanOrEqual(14)
    expect(words(project.shows)).toBeLessThanOrEqual(12)
    expect(words(project.doesNotShow)).toBeLessThanOrEqual(12)
  }
})

test("the count lines follow the data", () => {
  const done: NeuroLabProject = { ...second, inProgress: false }
  expect(countLine(NEUROLAB_PROJECTS)).toBe("5 projects · all in progress")
  expect(countLine([first, done])).toBe("2 projects · 1 in progress")
  expect(countLine([done])).toBe("1 project")
  expect(doorLine(NEUROLAB_PROJECTS)).toBe("5 projects in progress")
  expect(doorLine([first, done])).toBe("2 projects · 1 in progress")
  expect(kindsLine(NEUROLAB_PROJECTS)).toBe("Experimental tools · Data analyses · Educational models · Simulations")
  expect(kindsLine([first])).toBe("Experimental tools")
})
