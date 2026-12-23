# develysverse: project instructions for coding agents

This is the single instruction file for every coding agent (Codex reads it directly,
Claude Code reads it through `CLAUDE.md`). Keep agent-specific files as thin pointers.

## What this project is

Elisa Battistoni's personal portfolio: a software engineer with a PhD in Cognitive
Neuroscience and a background in Data Science. A static site that tells her story, deployed at
https://develysverse.com: the homepage, NeuroLab (her neuroscience projects) and the notes
"/aɪ/, me and AI".

## Design authority

- Current design: the "L · Lens" redesign, the 5 December 2026 entry in
  `docs/implementation/design-amendments.md` (newer entries win). The v10 specification
  `docs/design-handoff/2026-11-20/DESIGN_UX_SPECIFICATION.md` still holds where the
  amendments don't change it.
- The v10 prototype and its source assets are listed in `docs/design-handoff/README.md`.
- **Never regenerate or edit `docs/design-handoff/`**, including `visual-references/`.
  QA output goes to `test-results/revision-2026-11-20/` and `playwright-report/revision-2026-11-20/`.
- Real-device, native Safari and screen-reader checks remain release gates.
- When code and this file disagree, the code and the design documents win. Fix this file.

## Tech stack

- **Next.js 16** (App Router) with `output: "export"` in `next.config.mjs`: a fully static
  site, no server code. Keep it that way; it is a large part of the security model.
- **React 19**, **TypeScript** (strict). TypeScript 7 provides the `tsc` CLI through the
  `@typescript/native` alias; the `typescript` alias is Microsoft's TypeScript 6 compatibility
  API used by ESLint, Next and Jest. Don't "fix" these aliases.
- **CSS Modules** per component plus design tokens in `app/globals.css`. No CSS framework and
  no reset: the styles start from browser defaults.
- **No animation library.** The hero lens, the Expertise cards and the Journey tabs use CSS
  transitions and a little React state.
- **Fonts:** Bricolage Grotesque (headlines), Geist (body) and Geist Mono (labels), self-hosted as
  WOFF2 in `app/fonts/` via `app/fonts/fonts-woff2.css`. Only 3 runtime dependencies: `next`,
  `react`, `react-dom`. `marked` (devDependency) turns the notes into HTML in `lib/markdown.ts`, at
  build time and in `npm run dev`, never in the browser.
- Toolchain: Node 26.13.1 (`.nvmrc`), npm 12.2.3. Exact versions in `package.json`, no `^`/`~`.

## Page structure

`app/page.tsx` renders, in order:

| Anchor | Component | Content source |
|---|---|---|
| `#top` | `components/nav/Nav.tsx` (the header) | inline copy |
| (first in `#main`) | `components/hero/HeroSection.tsx` | `lib/data/hero.ts` |
| `#projects` | `components/projects/ProjectsSection.tsx`, `WorkIndex.tsx`, `Door.tsx` | `lib/data/projects.ts`; the doors: `neurolab.ts`, `notes.ts` |
| `#expertise` | `components/expertise/ExpertiseSection.tsx`, `ExpertiseCard.tsx` | `lib/data/expertise.ts` |
| `#journey` | `components/timeline/TimelineSection.tsx`, `JourneyTabs.tsx` | `lib/data/chapters.ts` |
| `#contact` | `components/contact/ContactSection.tsx`, then `Footer.tsx` | inline copy |

The header has plain anchor links to the sections, and "Notes" (to `/notes/`) from the third
note; the wordmark is text. After the footer,
`components/hero/HeroLens.tsx` draws a decorative copy of the header and hero inside the red
lens (`aria-hidden`; the mirror headline comes from `lib/data/hero.ts`).
The 2010 → now tracks of Expertise and Journey share one rule in `lib/timeline.ts`.
Content lives in `lib/data/*.ts`, the notes in `content/notes/`: change copy there, not in
components.

### Other pages

