# Approved implementation amendments to v10

The [v10 prototype and test fixtures](../design-handoff/README.md) retain their
original bytes. These decisions supplement the [design and UX specification](../design-handoff/2026-11-20/DESIGN_UX_SPECIFICATION.md).

## 18 November 2026 — Remove constellation discipline notes

Elisa requested removal of the Software Engineering and Data Science descriptive
sentences below the constellation. No discipline should display a note below the
graph. Remove the note element, copy data and associated spacing. Preserve filters,
pressed state, graph rendering, controls and the accessible skills alternative.
The remaining phase-four checks were confirmed as passing by Elisa.

## 18 November 2026 — Equal mobile project card heights

Elisa reported that the Color Picker contribution card is shorter than the other
cards in the mobile carousel. Stretch it to the same grid row height as the two
featured projects at widths up to 800px. Keep its content, illustration, card
width, spacing and desktop compact layout. This overrides v10's mobile
`align-self: start` for that card; the immutable handoff remains unchanged.

## 21 November 2026 — Portfolio review

- **Expertise.** Desktop cards are 265 px high. Fronts show disciplines and
  technologies. Backs highlight key phrases and keep the four Neuroscience DOI
  links in a scrollable desktop body. Mobile faces size to their content. The
  bottom row flips each face independently, with an arrow on either face and a
  smaller discipline icon on the back.
- **Skills Constellation.** The desktop map keeps its proportions. On mobile the
  heading toggles the inline map, with filters above the canvas and rotation,
  zoom, and reset controls below.
- **Journey.** Keep the original chapter borders and use teal chevrons. The
  reviewed chapter subtitles and copy live in `lib/data/chapters.ts`.
- **Contact.** GitHub and LinkedIn precede the email address. All three actions
  use regular 16 px violet text and become bold on hover or keyboard focus.
  Activating the address copies it and shows an “Email copied.” toast after
  success. The address remains selectable for manual copying.

## 25 November 2026 — Software Engineer title

