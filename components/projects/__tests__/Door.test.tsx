import { render, screen } from "@testing-library/react"
import Door from "../Door"

test("a closed door says Coming soon and opens nothing", () => {
  const { container } = render(<Door label="A label" title="A name" />)
  expect(screen.getByText("A label")).toBeVisible()
  expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("A name")
  expect(screen.getAllByText("Coming soon")).toHaveLength(1)
  expect(screen.getByText("Coming soon").closest("[aria-hidden]")).toBeNull()
  expect(container.querySelectorAll("a, button, [tabindex]")).toHaveLength(0)
})

test("an open door is one link named by its title, with the design's texts", () => {
  const open = { href: "/page/", description: "What it is.", note: "5 projects", disc: ["Look", "closer"] } as const
  render(<Door label="A label" title="A name" open={open} />)
  expect(screen.getByText("A label · its own page")).toBeVisible()
  expect(screen.getByRole("link", { name: "A name" })).toHaveAttribute("href", "/page/")
  expect(screen.getByText("What it is.")).toBeVisible()
  expect(screen.getByText("5 projects")).toBeVisible()
  expect(screen.getByText(/Look\s*closer/)).toHaveAttribute("aria-hidden", "true")
  expect(screen.queryByText("Coming soon")).toBeNull()
})