- `/neurolab/`: `app/neurolab/page.tsx`, content in `lib/data/neurolab.ts`, drawings in
  `components/neurolab/drawings.tsx`.
- `/notes/` and `/notes/<slug>/`: `app/notes/` and `components/notes/`. Each note is a Markdown file
  in `content/notes/`, read by `lib/notes.ts`; how to write one: `content/README.md`. The page of
  one note is `page.notes.tsx`: `next.config.mjs` counts that ending as a page only when there is a
  note (or a sample, in development), because a static export refuses a `[slug]` page without entries.
- Each has a door at the end of Selected work. A closed door says "Coming soon" and opens nothing;
  its page still exists, but is `noindex` and not in the sitemap. NeuroLab opens with
  `doorOpen: true` in `lib/data/neurolab.ts`, the notes with the first note.
- Every page but the homepage uses `components/frame/PageFrame.tsx`. A new page sets its own
  metadata and gets an entry in `app/sitemap.ts`.
- `trailingSlash: true` stays: GitHub Pages needs `<route>/index.html`. Links between pages end with
  a slash and go through `assetUrl()`.

## Design tokens

Defined on `:root` in `app/globals.css`. Use the variables, never hard-coded colours.

- Background `--bg: #0d0c0c`, surface `--surface: #151313`, lines `--line`, `--line-strong`,
  `--line-stronger`.
- Text `--text: #f4f1ec`, body copy `--body-text: #cfcac4`, muted `--muted: #a39e98`,
  inactive `--inactive: #8b8681`.
- One accent: `--accent: #ff4d6d` (red), with `--on-accent: #14060a` for text on it.
- Type `--display`, `--body`, `--mono`; layout `--container: 1280px`, `--gutter`, `--section-gap`.
- A global `prefers-reduced-motion` rule disables animation; keep new motion compatible with it.

## Implementation notes

- Interactive components are client components (`"use client"`): `HeroLens`, `WorkIndex`,
  `ExpertiseCard`, `JourneyTabs`, `CopyEmail`.
- Content must stay readable without JavaScript: `hooks/useHydrated.ts` switches the Expertise
  toggles and the copy button on, and `@media (scripting: none)` shows every Expertise back and
  every Journey chapter. Without JavaScript the email address stays visible and selectable.
- Accessibility is a requirement, not polish: keep the skip link, visible focus, `inert` on the
  hidden card face, focus on the toggle after a card opens or closes, the WAI-ARIA tabs in
  Journey, and the axe checks in `tests/e2e/release.spec.ts`.
- Public asset URLs go through `assetUrl()` in `lib/assets.ts` (optional `NEXT_PUBLIC_BASE_PATH`).
- ESLint `react/no-unescaped-entities` is active: use `&apos;` for apostrophes in JSX text.
- Every `target="_blank"` link needs `rel="noopener noreferrer"`.
- A Content Security Policy meta tag in `app/layout.tsx` (production builds only) allows scripts,
  styles, images, fonts and requests from this site only. Anything loaded from another host
  (fonts, analytics, embeds, APIs) is blocked until the policy is updated on purpose.
- **Only deploy what the site uses.** Everything in `public/` is published. Design sources live in
  `docs/brand/`: the wordmarks and `build_logos.py` (draws them and the favicon `app/icon.svg`) in
  `logo/`, the social preview source in `og/`, font subsetting notes in `fonts/`. Original v10
  assets and TTF fonts are in `docs/design-handoff/`. Keep the OFL licence texts of the fonts in
  `public/assets/fonts/` (the WOFF2 files themselves are bundled from `app/fonts/`).

## Commands