Elisa chose "Software Engineer" over "Software Developer" for the site title,
the meta and social descriptions, and the hero description, which drops
"Experienced" ("Software Engineer with a PhD in Cognitive Neuroscience and a
background in Data Science."). The current Journey chapter role is "Software
Engineer". The Expertise and Journey intros say "software engineering" instead
of "software development". The social preview image
(`docs/brand/og/og-image.svg`) is redrawn in the v10 style with the hero headline and
fragment stack, replacing the earlier Cormorant Garamond design.

## 25 November 2026 — Contact icons, Journey alignment, mobile constellation

- **Contact.** GitHub and LinkedIn show their brand logo before the label, and
  the email address shows a mail icon. The address is now hello@develysverse.com.
  Labels, the external-link arrow and the copy icon stay.
- **Journey.** Chapter text starts directly below the chapter title instead of
  being centered against the illustration, so every chapter has the same gap.
- **Skills Constellation (mobile).** The heading chevron is teal, and the
  section glow is hidden while the map is collapsed (it showed as a thin line).
- **Wordmark.** "develysverse" is always lowercase, including the footer and
  the accessible name of the home link.

## 25 November 2026 — Icon-only links, Journey chips, footer spacing

- **Project links.** Icon-only 44 px buttons: a globe for a website, a puzzle
  piece for a Raycast extension, the GitHub mark for code or a pull request.
  A tooltip on hover or keyboard focus gives the action ("Visit website",
  "View code on GitHub", "View extension on Raycast", "View pull request on
  GitHub"), and the same text is the accessible name. Destinations are unchanged.
- **Contact.** One row of three icon buttons at the bottom right of the section
  (below the lead text on mobile): GitHub, LinkedIn, email, with the
  tooltips "View GitHub profile", "View LinkedIn profile" and "Copy email
  address". The address is no longer shown; if copying fails, the message shows
  it as selectable text. Without JavaScript the address is still shown as text.
- **Journey (desktop).** The chips sit at the bottom of the text column, and
  their bottom edge lines up with the bottom of the illustration.
- **Footer.** More space above it: 120 px on desktop, 80 px on mobile (was 72 and 47).

## 28 November 2026 — Notion Dashboard project

- **Fourth project.** A "Notion Dashboard" card (Web App · End-to-end) comes
  third, after Color Palette Manager and before Color Picker. Its screenshot is
  the public demo's dashboard in the dark theme, 1200 × 750 WebP.
- **Live demo link.** The card has one globe button with the tooltip "View live
  demo", which opens https://notion-dashboard-demo.develysverse.com/ (a demo on
  made-up data). It has no GitHub button because the repository is private.
  "View live demo" joins the allowed project link labels of 25 November 2026.
- **Desktop layout.** Color Picker is no longer compact: the four cards form a
  2 × 2 grid with equal heights in each row. The compact card variant is removed. The mobile carousel keeps all cards
  at the same height (18 November 2026).

## 5 December 2026 — L · Lens redesign

Elisa chose a new design, **L · Lens**, prototyped on 3–5 December 2026 (artboards
"L · Lens (from F, grotesque headlines)", 1440 px, and "L · Lens · mobile hero", 390 px).
It **replaces the visual design of the v10 specification and of the entries above**: colours,
type, layout, the hero art, the project cards, the expertise flip cards, the skills
constellation, the journey accordion and the contact layout. What still holds: the content
in `lib/data/`, the section order and anchors (`#top`, `#projects`, `#expertise`, `#journey`,
`#contact`), and the accessibility requirements (skip link, visible focus, `inert` on hidden
faces, focus management, reduced motion, content readable without JavaScript, axe checks).
Where this entry and an older one disagree, this entry wins.

**Direction.** Dark background, one red accent, heavy grotesque headlines. The design shows
that Elisa combines three fields, confidently and without arrogance.

- **Tokens** (`app/globals.css`). Background `#0d0c0c`, surface `#151313`, lines `#2a2726`
  (stronger `#3a3634`, `#45413f`). Text `#f4f1ec`, body text `#cfcac4`, muted `#a39e98`,
  inactive chapter name `#8b8681`. Red `#ff4d6d` is the only accent; text on red is
  `#14060a`. Measured contrast: red on the background 6.08, dark text on red 6.16, muted on
  the background 7.35, inactive 5.42 (all above WCAG AA 4.5).
- **Type.** Bricolage Grotesque 800 for headlines, project titles, chapter names and the
  wordmark (about −0.045em letter-spacing on large sizes; optical size follows the font
  size). Geist 400–600 for body text. Geist Mono 400–500 for small labels, nav and tags.
  Self-hosted (see `docs/brand/fonts/README.md`). Bricolage has no ↗ glyph: keep that arrow
  in Geist or Geist Mono text.
- **Layout.** Content is at most 1280 px wide including side padding of
  `clamp(24px, 5vw, 72px)`.
- **Header.** Wordmark "develysverse" with a red full stop (a link to the top); nav in Geist
  Mono 12 px: Work, Expertise, Journey, Contact (Work points to `#projects`). On narrow
  screens the four links wrap below the wordmark and stay visible; there is no menu button.
- **Footer.** Mono 11 px on a top border: "© year Elisa Battistoni · develysverse" and
  "Back to top ↑".

**Hero.**

- Red mono eyebrow "Elisa Battistoni · Software Engineer". H1 in three fixed lines,
  `clamp(52px, 7.6vw, 116px)`, line-height 0.95: "Building software / with a scientist's /
  mindset." Paragraph (19 px, max 50ch): "Software Engineer with a PhD in Cognitive
  Neuroscience and a background in Data Science. I spent years measuring where people look.
  Now I build the interfaces they look at." It replaces the v10 hero copy, the two buttons
  and the hero art. Foot row (mono 12 px, top border): "Cognitive Neuroscience 2010–18 → Data
  Science 2018–23 → Software Engineering 2021–now" and "Move the cursor: look closer."
- **Lens, "mirror" behaviour.** The header and hero are drawn twice. The second copy lies
  exactly on top, red with dark text, hidden from assistive technology, ignores the pointer,
  and is clipped to `circle(190px at var(--x) var(--y))`. Only its headline differs:
  "Testing hypotheses / with an engineer's / discipline." A 1 px ring (red at 60 %), 408 px
  across, follows the same point. `--x`/`--y` come from `pointermove` without re-rendering;
  before the first move the lens rests at 69 % / 46 %. Each headline line is its own block
  that never wraps, so the two sentences stay aligned line by line. The lens may cut a word
  in half at its edge; Elisa accepts this for now. The other lens behaviours of the
  prototype (labels, notes, words, fade, focus) are not built. With reduced motion the lens
  does not glide or move on its own.
- **Mobile.** Headline about 56 px, lens radius about 66 px. Below about 640 px both
  headlines use five fixed lines, one word pair per line, so the layers still line up:
  "Building / software / with a / scientist's / mindset." and "Testing / hypotheses /
  with an / engineer's / discipline." The ring is a drag handle (`touch-action: none`): a
  touch that starts on it drags the lens, any other touch scrolls; tapping a word moves the
  lens there. Hint: "Drag the lens, or tap a word." One slow automatic pass over the
  headline about a second after load, skipped with reduced motion.

**Selected work.**

- H2 "Selected work"; on the right, mono "N projects · newest first".
- Left (7 of 12 columns): a numbered list. Each row has the number, the title (Bricolage,
  `clamp(26px, 2.8vw, 38px)`), the category in red mono, the description and an arrow that
  moves on hover. The title is the project's main link and covers the whole row; further
  links (code, pull request) are small mono links under the description. The row under the
  pointer or with keyboard focus gets a red title.
- Right (5 of 12): a sticky 16:10 preview frame showing the active row's image with a
  0.35 s cross-fade, and a mono caption "NN · Title". The first row is active at first.
- No project is featured. Order: Notion Dashboard, Color Palette Manager, Color Picker,
  Brenta Wild Race (last). The list scales to more projects; ClueDiff and Hourglass follow
  in a later change, once their texts, links and screenshots exist.
- Touch and narrow screens: no hover preview; each row shows its own image.
- Details agreed while building it (5 December 2026): "touch and narrow" means up to 900 px
  or any screen without hover (`(hover: none)`), so a tablet in landscape gets the row images
  too. The title link covers the row through a `::after` layer, and the secondary links sit
  above it, so links are never nested; the focus ring goes round the whole row. The preview is
  `aria-hidden` (it repeats the active row), and the row images carry the alt text. Categories
  are in sentence case. Main links: Notion Dashboard the live demo, Color Palette Manager the
  Raycast store, Color Picker the pull request (it is a contribution), Brenta Wild Race the
  website; secondary links "Pull request", "Raycast store" and "Code". The preview frame is
  16:10, the screenshots' own ratio, so none is cropped (the prototype's 16:11 frame cut about
  4.5 % off each side).

