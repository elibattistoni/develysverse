# develysverse

Elisa Battistoni’s portfolio. Next.js App Router, TypeScript and static export for GitHub Pages.

## Development

Use Node **26.13.1** (`.nvmrc` / `.node-version`) and npm **12.2.3**.
With nvm: `nvm install && nvm use`, then `npm install --global npm@12.2.3`.

```sh
npm ci
npm run hooks   # once per clone: turn on the pre-commit hook
npm run dev
```

`npm run hooks` points git's `core.hooksPath` at `.githooks/`. The setting goes into the
repo's git config, which all worktrees share, so one run per clone is enough. If git already
uses another hook path, or has active hooks in `.git/hooks`, it changes nothing and says why.
Before each commit the hook scans the staged files for secrets (gitleaks,
`brew install gitleaks`) and runs ESLint and Prettier on them.

TypeScript 7 provides the `tsc` CLI through `@typescript/native`. The `typescript`
alias supplies Microsoft’s TypeScript 6 compatibility API for ESLint/Next/Jest.
This follows Microsoft’s TypeScript 7 compatibility setup.

## Pages

- `/`: the homepage, `app/page.tsx`; its content is in `lib/data/`.
- `/neurolab/`: the neuroscience projects, `app/neurolab/page.tsx`; its content is in
  `lib/data/neurolab.ts` and its drawings in `components/neurolab/drawings.tsx`.
- `/notes/` and `/notes/<note>/`: "/aɪ/, me and AI", the notes on AI-assisted coding. Each note is a
  Markdown file in `content/notes/`; [content/README.md](content/README.md) says how to add one.
  `lib/notes.ts` reads the files and `lib/markdown.ts` turns their text into HTML with `marked`,
  both only during the build.

The homepage has a door to each of the two pages, at the end of Selected work. A closed door says
"Coming soon" and opens nothing; its page still exists at its address, but it isn't in the sitemap and
asks search engines not to list it (`noindex`). To open a door:

- **NeuroLab:** set `doorOpen` to `true` in `lib/data/neurolab.ts`. Its texts and link are already there.
- **Notes:** add the first note. The door, the page and the sitemap follow by themselves.

The site follows the number of notes. With none, `/notes/` shows its title, its subtitle and "Coming
soon". From the first note its door is open; from the third, "Notes" joins the header menu. The page of a
single note is called `page.notes.tsx`, and `next.config.mjs` counts that ending as a page only when
there is a note: a static export refuses a `[slug]` page without entries.

While developing, three sample notes stand in until there is a real one:

```sh
npm run dev                    # 3 samples
NOTES_SAMPLES=1 npm run dev    # 1 sample
NOTES_SAMPLES=0 npm run dev    # none: the site as it is published without notes
```

With real notes the samples are off, and `NOTES_SAMPLES` adds them. They live in
`content/sample-notes/` and are never part of a build. The dev server also prints a "Network"
address, for a phone on the same network.

A new page uses `components/frame/PageFrame.tsx` (header, way back, footer), sets its own title,
description, canonical address and Open Graph data, and gets an entry in `app/sitemap.ts`. Links
between pages end with a slash and go through `assetUrl()`.

## Checks and static preview

```sh
npm run typecheck
npm run lint
npm test -- --runInBand
npm run build
npm start
```

Preview: http://127.0.0.1:4173. Stop `npm run dev` before building: both use `.next/`.

## Browser QA

```sh
npx playwright install chromium firefox webkit
npm run test:e2e
```

Build first (`npm run build`): the tests serve `out/` on port 4174, so the normal preview can
keep running on port 4173. To run the tests of two worktrees at the same time, give one of them
another port, e.g. `E2E_PORT=4175 npm run test:e2e`. Screenshots and traces go to
`test-results/revision-2026-11-20/`, and the HTML report goes to
`playwright-report/revision-2026-11-20/`.

CI (the `e2e` job in `.github/workflows/ci.yml`) runs the `chromium`, `firefox` and `webkit`
projects on every pull request. When it fails, the HTML report with the traces is attached to the
run as the `playwright-report` artifact. `touch-chromium` runs only locally for now.

The real site may have no note, so `notes.spec.ts` checks the notes pages on two temporary copies:
`scripts/serve-with-notes.mjs` builds the site with 1 and with 3 sample notes in `test-results/` and
serves them on the test port + 100 and + 200 (4274 and 4374). The other tests follow the notes in
`content/notes/`, so they keep passing when one is added; build again after adding one.