```bash
npm ci                 # install exactly what package-lock.json says
npm run hooks          # once per clone: turn on the pre-commit hook (.githooks/)
npm run dev            # local dev server (NOTES_SAMPLES=0 to 3 sets the number of sample notes)
npm run typecheck      # tsc --noEmit
npm run lint           # ESLint
npm run format         # Prettier: format everything (format:check only checks; CI runs it)
npm test               # Jest unit tests
npm run build          # static export to ./out
npm start              # serve ./out at http://127.0.0.1:4173
npm run test:e2e       # Playwright on ./out, port 4174 (needs: npx playwright install chromium firefox webkit)
npm run og             # rebuild public/og-image.png from docs/brand/og/og-image.svg
npm run icons          # render app/icon.svg to the Apple touch icon and the manifest icons
```

- **Don't run `npm run build` while `npm run dev` is running.** Both use `.next/`, and the dev
  server starts returning 404s.
- Build before `npm run test:e2e`: it serves `./out`. It also builds two copies of the site with
  sample notes and serves them on the test port + 100 and + 200. To run two worktrees' e2e at the
  same time, give one another port: `E2E_PORT=4175 npm run test:e2e`.
- Sample notes (`content/sample-notes/`) show only in `npm run dev`: by default three until there is
  a real note, then none; `NOTES_SAMPLES` overrides this.
- Before a PR that changes the UI, run `npm run build` and `npm run test:e2e` locally. CI runs
  all four projects: `chromium`, `webkit`, `firefox` and `touch-chromium`.
- After real changes, run typecheck, lint and test, then review your own diff.

## Deployment

- GitHub Pages with the custom domain `develysverse.com` (`public/CNAME`, verified on GitHub).
- A merge to `main` publishes nothing. The site goes live only when the deploy workflow
  (`.github/workflows/deploy.yml`) is started by hand; it checks, builds and publishes `main`.
- An agent may start it only after Elisa's OK for that deploy, and first shows her what would go
  live. The steps to publish, to see what isn't live yet and to go back: `README.md`, "Publishing".
- After changing the title, description or `docs/brand/og/og-image.svg` (then `npm run og`), run
  https://www.linkedin.com/post-inspector/ on the URL once deployed. LinkedIn's Featured section
  caches the OG data when a link is added: if the card is stale, delete the Featured entry and add it again.

## Working conventions

- **Never push, merge or deploy without Elisa's explicit approval** of that push, merge or deploy.
  Work on a branch and commit locally. With her OK, an agent may push the branch, open the
  PR and merge it; `main` only accepts merged PRs (the `protect-main` ruleset).
- **No AI co-author trailers** (`Co-Authored-By: …`) in commits, and no AI-attribution line in PR descriptions.
- **The site title is "Software Engineer"** (changed from "Software Developer" on 25 Nov 2026), not "Frontend Engineer". The site tells a story;
  LinkedIn is for keyword matching. Keep the site's voice when pulling content from outside profiles.
- **Copy should sound confident and specific.** Avoid both abstract self-praise and bare facts;
  back confidence with a concrete comparison. When offering alternatives, range them from bolder to safer.
- Elisa may write in Italian; always reply in English.

## Security

- **This repository is public.** Never commit secrets, `.env` files, personal data beyond what the
  site already shows, or security findings. Security reviews and notes live outside the repo;
  commit messages and PR descriptions for security fixes stay neutral.
- A pre-commit hook (`.githooks/pre-commit`, switched on once per clone by `npm run hooks`) runs gitleaks, ESLint and
  Prettier on the staged files. Never bypass it with `--no-verify`; fix the finding instead.
- Before a commit, run the `aw-repo-audit` skill in `diff` mode; before a push or PR, in `branch`
  mode. Before the first push for a PR, also run `aw-agent-review` (code review by the other agent).
  Both are installed per user (not part of this repo) and write nothing into it; `aw-repo-audit`
  reads project facts from `REVIEW.md`.
- Workflows: keep permissions minimal per job, pin every action to a full commit SHA with a
  version comment, and never put `${{ github.event.* }}` inside `run:`.
- A new dependency needs a reason. Prefer a devDependency; check the exact package name and publisher.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
