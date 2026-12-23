import { Marked, Renderer, type Tokens } from "marked"
import { assetUrl } from "./assets"

const BLOOPER = /^blooper:\s*/i

const marked = new Marked({
  // HTML in a note is shown as text, never run: without these two rules marked treats it as words.
  tokenizer: { html: () => undefined, tag: () => undefined },
  renderer: {
    // The page's title is the h1. Notion's "Heading 1" and "Heading 2" both become section headings.
    heading({ tokens, depth }) {
      const tag = depth <= 2 ? "h2" : "h3"
      return `<${tag}>${this.parser.parseInline(tokens)}</${tag}>\n`
    },
    // A long line scrolls inside its box: with a tab stop, keyboards can scroll it too.
    code(token) {
      return Renderer.prototype.code.call(this, token).replace("<pre>", '<pre tabindex="0">')
    },
    link(token) {
      const html = Renderer.prototype.link.call(this, token)
      return /^https?:/i.test(token.href) ? html.replace("<a ", '<a target="_blank" rel="noopener noreferrer" ') : html
    },
    // A quote that starts with "Blooper:" is the Blooper box.
    blockquote(token) {
      const first = (token.tokens[0] as Tokens.Paragraph | undefined)?.tokens?.[0]
      if (first?.type !== "text" || !BLOOPER.test(first.text)) return Renderer.prototype.blockquote.call(this, token)
      first.text = first.text.replace(BLOOPER, "")
      return `<aside><p>Blooper</p>\n${this.parser.parse(token.tokens)}</aside>\n`
    },
  },
})

/** Turns a note's Markdown into HTML. Throws on what the article page has no design for. */
export function renderMarkdown(markdown: string) {
  const tokens = marked.lexer(markdown)
  marked.walkTokens(tokens, token => {
    if (token.type === "image" || token.type === "table")
      throw new Error(`the page has no design for ${token.type}s yet`)
    if (token.type === "list_item" && token.task) throw new Error("the page has no design for to-do lists yet")
    if (token.type === "link") {
      if (/^\/(?![/&])/.test(token.href)) token.href = assetUrl(token.href)
      else if (!/^(https?:\/\/|mailto:)/i.test(token.href))
        throw new Error(`a link must start with https://, mailto: or / (a page of this site), not "${token.href}"`)
    }
  })
  return marked.parser(tokens)
}