**Expertise.**

- H2 "Three fields, / one engineer."; on the right, mono "Open a lens to look closer".
- Three cards (min-height 500 px): Software Engineering (red border, "01 · primary
  focus"), Data Science ("02"), Cognitive Neuroscience ("03 · PhD"). Front: label, title
  (40 px), the essentials line in mono, and a 6 px track from 2010 to now with a red segment
  for the field's years (2021–now, 2018–2023, 2010–2018), computed from the data.
- Back: a red layer over the whole card that opens as a growing circle from a round 48 px
  button at the top right (0.65 s). The button shows "+" in red when closed and "×" in dark
  when open. Back content: mono label (field and years), the existing back description with
  its bold phrases, and a footer: Software "Proof" with "The projects above ↑" (to
  `#projects`) and "GitHub ↗"; Data "Where" with "BTData · JAKALA"; Neuroscience "Proof ·
  4 publications" with the four DOI links.
- The hidden face is `inert`, focus moves to the right place after opening and closing,
  and without JavaScript the back text is shown below the front.
- **The skills constellation is retired**, with its data and tests.
- Details agreed while building it (5 December 2026): one toggle button per card, named
  "Details: <field>" with `aria-expanded`, sits between the two faces in the page order. Focus
  stays on it after opening and closing, so the next Tab goes into the open back; Escape inside
  the back closes it and returns focus to the button. When closing, the button turns red only
  once the shrinking circle has left it. The two faces share one grid cell, so a card is as
  tall as its taller face and the back never scrolls inside it (all three cards in a row get
  the tallest height). The track runs from the earliest field's start to the end of the build
  year; an end year counts up to its start (2018–2023 is 5 of 17 years in 2026). Up to
  1180 px the three columns use 24 px padding, a smaller title and a button 16 px from the
  corner. Up to 900 px the cards stack in one column, at least 360 px tall, with the title
  56 px below the label. Without JavaScript the hint is hidden (there is nothing to open).

**Journey.**

- H2 "A non-linear journey".
- Left (4 of 12): the five chapters as tabs (arrow keys move between them): year in mono,
  chapter name in Bricolage 26 px, a 2 px left border, red when selected. On narrow
  screens the tabs become a horizontal strip above the panel.
- Right (8 of 12, min-height 430 px): a 2010 → now track whose red segment slides to the
  chapter's years, "NN · years · chapter" in red mono, the role as a large heading, the
  organisation, the paragraphs and the tags as pill chips. "The Present" is selected at
  first. All texts come from `lib/data/chapters.ts`. Without JavaScript every chapter is
  shown. The journey illustrations are removed.
- Details agreed while building it (5 December 2026): the tabs follow the WAI-ARIA tabs
  pattern with selection following focus: arrow keys in both directions (wrapping), Home and
  End; only the selected tab is in the Tab order, and the panel is the next Tab stop. The
  track is computed from the data: each chapter runs from its start year to the next
  chapter's start (so 2021–2023 reaches 2024, as in the prototype), the last one to "now",
  the end of the year the site is built (the same rule as the Expertise tracks, so the bars
  agree). The intro paragraph is dropped (H2 only). "Narrow"
  means up to 900 px: the strip scrolls sideways without a scrollbar (it would look like a
  second track), chapter names are 20 px, the selected tab has a red bottom border and is kept
  in view. The server renders the JavaScript state (one panel shown); without JavaScript a
  `scripting: none` media query hides the tabs and the track and shows every panel, so the
  page doesn't shift when it hydrates.

**Contact.**

- H2 "Let's build something together." (very large, max 11ch), the existing paragraph,
  the email address as a red pill (dark text) that copies the address and confirms with
  the existing toast, and GitHub and LinkedIn as underlined mono links. Then the footer.
- Details agreed while building it (5 December 2026): the paragraph uses the prototype's
  wording, "Open to freelance work, software collaborations, and projects that connect
  technology, data and neuroscience." (not the v10 one). The H2 is
  `clamp(54px, 8.2vw, 128px)` and stays three lines down to 320 px. The pill (Bricolage 800,
  `clamp(20px, 2.2vw, 30px)`) turns off-white on hover; its focus ring is the red outline
  4 px outside it. The links open in a new tab, like every other external link on the
  site. Up to 520 px the pill takes the full width (17–20 px text) and the links get their
  own row; between 521 and about 580 px they wrap below the pill when the row is too short.
  The toast keeps its timing (2.5 s) and motion, in Lens colours: surface background, red
  border, mono 13 px. Without JavaScript the same pill shows the address as selectable
  text. The v10 icons, their tooltips and the section kicker are removed.

**Brand** (agreed with Elisa while building it; no prototype existed).

- Favicon and app icons: a dark "d" (Bricolage Grotesque 800) inside the red lens disc on
  `#0d0c0c`, chosen over "d." because it stays recognisable at 16 px in a tab. The glyph is
  drawn as paths, so the icon needs no font.
- Wordmark: "develysverse" with the red full stop, exactly as in the header, as path SVGs for
  dark and light backgrounds. The v10 logos (Space Grotesk, OKLCH colours) are removed.
- Social preview (1200×630): the mono eyebrow, the three-line hero headline and the lens over
  line 2, which reads "with an engineer's" in dark text on red. Only that line is mirrored:
  with all three lines, the half-words at the lens edge were unreadable at thumbnail size.
  The path line, a hairline, the wordmark and the domain close the card.

## 5 December 2026 — Hero subtitle, Scorcio, ClueDiff and Hourglass

- **Hero subtitle.** "I spent years measuring where people look. Now I build the interfaces
  they look at." read as frontend-only. It becomes "Years of research on visual perception and
  attention taught me how people read a screen. Now I build what’s on it, end to end, and what
  runs behind it." The first sentence stays, so the meta description and the social preview
  don't change.
- **Scorcio.** The Notion Dashboard project is renamed Scorcio (title, id, alt text). Link,
  description and screenshot stay for now; the image file keeps its old name.
- **Two more projects.** Selected work lists six projects, newest first: ClueDiff, Hourglass,
  Scorcio, Color Palette Manager, Color Picker, Brenta Wild Race. ClueDiff and Hourglass link
  to their product pages, with "Code" to their public repositories. Their screenshots are
  the top of each product page at 1200 × 750 in dark mode, captured with Playwright and
  converted to WebP with `sharp` (no metadata).
- **Secondary link names.** With three "Code" links, each secondary link adds its project's
  name for screen readers only ("Code for ClueDiff", "Pull request for Color Palette Manager");
  the visible text stays short. ClueDiff's "ask why" is planned, so its description says it
  comes next.

## 6 December 2026 — Scorcio link

- **Scorcio.** The project moved to https://scorcio.develysverse.com/ (product page at `/`, the
  demo at `/demo/`); the old notion-dashboard-demo address no longer serves it. The title links
  to the product page, like ClueDiff and Hourglass. Description and screenshot stay for now.

