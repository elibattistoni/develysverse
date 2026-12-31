# Notes for "/aɪ/, me and AI"

Each file in `content/notes/` is one note. Without a file there, the door on the homepage and the page
`/notes/` say "Coming soon"; the first note opens them.

## Add a note

1. Make a new file in `content/notes/`. Its name becomes the web address: `my-first-note.md` is
   published at `/notes/my-first-note/`. Use small letters, numbers and hyphens, and don't rename it
   once it's published.
2. Start the file with these lines, then write or paste the text under the second `---`:

   ```
   ---
   title: The title of the note
   kind: thought
   date: 2027-02-11
   summary: One or two sentences: what happened and what changed.
   ---

   The text starts here.
   ```

   - `kind` is `thought`, `experiment` or `blooper`.
   - `date` is year-month-day. The newest note is the large one, except the first
     note once there are others: that one is the "Start here" link.
   - No quotation marks around the values: they would show on the page.
3. Look at it with `npm run dev`, at http://localhost:3000/notes/. After a change, reload the page (a
   new note can need a second reload). A mistake in the file shows as a message that names the file and
   what to fix.

The reading time, the door on the homepage, the menu link (from three notes) and the sitemap follow by
themselves.

`a-sample-size-of-one.md` opens the series: from two notes on, `/notes/` links to it as "Start here" and
lists the others. It has a design of its own, with five phrases in handwriting
(`components/notes/prologue/ink.ts`). Changing one of them, the title or the words that open the
question stops the build until the page's code follows.

`writing-code-im-not-writing.md` has a design of its own too (`components/notes/writing-code/design.ts`):
the build stops when the title, a phrase in handwriting or the first words of a paragraph with its own
style change.

## What the text can hold

| You write | You get |
|---|---|
| an empty line | a new paragraph |
| `## Heading` (or `#`), `### Smaller heading` | headings |
| `**bold**`, `*italic*`, `` `code` `` | bold, italic, code |
| `[words](https://example.com)` | a link; other sites open in a new tab |
| `[words](/neurolab/)` | a link to a page of this site |
| `- item`, `1. item` | lists |
| three backticks on a line before and after | a block of code |
| `> Blooper: what went wrong` | the red "Blooper" box |
| `> words` | a quote |

Text copied from Notion uses the same signs. Pictures, tables and to-do lists have no design yet: the
site refuses to build and says so. HTML shows as plain text.

## Before it goes public

This repository is public, and a note is public as soon as it's pushed, before the site is deployed.
Keep out private repo names, computer names, paths, secrets, anything from an employer, and the rest of
the safety list in the project brief.

## Sample notes

`content/sample-notes/` holds three placeholders. They appear only with `npm run dev` and only until
there is a real note; `NOTES_SAMPLES=1 npm run dev` (or `0`, `2`, `3`) sets how many. They are never
published on the site. After `NOTES_SAMPLES=0`, restart the server when you add the first note.
