# Fonts

The site uses self-hosted variable fonts (L · Lens design, 5 December 2026):

| Family | Used for | Served file | Axes kept |
|---|---|---|---|
| Bricolage Grotesque | headlines, titles, wordmark | `BricolageGrotesque-800-opsz.woff2` | weight pinned to 800, width to 100; optical size 12–96 |
| Geist | body text | `Geist-400-600.woff2` | weight 400–600 |
| Geist Mono | labels, nav, tags | `GeistMono-400-500.woff2` | weight 400–500 |
| Geist Italic | italic text in the first note only | `Geist-Italic.woff2` | registered for weight 400–600 |

`Geist-Italic.woff2` (Geist 1.800, same licence as Geist) came ready made with the design of the first
note (26 December 2026): `build_fonts.py` doesn't build it, and it isn't in `woff2-manifest.json`.
SHA-256: `7611b95ca318456c13dc38cc5763cfc1eff506f627ef8603c23521f52b68ca99`.

The files are in `app/fonts/` with `fonts-woff2.css`, which `app/globals.css` imports: Next copies
them to `/_next/static/media/` at build time. Their OFL licences are published from
`public/assets/fonts/`. Don't put the WOFF2 files in `public/` too: they would ship unused.
The browser picks the optical size from the font size (`font-optical-sizing: auto`), so large
headlines get the tighter display cut and small ones the text cut, as in the prototype.

## Rebuilding

1. Download the sources from [google/fonts](https://github.com/google/fonts) at the commit in
   `woff2-manifest.json` (paths listed there) and save them as `BricolageGrotesque.ttf`,
   `Geist.ttf` and `GeistMono.ttf` in an empty folder.
2. In a throwaway virtual env: `pip install fonttools==4.60.2 brotli==1.2.0`.
3. `python3 -I docs/brand/fonts/build_fonts.py <source folder> app/fonts`
4. Paste the printed sizes and hashes into `woff2-manifest.json`.

The same sources give byte-identical output. To support other scripts (for example Greek or
Cyrillic), widen `UNICODES` in `build_fonts.py`.