## 7 December 2026 — Scorcio preview

- **Scorcio.** The screenshot shows the product page the row links to, not the dashboard:
  the top of https://scorcio.develysverse.com/ at 1200 × 750, captured with Playwright and
  converted to WebP with `sharp` (no metadata), as `project-scorcio.webp`. The product page
  has no dark theme, so the capture is light. The old dashboard screenshot
  (`project-notion-dashboard.webp`) is removed. The description stays.

## 8 December 2026 — WattFrame

- **WattFrame.** New first row in Selected work (newest first): the Android indoor cycling
  app, linking its product page https://wattframe.app/ and its code. The screenshot is the
  top of the product page at 1200 × 750 in dark mode, captured with Playwright and converted
  to WebP with `sharp` (no metadata), as `project-wattframe.webp`.

## 22 December 2026 — Selected work in two groups

- **Groups.** "Work tools" (ClueDiff, Hourglass, Scorcio, Color Palette Manager, Color Picker)
  and "Sport" (WattFrame, Brenta Wild Race), newest first in each, numbered across both. Each
  has its name and count over it. The note on the right reads "7 projects · newest first in each
  group".
- **Compact rows.** Two lines: title and category, then a one-line summary and the secondary
  links; one column up to 700 px. The summaries are drafts for Elisa to rewrite.