## Design references

The current design is the "L · Lens" redesign of 5 December 2026, described in the
[approved implementation decisions](docs/implementation/design-amendments.md) (newer entries
win). The [v10 design specification](docs/design-handoff/2026-11-20/DESIGN_UX_SPECIFICATION.md)
still holds where the amendments don't change it (content, accessibility). The
[design references](docs/design-handoff/README.md) describe the v10 prototype and the source
PNGs that `node scripts/revision-images.mjs` crops into the two Raycast project screenshots.
Its QA instructions (v10 screenshots, `/__reference/`, Journey images) are historical: the tests
now run on the static export only. Historical reports and review screenshots are archived separately.

## Publishing

The site is on GitHub Pages, at the address in `public/CNAME`. A merge to `main` publishes nothing:
the deploy workflow (`.github/workflows/deploy.yml`) starts only by hand. Do not push, merge or
deploy without Elisa’s separate approval.

**See what isn’t live yet.** This finds the commit that is live now and lists what `main` has on
top of it (only the link, no commits: everything is live):

```sh
live=$(gh api graphql -f query='{ repository(owner: "elibattistoni", name: "develysverse") {
  deployments(environments: ["github-pages"], last: 20) { nodes { state commitOid } } } }' \
  --jq '.data.repository.deployments.nodes[] | select(.state == "ACTIVE") | .commitOid')
gh api "repos/elibattistoni/develysverse/compare/$live...main" \
  --jq '.html_url, (.commits[] | .sha[0:7] + " " + (.commit.message | split("\n")[0]))'
```

**Publish.** On GitHub: Actions → Deploy to GitHub Pages → Run workflow, on the branch `main`
(the `github-pages` environment refuses any other branch). Or from the terminal:

```sh
gh workflow run deploy.yml --ref main --repo elibattistoni/develysverse
```

It runs the type check, ESLint and the unit tests, builds the site and publishes `main` as it is at
that moment. If a check fails, nothing is published and the live site stays as it was.

After merging a security update that changes what visitors download, publish soon: the fix is not
live until then.

**Go back to an earlier version.** Open the last good run of the same workflow and choose “Re-run
all jobs”: it builds and publishes the commit of that run again. GitHub allows this for 30 days
after the run. Later, or if the re-run fails, undo the change with a pull request and publish. A
re-run doesn’t change `main`, so fix or undo the problem there before the next deploy, or it goes
live again.

## Font delivery

The site uses Bricolage Grotesque (headlines), Geist (body) and Geist Mono (labels), all
self-hosted: the Content Security Policy blocks fonts from other hosts. Production loads
three variable WOFF2 files from `app/fonts/` (bundled by Next via `fonts-woff2.css`); their OFL
licences are published from `public/assets/fonts/`. They are built from the google/fonts originals, narrowed to the weights the
design uses and subset to Latin (749 KB → 96 KB), keeping all OpenType features.
`docs/brand/fonts/README.md` explains how to rebuild them; `woff2-manifest.json` there records
the source commit, range and hashes. The v10 fonts (DM Sans, Inter) stay in
`docs/design-handoff/assets/fonts/` with the rest of the old handoff.

Design sources that the site doesn't load live outside `public/`: the wordmark SVGs and
`build_logos.py`, which draws them and the favicon `app/icon.svg` from the site's own font, are
in `docs/brand/logo/`; the social preview source is `docs/brand/og/og-image.svg`
(`npm run og` renders it to `public/og-image.png`); `npm run icons` renders `app/icon.svg` to
the Apple touch icon and the two manifest icons; the font subsetting notes are in
`docs/brand/fonts/`.

## Security

See [SECURITY.md](SECURITY.md) for how to report a problem privately.

`package.json` has npm `overrides` that pin the `glob` and `minimatch` copies under Jest to
exact versions. Neither Dependabot nor `npm update` can move a pinned version: when an alert
asks for a newer `glob` or `minimatch`, raise the version in `overrides`, run `npm install`,
and check with `npm ls minimatch --all`.

## License

- **Code:** GNU GPL v3.0, see [LICENSE](LICENSE).
- **Content:** the texts, photos, images, illustrations and logos are © Elisa Battistoni,
  all rights reserved. They are not covered by the GPL and may not be reused without permission.
- **Fonts:** Bricolage Grotesque, Geist and Geist Mono keep their own SIL Open Font License,
  published in `public/assets/fonts/`.
