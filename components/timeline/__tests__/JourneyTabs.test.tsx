import { act, fireEvent, render, screen } from "@testing-library/react"
import { CHAPTERS } from "@/lib/data/chapters"
import { consecutiveSpans, startYear } from "@/lib/timeline"
import JourneyTabs from "../JourneyTabs"

const spans = consecutiveSpans(
  CHAPTERS.map(chapter => startYear(chapter.year)),
  2027,
)

beforeAll(() => {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  })
})

function renderTabs() {
  render(<JourneyTabs chapters={CHAPTERS} spans={spans} />)
  return screen.getAllByRole("tab")
}
const selected = () => screen.getByRole("tab", { selected: true })

test("selects the present chapter at first, with one tab in the Tab order and one panel shown", () => {
  const tabs = renderTabs()
  expect(tabs.map(tab => tab.textContent)).toEqual(CHAPTERS.map(chapter => `${chapter.year} ${chapter.chapter}`))
  expect(selected()).toHaveTextContent("The Present")
  expect(tabs.filter(tab => tab.tabIndex === 0)).toEqual([selected()])
  const panel = screen.getByRole("tabpanel")
  expect(panel).toHaveAccessibleName("2024–Present The Present")
  expect(selected()).toHaveAttribute("aria-controls", panel.id)
  expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("Software Engineer")
  expect(screen.getByRole("tablist")).toHaveAttribute("aria-orientation", "vertical")
})

test("arrow keys wrap around, Home and End jump, and focus follows the selection", () => {
  const tabs = renderTabs()
  fireEvent.keyDown(selected(), { key: "ArrowDown" })
  expect(selected()).toBe(tabs[0])
  expect(tabs[0]).toHaveFocus()
  fireEvent.keyDown(tabs[0], { key: "ArrowUp" })
  expect(selected()).toBe(tabs[4])
  fireEvent.keyDown(tabs[4], { key: "Home" })
  expect(selected()).toBe(tabs[0])
  fireEvent.keyDown(tabs[0], { key: "ArrowRight" })
  expect(selected()).toBe(tabs[1])
  fireEvent.keyDown(tabs[1], { key: "ArrowLeft" })
  expect(selected()).toBe(tabs[0])
  fireEvent.keyDown(tabs[0], { key: "End" })
  expect(selected()).toBe(tabs[4])
  expect(tabs[4]).toHaveFocus()
  expect(tabs.filter(tab => tab.tabIndex === 0)).toEqual([tabs[4]])
})

test("other keys and shortcuts with a modifier are left to the browser", () => {
  const tabs = renderTabs()
  for (const init of [
    { key: "Tab" },
    { key: "toString" },
    { key: "ArrowLeft", altKey: true },
    { key: "End", metaKey: true },
  ]) {
    const event = new KeyboardEvent("keydown", { ...init, bubbles: true, cancelable: true })
    tabs[4].dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    expect(selected()).toBe(tabs[4])
  }
})

test("a tab that gets focus any other way is selected too", () => {
  const tabs = renderTabs()
  act(() => tabs[2].focus())
  expect(selected()).toBe(tabs[2])
  expect(screen.getByRole("tabpanel")).toHaveAccessibleName("2018–2021 The Bridge")
  expect(tabs.filter(tab => tab.tabIndex === 0)).toEqual([tabs[2]])
})

test("a click shows that chapter and moves the track's segment to its years", () => {
  const tabs = renderTabs()
  fireEvent.click(tabs[2])
  expect(selected()).toBe(tabs[2])
  expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("Data Scientist")
  expect(screen.getByRole("tabpanel")).toHaveTextContent("03 · 2018–2021 · The Bridge")
  const segment = document.querySelector<HTMLElement>("[aria-hidden='true'] span[style]")!
  expect(segment.style.left).toBe("47.06%")
  expect(segment.style.width).toBe("17.65%")
})