- **Preview.** Under the screenshot, the number and title and the project's full description. It
  keeps the last project when the pointer or focus leaves the list; only the row under the pointer
  or with focus is red.
- **Narrow and touch** (up to 900 px, or no hover). No preview; only the first row of each group
  shows its screenshot (at most 720 px wide) and its full description in place of the summary.
  The other rows carry the full description for screen readers only.
- **Removed.** Brenta Wild Race's mobile screenshot (`project-brenta-mobile.webp`): no row
  shows it any more.
- **Not yet.** The NeuroLab and "I, me and AI" doors under the list come with their own pages.

## 22 December 2026 — NeuroLab page and its door

- **Page `/neurolab/`.** Cognitive neuroscience projects, one row each ("Lens rows"): a line drawing
  in a 220 px lens, then the kind, name, question, one sentence, status, and what it shows and
  doesn't show. Order set by hand in `lib/data/neurolab.ts`; the number is the position. The count
  line and the kinds come from the data. Up to 900 px the lens is 140 px and the evidence moves under
  the text; up to 640 px one column with a 112 px lens.
- **Links.** A project opens nothing until it has a public demo or public source: then `links` shows
  "Open demo ↗" or "Source ↗" under the status. Never a private repository.
- **Drawings.** Inline SVG in `components/neurolab/drawings.tsx`, token colours only, no words, invented
  data only. A project without one shows its number in a grey ring. Texts and drawings are drafts.
