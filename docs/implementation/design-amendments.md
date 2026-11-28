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
