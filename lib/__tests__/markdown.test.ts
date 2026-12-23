import { renderMarkdown } from "../markdown"

test("headings start at h2: the page's title is the h1", () => {
  expect(renderMarkdown("# One\n\n## Two\n\n### Three\n\n#### Four")).toBe(
    "<h2>One</h2>\n<h2>Two</h2>\n<h3>Three</h3>\n<h3>Four</h3>\n",
  )
})

test("HTML is shown as text and never runs", () => {
  for (const html of [
    "<script>alert(1)</script>",
    '<img src=x onerror="alert(1)">',
    "<aside>\nText\n</aside>",
    "<!-- x -->",
  ]) {
    for (const markdown of [html, `Before ${html} after`, `> ${html}`, `- ${html}`]) {
      const page = document.createElement("div")
      page.innerHTML = renderMarkdown(markdown)
      expect(page.querySelector("script, img, aside")).toBeNull()
      expect(page.textContent).toContain(html.split("\n")[0])
    }
  }
})

test("links: other sites open in a new tab, pages of this site don't", () => {
  expect(renderMarkdown("[a](https://example.com/?a=1&b=2)")).toBe(
    '<p><a target="_blank" rel="noopener noreferrer" href="https://example.com/?a=1&amp;b=2">a</a></p>\n',
  )
  expect(renderMarkdown("[a](/neurolab/)")).toBe('<p><a href="/neurolab/">a</a></p>\n')
  expect(renderMarkdown("[a](mailto:a@example.com)")).toBe('<p><a href="mailto:a@example.com">a</a></p>\n')
  for (const href of [
    "javascript:alert(1)",
    "//example.com",
    "/&#47;example.com",
    "example.com",
    "other-note.md",
    "data:text/html,x",
    "#part",
  ])
    expect(() => renderMarkdown(`[a](${href})`)).toThrow(`not "${href}"`)
  // Also inside other elements.
  expect(() => renderMarkdown("> - **[a](javascript:alert(1))**")).toThrow("a link must start with")
})

test('a quote that starts with "Blooper:" is the Blooper box', () => {
  expect(renderMarkdown("> Blooper: it **broke**.\n>\n> Twice.")).toBe(
    "<aside><p>Blooper</p>\n<p>it <strong>broke</strong>.</p>\n<p>Twice.</p>\n</aside>\n",
  )
  expect(renderMarkdown("> A blooper: no box.")).toBe("<blockquote>\n<p>A blooper: no box.</p>\n</blockquote>\n")
})

test("a code block can be scrolled with the keyboard and keeps its characters", () => {
  expect(renderMarkdown("```js\na < b && <pre>\n```")).toBe(
    '<pre tabindex="0"><code class="language-js">a &lt; b &amp;&amp; &lt;pre&gt;\n</code></pre>\n',
  )
})

test("what the page has no design for is refused", () => {
  expect(() => renderMarkdown("| a |\n|---|\n| b |")).toThrow("no design for tables")
  expect(() => renderMarkdown("![a](/a.png)")).toThrow("no design for images")
  expect(() => renderMarkdown("- [ ] a")).toThrow("no design for to-do lists")
})