- **Page frame** (`components/frame/`), for every page but the homepage: skip link, header with links to
  `/#projects` and so on, "← Selected work" above the title and again after the content, footer.
  `PageTitle` is the title block of a landing page. The hero lens stays a homepage feature.
- **Door.** At the end of Selected work, alone at full width: accent border, surface background, the title
  as the link over the whole door, a decorative red disc (176 px; 80 px above the text up to 640 px).
  Hover and focus turn the title red and scale the disc to 1.06; the focus ring goes round the door.
  "7 projects" doesn't count it. A second door shares the row once there is an "I, me and AI" note.
- **`trailingSlash: true`.** Each page is written as `<route>/index.html`, which GitHub Pages needs to
  serve `/neurolab/`; it redirects `/neurolab` there.

## 22 December 2026 — "I, me and AI": the notes pages and their door

- **Rules by number of notes.** None: no door, page, menu link or sitemap entry, and the NeuroLab door
  stays alone at full width. From 1: two doors and the pages. From 3: "Notes" in the header menu, between
  Journey and Contact, marked as the current page on the notes pages. Never a schedule, a "next note" or
  an empty slot.
- **Doors.** NeuroLab first, then the notes: equal columns and heights, gap 24 px, padding 36 px, title
  `clamp(32px, 3.8vw, 54px)`, disc 112 px; stacked up to 900 px; up to 640 px padding 24 px and the disc
  (80 px) above the text. The last line is "Latest:" and the newest note's title.
- **Landing page `/notes/`.** The page frame and `PageTitle`. The newest note is large, with a 168 px disc
  that names its kind (96 px above the text up to 640 px); the earlier ones are rows: date and reading time,
  kind, title, summary.
- **Title.** "/aɪ/, me and AI": "/aɪ/" in Geist Mono at 0.6 of the title's size, in the accent. Screen
  readers, the browser tab and links get "I, me and AI" in one piece. No lens effect on the titles of these
  pages. Geist Mono has no "ɪ", in the original either: that letter comes from the system's monospace font,
  as on the design boards.
- **Article page `/notes/<note>/`.** A 200 px rail that stays in view (disc 132 px, kind, date, reading
  time) and a text column of at most 680 px. Up to 900 px the rail is a row above the title. The way back
  leads to the notes; at the end, the earlier note and all notes. The first note has only the second link.
- **Code blocks** use 14 px, as the design's specs say; its boards drew them at 12.3 px.
- **Not in the design, chosen here:** smaller headings (22 px), numbered lists, plain quotes (a line on
  the left), bold and italic. Pictures, tables and to-do lists have no design: the build refuses them.
- **Content.** One Markdown file per note (`content/README.md`), turned into HTML at build time. HTML in a
  note shows as text. Reading time: 200 words a minute.

## 23 December 2026 — "/aɪ/, me and AI" everywhere, and two doors that say "Coming soon"

This entry replaces two rules of 22 December: "I, me and AI" in links and the browser tab, and no door or
page without a note.

- **Name.** "/aɪ/, me and AI" wherever the full name shows: titles, links, the browser tab and shared
  links. The last letter between the slashes is "ɪ" (U+026A). In titles and in the link at the end of a
  note "/aɪ/" keeps its smaller size and accent; in the 12 px way back it looks like the words around it.
  Screen readers still get "I, me and AI" once, in one piece; only the browser tab is read as written. The
  header menu keeps its short "Notes".
- **Subtitle.** "An ongoing investigation into whether I’m making my work easier or just building more
  tools." On the landing page, its open door and in the page's description.
