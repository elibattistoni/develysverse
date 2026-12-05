import { act, fireEvent, render, screen } from "@testing-library/react"
import { EXPERTISE, fieldSpan, yearsLabel, type Expertise } from "@/lib/data/expertise"
import { TRACK_START } from "@/lib/timeline"
import ExpertiseCard from "../ExpertiseCard"

const [software, data, neuroscience] = EXPERTISE

function renderCard(expertise: Expertise = software) {
  render(<ExpertiseCard expertise={expertise} trackEnd={2027} />)
  const toggle = screen.getByRole("button", { name: `Details: ${expertise.title}` })
  const back = screen.getByRole("group", { name: `${expertise.title} details`, hidden: true })
  const front = screen.getByRole("heading", { name: expertise.title, hidden: true }).parentElement!
  return { toggle, back, front }
}

test("starts closed: the front is usable and the back is out of the keyboard order", () => {
  const { toggle, back, front } = renderCard()
  expect(toggle).toHaveAttribute("aria-expanded", "false")
  expect(toggle).toHaveAttribute("aria-controls", back.id)
  expect(toggle).toHaveTextContent("+")
  expect(front).not.toHaveAttribute("inert")
  expect(back).toHaveAttribute("inert")
})

test("the button opens the back, keeps focus, and the next element in order is the back", async () => {
  const { toggle, back, front } = renderCard()
  toggle.focus()
  await act(async () => fireEvent.click(toggle))

  expect(toggle).toHaveAttribute("aria-expanded", "true")
  expect(toggle).toHaveTextContent("×")
  expect(toggle).toHaveFocus()
  expect(back).not.toHaveAttribute("inert")
  expect(front).toHaveAttribute("inert")
  expect(toggle.compareDocumentPosition(back) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

test("the button closes the back again", async () => {
  const { toggle, back, front } = renderCard()
  await act(async () => fireEvent.click(toggle))
  await act(async () => fireEvent.click(toggle))

  expect(toggle).toHaveAttribute("aria-expanded", "false")
  expect(back).toHaveAttribute("inert")
  expect(front).not.toHaveAttribute("inert")
})

test("Escape inside the back closes it and moves focus to the button", async () => {
  const { toggle, back } = renderCard()
  await act(async () => fireEvent.click(toggle))
  const github = screen.getByRole("link", { name: "GitHub" })
  github.focus()
  await act(async () => fireEvent.keyDown(github, { key: "Escape" }))

  expect(toggle).toHaveAttribute("aria-expanded", "false")
  expect(toggle).toHaveFocus()
  expect(back).toHaveAttribute("inert")
})

test("the back shows the field, its years, the description and the proof", () => {
  const { back } = renderCard(neuroscience)
  expect(back).toHaveTextContent("Cognitive NeurosciencePhD · 2010–2018")
  expect(back).toHaveTextContent("Proof · 4 publications")
  expect(back.querySelectorAll("strong")).toHaveLength(7)
  const links = back.querySelectorAll("a")
  expect(links).toHaveLength(4)
  for (const link of links) {
    expect(link.href).toMatch(/^https:\/\/doi\.org\//)
    expect(link).toHaveAttribute("target", "_blank")
    expect(link).toHaveAttribute("rel", "noopener noreferrer")
  }
})

test("a proof item without a link is plain text; a link to the page stays in the tab", () => {
  renderCard(data)
  expect(screen.getByText("BTData · JAKALA", { selector: "li" })).toBeInTheDocument()
  expect(screen.queryAllByRole("link", { hidden: true })).toHaveLength(0)
})

test("the projects link points to the section above and opens in the same tab", () => {
  renderCard()
  const projects = screen.getByRole("link", { name: "The projects above", hidden: true })
  expect(projects).toHaveAttribute("href", "#projects")
  expect(projects).not.toHaveAttribute("target")
})

test("the track segment and labels are computed from the years", () => {
  // The shared track starts with the earliest field.
  expect(Math.min(...EXPERTISE.map(field => field.years.start))).toBe(TRACK_START)
  // 2010 → end of 2026 is 17 years.
  expect(fieldSpan(software.years, 2027)).toEqual({ left: 64.71, width: 35.29 })
  expect(fieldSpan(data.years, 2027)).toEqual({ left: 47.06, width: 29.41 })
  expect(fieldSpan(neuroscience.years, 2027)).toEqual({ left: 0, width: 47.06 })
  // A year later the open-ended field grows and the others shrink.
  expect(fieldSpan(software.years, 2028)).toEqual({ left: 61.11, width: 38.89 })
  expect(yearsLabel(software.years)).toBe("2021–now")
  expect(yearsLabel(data.years)).toBe("2018–2023")
})