- **Two doors, always.** NeuroLab and the notes share the row, in the layout for two doors; the single door
  at full width is gone.
- **A closed door** shows its label without "· its own page", its name and "Coming soon" on the red disc: no
  description, link, keyboard stop or hover effect, and a grey border instead of the accent. The disc grows
  with enlarged text.
- **When a door opens.** Notes: by itself with the first note. NeuroLab: when `doorOpen` in
  `lib/data/neurolab.ts` is set to `true`. An open door is as designed on 22 December.
- **The pages behind a closed door** exist at their address, but aren't in the sitemap and carry `noindex`.
  Without a note `/notes/` shows its title, its subtitle and "Coming soon". `/neurolab/` is complete.

## 23 December 2026 — ClueDiff preview and text, Scorcio code link

- **ClueDiff preview.** The product page was redesigned: the screenshot is taken again, the same way
  as on 5 December (top of https://cluediff.com/, 1200 × 750, dark, WebP without metadata). The alt text
  stays: the headline is the same and still set as a side-by-side diff.
- **ClueDiff description.** "Ask why" now exists on the product page, so "asking them why comes next"
  becomes "select a line and ask why".
- **Scorcio.** Its repository is public, so the row has a "Code" link like the others.

## 26 December 2026 — The first note, "A sample size of one"

Elisa approved a design of its own for the first note (`/notes/a-sample-size-of-one/`); every other
note keeps the page of 22 December. Code: `components/notes/prologue/`.

- No disc. Elisa Battistoni, linked to the homepage, sits above kind, date and reading time, in a
  rail that doesn't stick. The title is on two lines, "A sample" and "size of one", with the italic
  summary under it.
- Five phrases show in Elisa's handwriting: "n = 1" (red) beside the title, "Well, that was last
  year." (white), the question (red, split after "us" when its column is 35rem or narrower), and
  "But that would be selective reporting." (white, split before "selective" at 585px and below).
- The question stands between two hairlines. Its condition and the thought "Did it really get that
  right?" are in real Geist italic.
- The note ends with "Selected work" and "All notes".
- The words stay in the page as text. Each picture has the same words as its description: they're
  read once, and they show if a picture doesn't load. Print and forced colours show the text.

## 31 December 2026 — "Start here" on the notes page

This changes the landing page of 22 December. The prologue, "A sample size of one", stays in reach
however many notes follow it.

- **From two notes on.** A link under the subtitle, above the count line: "Start here" (12 px mono,
  muted), the prologue's title (16 px Geist, medium) and a red arrow, 44 px high. The title turns red on
  hover and focus. The newest of the other notes is the large one, and the prologue isn't listed again.
  "Earlier notes" shows only when it has a note.
- **The prologue alone** is the large note, with "Start here" in place of "Latest note".
- **Without the prologue** the page is as before.
- Only this page changes. The count line, the door, the menu, the links between notes and the sitemap use
  every note.

## 31 December 2026 — The second note, "Writing code I’m not writing"

Elisa approved a design of its own for the second note (`/notes/writing-code-im-not-writing/`), on the
frame of the first one: rail, 680 px column, italic summary, sizes and breakpoints. Code:
`components/notes/writing-code/`; `design.ts` finds each styled paragraph by its words.

- The title is on two lines, "Writing code" and "I’m not writing", and shrinks with its column so that
  each line stays whole. Nothing beside it.
- "Did you generate this code using AI?" comes twice, in the same italic between two hairlines; the
  quotation marks only the first time.
- Two red accents: the first "74" and the last answer. A short plain sentence closes the note.
- Three phrases show in Elisa's handwriting: "How times change." and "And why did it change that bit?"
  (white; the second split after "it" when its column is narrower than 23rem), and "Yes." (red, written in
  capitals). Their words stay in the page as text, with the same fallbacks as in the first note; both use
  `components/notes/ink.ts` and `InkFallback.tsx`.
- The note ends with "Earlier note" and "All notes". In print these links, the header, the way
  back and the footer are left out.
